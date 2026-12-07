/**
 * GATE LOG WINDOW — every knock on the gate, recorded.
 *
 * Reads the server-side gate log (trap-path probes: /.env, /wp-admin,
 * /.git/config, …) through getGateLog, which re-verifies the operator
 * session server-side before returning a single entry. The list states
 * facts only — time, source address, method, path, user agent — newest
 * first, with the total count. Operator-only: it renders inside the
 * signed-in stage like every other window.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { useCallback, useEffect, useRef, useState } from "react";
import { FloatingWindow } from "./windows/FloatingWindow";
import { getSupabaseClientConfig } from "./operatorAuth.server";
import { getGateLog, type GateLogView } from "./gateLog.server";
import { getGateAttemptPhoto, getGateAttempts, type GateAttemptsView } from "./loginGate.server";
import { gateAttemptFlagged, gateAttemptResultWords } from "./loginGate";
import { getPhotoCheckPhoto, getPhotoChecks, type PhotoChecksView } from "./photoCheck.server";
import { photoCheckOutcomeWords } from "./photoCheck";
import {
  getDoorRestrictions,
  releaseDoorRestriction,
  type DoorRestrictionsResult,
} from "./doorSecurity.server";
import { getStoplightLog, type StoplightView } from "./snapshotStoplight.server";
import type { StoplightGrade } from "./snapshotStoplight";

type GateLogState =
  | { kind: "loading" }
  | { kind: "denied"; configured: boolean }
  | { kind: "unavailable" }
  | {
      kind: "ready";
      view: GateLogView;
      attempts: GateAttemptsView | null;
      checks: PhotoChecksView | null;
      stoplight: StoplightView | null;
    };

/** The light in words, for the officer's read. */
function stoplightWords(grade: StoplightGrade): string {
  switch (grade) {
    case "green":
      return "GREEN — looks like the same person";
    case "yellow":
      return "YELLOW — maybe; blurry or unclear";
    case "red":
      return "RED — does not look like any past picture on the account";
    case "ungraded":
      return "UNGRADED";
  }
}

async function loadAuthClient(): Promise<SupabaseClient | null> {
  let url = import.meta.env["VITE_SUPABASE_URL"]?.trim();
  let publishableKey = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"]?.trim();
  if (!url || !publishableKey) {
    const config = (await getSupabaseClientConfig().catch(() => null)) ?? null;
    url = config?.url?.trim();
    publishableKey = config?.publishableKey?.trim();
  }
  if (!url || !publishableKey) return null;
  return createClient(url, publishableKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
  });
}

type DoorRestrictionsState =
  | { kind: "loading" }
  | { kind: "hidden" }
  | { kind: "ready"; result: DoorRestrictionsResult };

export function GateLogWindow({ onClose }: { onClose: () => void }) {
  const [state, setState] = useState<GateLogState>({ kind: "loading" });
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [restrictions, setRestrictions] = useState<DoorRestrictionsState>({ kind: "loading" });
  const tokenRef = useRef<string | null>(null);

  const load = useCallback(async () => {
    setState({ kind: "loading" });
    setRestrictions({ kind: "loading" });
    try {
      const client = await loadAuthClient();
      const accessToken = client
        ? (await client.auth.getSession()).data.session?.access_token
        : undefined;
      if (!accessToken) {
        setState({ kind: "denied", configured: true });
        setRestrictions({ kind: "hidden" });
        return;
      }
      tokenRef.current = accessToken;
      // The door restriction record rides its own verification
      // and its own store (the registry — the Durable Object
      // online, the local file on the core), so it loads
      // independently of the knock log below: online, where the
      // local gate log does not exist, the restrictions still
      // stand here, with the Captain's release beside each one.
      void getDoorRestrictions({ data: { accessToken } })
        .then((result) => {
          setRestrictions(
            result.authorized ? { kind: "ready", result } : { kind: "hidden" },
          );
        })
        .catch(() => setRestrictions({ kind: "hidden" }));
      const view = await getGateLog({ data: { accessToken } });
      if (!view.authorized) {
        setState({ kind: "denied", configured: view.configured });
        return;
      }
      if (!view.available) {
        setState({ kind: "unavailable" });
        return;
      }
      // The doorbell record rides along — same verified token, and a
      // failure here never takes the knock log down with it.
      const attempts = await getGateAttempts({ data: { accessToken } }).catch(() => null);
      // The photo-check record rides the same way (owner law
      // 2026-11-28): Anubis's in-session asks and their answers,
      // kept beside the doorbell record on the core.
      const checks = await getPhotoChecks({ data: { accessToken } }).catch(() => null);
      // The stoplight record rides the same way (owner order
      // 2026-12-07): the snapshot grades, for the security
      // officer's review — the light informs the human; it
      // has never blocked an entry and it flags nothing by
      // itself.
      const stoplight = await getStoplightLog({ data: { accessToken } }).catch(() => null);
      setState({ kind: "ready", view, attempts, checks, stoplight });
    } catch {
      setState({ kind: "unavailable" });
    }
  }, []);

  const showPhoto = useCallback(async (photoFile: string) => {
    const accessToken = tokenRef.current;
    if (!accessToken) return;
    try {
      const photo = await getGateAttemptPhoto({ data: { accessToken, photoFile } });
      if (photo.dataUrl) {
        setPhotos((current) => ({ ...current, [photoFile]: photo.dataUrl as string }));
      }
    } catch {
      /* a photo that cannot be read simply stays unshown */
    }
  }, []);

  const showCheckPhoto = useCallback(async (photoFile: string) => {
    const accessToken = tokenRef.current;
    if (!accessToken) return;
    try {
      const photo = await getPhotoCheckPhoto({ data: { accessToken, photoFile } });
      if (photo.dataUrl) {
        setPhotos((current) => ({ ...current, [photoFile]: photo.dataUrl as string }));
      }
    } catch {
      /* a photo that cannot be read simply stays unshown */
    }
  }, []);

  const release = useCallback(async (ip: string) => {
    const accessToken = tokenRef.current;
    if (!accessToken) return;
    try {
      const result = await releaseDoorRestriction({ data: { accessToken, ip } });
      if (result.released) void load();
    } catch {
      /* a release that cannot be written simply stays listed */
    }
  }, [load]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <FloatingWindow fitContentHeight
      id="gate-log"
      title="Gate Log"
      onClose={onClose}
      initialWidth={460}
      initialHeight={380}
    >
      <div className="window-gate-log">
        {state.kind === "loading" && <p className="window-gate-log__note">Reading the gate log…</p>}
        {state.kind === "denied" && (
          <p className="window-gate-log__note">
            {state.configured
              ? "Your operator session could not be verified, so the gate log stays closed."
              : "Operator sign-in is not configured on the server, so the gate log cannot be opened."}
          </p>
        )}
        {state.kind === "unavailable" && (
          <p className="window-gate-log__note">
            The gate log is not available on this server. It is kept on the local desktop server.
          </p>
        )}
        {state.kind === "ready" && (
          <>
            <p className="window-gate-log__count">
              {state.view.total === 0
                ? "No knocks recorded."
                : `${state.view.total} knock${state.view.total === 1 ? "" : "s"} recorded.`}
            </p>
            {state.view.entries.length > 0 && (
              <ol className="window-gate-log__list">
                {state.view.entries.map((entry, index) => (
                  <li key={`${entry.ts}-${index}`} className="window-gate-log__item">
                    <div className="window-gate-log__meta">
                      {new Date(entry.ts).toLocaleString()} · {entry.ip}
                    </div>
                    <div className="window-gate-log__path">
                      {entry.method} {entry.path}
                    </div>
                    {entry.userAgent && (
                      <div className="window-gate-log__agent" title={entry.userAgent}>
                        {entry.userAgent}
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            )}
            <button type="button" className="window-btn" onClick={() => void load()}>
              Refresh
            </button>
            {state.attempts?.available && (
              <>
                <h3 className="window-gate-log__section">At the gate — who came to the door</h3>
                <p className="window-gate-log__count">
                  {state.attempts.total === 0
                    ? "No gate attempts recorded."
                    : `${state.attempts.total} attempt${state.attempts.total === 1 ? "" : "s"} recorded.`}
                </p>
                {state.attempts.entries.length > 0 && (
                  <ol className="window-gate-log__list">
                    {state.attempts.entries.map((entry, index) => (
                      <li
                        key={`${entry.ts}-${index}`}
                        className={`window-gate-log__item${gateAttemptFlagged(entry) ? " window-gate-log__item--flagged" : ""}`}
                      >
                        <div className="window-gate-log__meta">
                          {new Date(entry.ts).toLocaleString()} ·{" "}
                          {entry.door === "learner" ? "Khadija's door" : "Operator gate"}
                          {gateAttemptFlagged(entry) && (
                            <span className="window-gate-log__flag"> · For your review</span>
                          )}
                        </div>
                        <div className="window-gate-log__path">
                          {gateAttemptResultWords(entry.result)}
                          {entry.namedAs ? ` — named ${entry.namedAs}` : ""}
                        </div>
                        {entry.note && <div className="window-gate-log__agent">{entry.note}</div>}
                        {entry.photoFile &&
                          (photos[entry.photoFile] ? (
                            <img
                              className="window-gate-log__photo"
                              src={photos[entry.photoFile]}
                              alt="The face at the gate for this attempt"
                            />
                          ) : (
                            <button
                              type="button"
                              className="window-btn"
                              onClick={() => void showPhoto(entry.photoFile as string)}
                            >
                              See the picture
                            </button>
                          ))}
                      </li>
                    ))}
                  </ol>
                )}
              </>
            )}
            {state.stoplight?.authorized && (
              <>
                <h3 className="window-gate-log__section">
                  Snapshot stoplight — the logical look, for the security officer
                </h3>
                <p className="window-gate-log__count">
                  {!state.stoplight.storageAvailable
                    ? "The stoplight record lives on the core machine — it can only be read from the Parrot copy."
                    : state.stoplight.entries.length === 0
                      ? "No snapshots graded yet. A non-operator account's first snapshot becomes its reference; the grades start with the second."
                      : `${state.stoplight.entries.length} graded snapshot${state.stoplight.entries.length === 1 ? "" : "s"} on the record. The light never blocked an entry — it stands here for the security officer's own judgment.`}
                </p>
                {state.stoplight.storageAvailable && state.stoplight.entries.length > 0 && (
                  <ol className="window-gate-log__list">
                    {state.stoplight.entries.map((entry, index) => (
                      <li
                        key={`${entry.snapshotId}-${index}`}
                        className={`window-gate-log__item${entry.grade === "red" ? " window-gate-log__item--flagged" : ""}`}
                      >
                        <div className="window-gate-log__meta">
                          {new Date(entry.at).toLocaleString()} · {entry.account}
                          {entry.grade === "red" && (
                            <span className="window-gate-log__flag"> · For the security officer&apos;s review</span>
                          )}
                        </div>
                        <div className="window-gate-log__path">{stoplightWords(entry.grade)}</div>
                        <div className="window-gate-log__agent">
                          {entry.reason} New picture: {entry.snapshotId}
                          {entry.referenceIds.length > 0
                            ? ` — compared against: ${entry.referenceIds.join(", ")}.`
                            : "."}
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </>
            )}
            {state.checks?.available && (
              <>
                <h3 className="window-gate-log__section">
                  Photo checks — Anubis&apos;s in-session asks
                </h3>
                <p className="window-gate-log__count">
                  {state.checks.total === 0
                    ? "No photo checks recorded."
                    : `${state.checks.total} photo check${state.checks.total === 1 ? "" : "s"} recorded.`}
                </p>
                {state.checks.entries.length > 0 && (
                  <ol className="window-gate-log__list">
                    {state.checks.entries.map((entry, index) => (
                      <li key={`${entry.ts}-${index}`} className="window-gate-log__item">
                        <div className="window-gate-log__meta">
                          {new Date(entry.ts).toLocaleString()} ·{" "}
                          {entry.trigger === "sensitive-action"
                            ? "Before a sensitive action"
                            : "The standing cadence"}
                        </div>
                        <div className="window-gate-log__path">
                          {photoCheckOutcomeWords(entry.outcome)}
                        </div>
                        {entry.note && <div className="window-gate-log__agent">{entry.note}</div>}
                        {entry.photoFile &&
                          (photos[entry.photoFile] ? (
                            <img
                              className="window-gate-log__photo"
                              src={photos[entry.photoFile]}
                              alt="The picture taken for this photo check"
                            />
                          ) : (
                            <button
                              type="button"
                              className="window-btn"
                              onClick={() => void showCheckPhoto(entry.photoFile as string)}
                            >
                              See the picture
                            </button>
                          ))}
                      </li>
                    ))}
                  </ol>
                )}
              </>
            )}
          </>
        )}
        {restrictions.kind === "ready" && (
          <>
            <h3 className="window-gate-log__section">Restricted at the door — the cube's record</h3>
            {!restrictions.result.available ? (
              <p className="window-gate-log__note">
                The restriction record is not available on this server.
              </p>
            ) : restrictions.result.restrictions.length === 0 ? (
              <p className="window-gate-log__count">No addresses are restricted at the door.</p>
            ) : (
              <ol className="window-gate-log__list">
                {restrictions.result.restrictions.map((entry) => (
                  <li key={entry.ip} className="window-gate-log__item">
                    <div className="window-gate-log__meta">
                      {entry.ip} · {entry.strikes} wrong name{entry.strikes === 1 ? "" : "s"}
                    </div>
                    <div className="window-gate-log__path">
                      Restricted {new Date(entry.restrictedAt).toLocaleString()}
                    </div>
                    <button
                      type="button"
                      className="window-btn"
                      onClick={() => void release(entry.ip)}
                    >
                      Release this address
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </>
        )}
      </div>
    </FloatingWindow>
  );
}
