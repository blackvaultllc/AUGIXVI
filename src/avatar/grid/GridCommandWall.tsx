/**
 * GRID COMMAND WALL (Grid Phase 2, owner orders 2026-12-14: the
 * hacker command setup — "all tools charts and everything watching
 * the grid 24/7" — presented as ONE instrumented wall in normal
 * ops; the camera and drone controls standing visible on it, not
 * buried behind doors).
 *
 * Every panel reads the core's grid record through the
 * operator-gated grid functions and states its freshness in the
 * standing law: FRESH / STALE with age / DEGRADED / DEAD — a dead
 * sensor never reads as "no events". Suspects are SCORES, space
 * weather is SPACE WEATHER, and every control that has no real
 * road reads UNAVAILABLE with its reason. Nothing here fakes a
 * feed, a control, or a state.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { useCallback, useEffect, useRef, useState } from "react";
import { FloatingWindow } from "../windows/FloatingWindow";
import { getSupabaseClientConfig } from "../operatorAuth.server";
import {
  ackGridAlert,
  exportGridEvidence,
  getGridWall,
  issueGridApproval,
  openGridVault,
  runGridAction,
  setGridKillSwitch,
  updateGridIncident,
  type GridWallView,
} from "./grid.server";
import { HONEY_HONEST_WORDS } from "./honey";
import { DRIFT_WORDS, RF_HARDWARE_WAIT_WORDS } from "./drift";
import { CHAOS_DRILLS, REDTEAM_WORDS } from "./redteam";
import type { ApprovalToken } from "./approvals";

/** The sensitive set (Phase 3): two approvals, never one click. */
const SENSITIVE_ACTIONS = new Set(["block-address", "agent-kill-reset", "accept-config-baseline"]);
import { getCameras, ptzCamera, type CamerasView } from "../cameras.server";
import { getSectorWatch, setSectorCamera, type SectorWatchView } from "../sectorWatch.server";
import { zoneLabel } from "../cameras/sectorWatch";
import { ApplicationPanel, DefenseMasterPanel, HackNewsPanel } from "./GridDefenseMaster";
import "./grid-wall.css";

async function loadAuthClient(): Promise<SupabaseClient | null> {
  try {
    const config = await getSupabaseClientConfig();
    if (!config) return null;
    return createClient(config.url, config.publishableKey);
  } catch {
    return null;
  }
}

function ago(ms: number | null): string {
  if (ms === null) return "never";
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  return `${Math.round(s / 3600)}h ago`;
}

function stateChip(state: string): string {
  switch (state) {
    case "fresh":
    case "running":
      return "grid-chip grid-chip--fresh";
    case "degraded":
      return "grid-chip grid-chip--degraded";
    case "stale":
      return "grid-chip grid-chip--stale";
    case "waiting":
      return "grid-chip grid-chip--stale";
    default:
      return "grid-chip grid-chip--dead";
  }
}

/* ------------------------- camera + drone surface ------------------------- */

function CameraSurface({ tokenRef }: { tokenRef: React.RefObject<string | null> }) {
  const [cams, setCams] = useState<CamerasView | null>(null);
  const [sector, setSector] = useState<SectorWatchView | null>(null);
  const [snaps, setSnaps] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const token = tokenRef.current;
    if (!token) return;
    const [c, s] = await Promise.all([
      getCameras({ data: { accessToken: token } }).catch(() => null),
      getSectorWatch({ data: { accessToken: token } }).catch(() => null),
    ]);
    if (c) setCams(c);
    if (s) setSector(s);
  }, [tokenRef]);

  useEffect(() => {
    void load();
  }, [load]);

  const token = () => tokenRef.current ?? "";

  const snap = (cameraId: string, lensId: string) => {
    setSnaps((prev) => ({
      ...prev,
      [cameraId]: `/api/cameras/snapshot?t=${encodeURIComponent(token())}&id=${encodeURIComponent(cameraId)}&lens=${encodeURIComponent(lensId)}&n=${Date.now()}`,
    }));
  };

  const ptz = async (cameraId: string, pan: number, tilt: number, zoom: number, stop = false) => {
    const res = await ptzCamera({ data: { accessToken: token(), cameraId, pan, tilt, zoom, stop } }).catch(
      () => null,
    );
    setNotes((prev) => ({ ...prev, [cameraId]: res ? res.note : "The PTZ road did not answer." }));
  };

  const toggleWatch = async (cameraId: string, watch: boolean, zone: string) => {
    await setSectorCamera({
      data: { accessToken: token(), cameraId, patch: { watch, zone: zone as never } },
    }).catch(() => null);
    void load();
  };

  if (!cams) return <p className="grid-note">Reading the camera registry…</p>;
  if (!cams.storageAvailable) {
    return (
      <p className="grid-note">
        UNAVAILABLE on this surface — the camera registry lives on the core. The wall reads it there;
        the public copy holds no camera record.
      </p>
    );
  }
  return (
    <div>
      {cams.cameras.length === 0 && <p className="grid-note">No cameras stand in the registry.</p>}
      {cams.cameras.map((cam) => {
        const cfg = sector?.cameras[cam.id];
        const ptzLens = cam.lenses.find((l) => l.kind === "ptz");
        const firstLens = cam.lenses[0];
        const okam = cam.rtspPort === 10554 || /o-?kam/i.test(`${cam.manufacturer ?? ""} ${cam.model ?? ""} ${cam.notes ?? ""}`);
        return (
          <div key={cam.id} className="grid-cam">
            <div className="grid-cam-head">
              <strong>{cam.name}</strong>
              <span className="grid-cam-meta">
                {cam.manufacturer ?? "maker unrecorded"} {cam.model ?? ""} · zone{" "}
                {cfg ? zoneLabel(cfg.zone) : "unassigned"} · sector watch{" "}
                {sector?.schedulerRunning ? "running" : "not running on this core"}
              </span>
            </div>
            {snaps[cam.id] && (
              <img className="grid-cam-snap" src={snaps[cam.id]} alt={`Snapshot from ${cam.name}`} />
            )}
            <div className="grid-cam-controls">
              {firstLens ? (
                <button type="button" onClick={() => snap(cam.id, firstLens.id)}>
                  View — snapshot now
                </button>
              ) : (
                <span className="grid-unavailable">UNAVAILABLE — no lens registered for a snapshot</span>
              )}
              {cfg && (
                <button type="button" onClick={() => void toggleWatch(cam.id, !cfg.watch, cfg.zone)}>
                  Sector watch: {cfg.watch ? "ON — turn off" : "OFF — turn on"}
                </button>
              )}
              {ptzLens && cam.controlGranted ? (
                <span className="grid-ptz" role="group" aria-label={`PTZ for ${cam.name}`}>
                  <button type="button" onClick={() => void ptz(cam.id, 0, 0.5, 0)}>▲</button>
                  <button type="button" onClick={() => void ptz(cam.id, -0.5, 0, 0)}>◀</button>
                  <button type="button" onClick={() => void ptz(cam.id, 0, 0, 0, true)}>■</button>
                  <button type="button" onClick={() => void ptz(cam.id, 0.5, 0, 0)}>▶</button>
                  <button type="button" onClick={() => void ptz(cam.id, 0, -0.5, 0)}>▼</button>
                  <button type="button" onClick={() => void ptz(cam.id, 0, 0, 0.5)}>Zoom +</button>
                  <button type="button" onClick={() => void ptz(cam.id, 0, 0, -0.5)}>Zoom −</button>
                  <span className="grid-cam-meta">
                    ONVIF road{cam.ptzVerified ? " — bench-proven" : " — not yet bench-proven"}
                  </span>
                </span>
              ) : (
                <span className="grid-unavailable">
                  PTZ UNAVAILABLE —{" "}
                  {!ptzLens
                    ? "no PTZ lens registered on this unit"
                    : "control is not granted for this camera — the Permission Law holds it to observation only"}
                </span>
              )}
              {okam && (
                <span className="grid-unavailable">
                  App control (O-KAM Pro) UNAVAILABLE in the deck — it rides the Android app road, a
                  separate pending piece. In-deck control here is the ONVIF road above.
                </span>
              )}
            </div>
            {notes[cam.id] && <p className="grid-note">{notes[cam.id]}</p>}
          </div>
        );
      })}
      <div className="grid-cam">
        <div className="grid-cam-head">
          <strong>Drones</strong>
          <span className="grid-cam-meta">network record</span>
        </div>
        <p className="grid-note">
          No drone stands on the network record. The drone builds on the house record (Sentinel,
          AUGIBOT) carry no control road — control UNAVAILABLE, stated plainly, never faked.
        </p>
      </div>
    </div>
  );
}

/* --------------------------------- the wall -------------------------------- */

type WallState =
  | { kind: "loading" }
  | { kind: "denied" }
  | { kind: "unavailable" }
  | { kind: "ready"; view: GridWallView };

export function GridCommandWall({ onClose }: { onClose: () => void }) {
  const [state, setState] = useState<WallState>({ kind: "loading" });
  const [actionNote, setActionNote] = useState<string>("");
  const [blockTarget, setBlockTarget] = useState("");
  const [evidence, setEvidence] = useState<string>("");
  const tokenRef = useRef<string | null>(null);

  const load = useCallback(async () => {
    try {
      const client = await loadAuthClient();
      const accessToken = client
        ? (await client.auth.getSession()).data.session?.access_token
        : undefined;
      if (!accessToken) {
        setState({ kind: "denied" });
        return;
      }
      tokenRef.current = accessToken;
      const view = await getGridWall({ data: { accessToken } });
      if (!view.authorized) setState({ kind: "denied" });
      else if (!view.available) setState({ kind: "unavailable" });
      else setState({ kind: "ready", view });
    } catch {
      setState({ kind: "unavailable" });
    }
  }, []);

  useEffect(() => {
    void load();
    const t = setInterval(() => void load(), 30_000);
    return () => clearInterval(t);
  }, [load]);

  const token = () => tokenRef.current ?? "";

  const [pendingSign, setPendingSign] = useState<{ action: string; target: string; token: ApprovalToken } | null>(null);
  const [windowDraft, setWindowDraft] = useState("");
  const [vaultWord, setVaultWord] = useState("");
  const [vaultContents, setVaultContents] = useState<Array<{ name: string; state: string }> | null>(null);
  const [vaultNote, setVaultNote] = useState("");

  const openVault = async () => {
    const res = await openGridVault({ data: { accessToken: token(), passphrase: vaultWord } }).catch(() => null);
    setVaultWord("");
    if (!res) {
      setVaultNote("The vault road did not answer.");
      return;
    }
    if (res.state === "unarmed") {
      setVaultNote("The vault is not armed — its words are set only by the owner's hand at the core (vault-set).");
      setVaultContents(null);
    } else if (res.state === "denied") {
      setVaultNote("That word does not open the vault.");
      setVaultContents(null);
    } else {
      setVaultNote("The vault is open.");
      setVaultContents(res.contents);
    }
    void load();
  };

  const gated = async (action: string, target: string) => {
    const issued = await issueGridApproval({ data: { accessToken: token(), action } }).catch(() => null);
    if (!issued?.ok || !issued.token) {
      setActionNote("The approval road did not answer — the action was not run.");
      return;
    }
    if (SENSITIVE_ACTIONS.has(action)) {
      // First of two approvals. Nothing runs until the countersign.
      setPendingSign({ action, target, token: issued.token });
      setActionNote(
        `SENSITIVE ACTION — first approval minted for ${action}. It runs only on the countersign (a second, separate approval).`,
      );
      return;
    }
    const res = await runGridAction({
      data: { accessToken: token(), action, target, token: issued.token },
    }).catch(() => null);
    setActionNote(res ? res.reason : "The action road did not answer.");
    void load();
  };

  const countersign = async () => {
    if (!pendingSign) return;
    const issued = await issueGridApproval({ data: { accessToken: token(), action: pendingSign.action } }).catch(() => null);
    if (!issued?.ok || !issued.token) {
      setActionNote("The countersign road did not answer — the action was not run.");
      setPendingSign(null);
      return;
    }
    const res = await runGridAction({
      data: {
        accessToken: token(),
        action: pendingSign.action,
        target: pendingSign.target,
        token: pendingSign.token,
        token2: issued.token,
      },
    }).catch(() => null);
    setActionNote(res ? res.reason : "The action road did not answer.");
    setPendingSign(null);
    void load();
  };

  const view = state.kind === "ready" ? state.view : null;

  return (
    <FloatingWindow id="grid-command-wall" title="Grid Command Wall" onClose={onClose} initialWidth={1180} initialHeight={780}>
      <div className="grid-wall">
        {state.kind === "loading" && <p className="grid-note">Reading the grid…</p>}
        {state.kind === "denied" && (
          <p className="grid-note">Operator session required — the grid record opens only to the verified operator.</p>
        )}
        {state.kind === "unavailable" && (
          <p className="grid-note">
            UNAVAILABLE on this surface — the grid record lives on the core, under the two-trust-zones
            law. On the public copy the wall shows only the redacted status; the full record stands on
            the Parrot.
          </p>
        )}
        {view && (
          <>
            <section className="grid-panel grid-panel--wide" aria-label="Freshness board">
              <h3>Freshness — every source judged against its cadence</h3>
              <ul className="grid-sources">
                {view.sources.map((s) => (
                  <li key={s.id}>
                    <span className={stateChip(s.state)}>{s.state.toUpperCase()}</span>
                    <span className="grid-source-name">{s.label}</span>
                    <span className="grid-source-words">{s.words} · last {ago(s.lastSeenMs)}</span>
                  </li>
                ))}
              </ul>
              <p className="grid-note">
                Event chain: {view.chain.count} entries · last verification{" "}
                {view.chain.lastVerify
                  ? `${view.chain.lastVerify.ok ? "WHOLE" : `BROKEN at seq ${view.chain.lastVerify.breakSeq}`} (${ago(view.chain.lastVerify.atMs)})`
                  : "not yet run on this core"}
                {view.chain.lastVerify?.note ? ` — ${view.chain.lastVerify.note}` : ""}
                . Out-of-band alerts: {view.alertChannel.words}
              </p>
              <p className="grid-note">
                Published chain head:{" "}
                {view.chainHead
                  ? `${view.chainHead.date} · seq ${view.chainHead.seq} · ${view.chainHead.hash.slice(0, 16)}… (published ${ago(view.chainHead.publishedMs)}) — public road: /api/grid-chain-head on the core`
                  : "not yet published — the first publication rides the watch's next tick"}
                . Git-tag road:{" "}
                {view.chainTag
                  ? view.chainTag.ok
                    ? `published (${view.chainTag.tag ?? "tag"})`
                    : view.chainTag.reason
                  : "no publisher report yet on this core"}
                .
              </p>
            </section>

            <section className="grid-panel grid-panel--wide" aria-label="Autonomous agent roster">
              <h3>Autonomous Agents — the named watch</h3>
              <ul className="grid-agents">
                {view.agents.map((a) => (
                  <li key={a.id}>
                    <span className={stateChip(a.state)}>{a.stateWords}</span>
                    <strong>{a.name}</strong>
                    <span className="grid-agent-mark">{a.mark}</span>
                    <span className="grid-agent-dept">{a.departmentLabel}</span>
                    <span className="grid-agent-runs">{a.runs}</span>
                    <span className="grid-agent-cadence">{a.cadenceWords}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="grid-panel grid-panel--wide" aria-label="Camera and drone controls">
              <h3>Cameras &amp; Drones — control surface</h3>
              <CameraSurface tokenRef={tokenRef} />
            </section>

            <section className="grid-panel" aria-label="BLE presence">
              <h3>BLE Presence</h3>
              <p className="grid-note">{view.ble.coverageWords}</p>
              <p className="grid-note">Household allowlist: {view.ble.allowlistCount} device(s).</p>
              <ul className="grid-list">
                {view.ble.devices.map((d) => (
                  <li key={d.addrHash}>
                    <strong>{d.name ?? "unnamed advertiser"}</strong> · score {d.score.toFixed(2)}
                    {d.suspect && <span className="grid-suspect"> SUSPECT</span>}
                    <br />
                    <span className="grid-dim">
                      RSSI {d.rssi} · visits {d.visits} · last {ago(d.lastSeenMs)}
                      {d.signals.length ? ` · ${d.signals.join("; ")}` : ""}
                    </span>
                    {d.suspect && (
                      <button type="button" onClick={() => void gated("allowlist-device", d.addrHash)}>
                        Allowlist this device (approval-gated)
                      </button>
                    )}
                  </li>
                ))}
                {view.ble.devices.length === 0 && <li className="grid-dim">No BLE sightings on record yet.</li>}
              </ul>
            </section>

            <section className="grid-panel" aria-label="WiFi monitor and network watch">
              <h3>WiFi Monitor · Network Watch</h3>
              <p className="grid-note">{view.wifi.words}</p>
              <p className="grid-note">
                LAN inventory: {view.net.inventory.length} device(s) · DHCP servers seen:{" "}
                {view.net.dhcpServers.length ? view.net.dhcpServers.join(", ") : "none recorded"} ·
                gateway {view.net.gateway ?? "unrecorded"} · last {ago(view.net.lastSeenMs)}
              </p>
              <ul className="grid-list">
                {view.net.inventory.slice(-8).map((d) => (
                  <li key={d.mac}>
                    {d.name} · {d.ips.join(", ")} · first {ago(d.firstSeenMs)} · last {ago(d.lastSeenMs)}
                  </li>
                ))}
              </ul>
              <div className="grid-blockrow">
                <input
                  value={blockTarget}
                  onChange={(e) => setBlockTarget(e.target.value)}
                  placeholder="address to block (e.g. 203.0.113.7)"
                  aria-label="Address to block"
                />
                <button
                  type="button"
                  disabled={!blockTarget.trim()}
                  onClick={() => void gated("block-address", blockTarget.trim())}
                >
                  Block address (approval-gated)
                </button>
              </div>
            </section>

            <section className="grid-panel" aria-label="Space weather and world status">
              <h3>Space Weather · World Status</h3>
              {view.spaceWeather ? (
                <>
                  <p>
                    Kp index: <strong>{view.spaceWeather.kp ?? "—"}</strong>
                    {view.spaceWeather.scales.length
                      ? ` · active scales ${view.spaceWeather.scales.join(", ")}`
                      : " · no storm scales active"}
                  </p>
                  {view.spaceWeather.alertLines.map((l, i) => (
                    <p key={i} className="grid-dim">{l}</p>
                  ))}
                  <p className="grid-note">{view.spaceWeather.words}</p>
                </>
              ) : (
                <p className="grid-note">UNAVAILABLE — SWPC has not answered yet on this core.</p>
              )}
              <h4>NWS — Mobile County</h4>
              {view.nwsAlerts.length ? (
                view.nwsAlerts.map((a, i) => (
                  <p key={i}><strong>{a.event}</strong> ({a.severity}) — {a.headline}</p>
                ))
              ) : (
                <p className="grid-dim">No active county alerts on the last poll.</p>
              )}
              <h4>USGS · NHC</h4>
              {view.quakes.map((q, i) => (
                <p key={i} className="grid-dim">M{q.mag} — {q.place}</p>
              ))}
              {view.storms.length ? (
                view.storms.map((s, i) => (
                  <p key={i} className="grid-dim">{s.classification} {s.name} — {s.intensityKt ?? "?"} kt</p>
                ))
              ) : (
                <p className="grid-dim">No active storms on the last NHC poll.</p>
              )}
              <h4>CISA KEV</h4>
              {view.kev ? (
                <p className="grid-note">
                  Catalog on record: {view.kev.total} entries · house device list: {view.kev.devicesListed}{" "}
                  device(s) · matches:{" "}
                  {Array.isArray(view.kev.matches) && view.kev.matches.length
                    ? JSON.stringify(view.kev.matches).slice(0, 300)
                    : "none against the listed devices"}
                  {view.kev.devicesListed === 0 &&
                    " — the house device list stands empty in the core record (grid/state.json: houseDevices), so matching has nothing to judge yet"}
                </p>
              ) : (
                <p className="grid-note">KEV catalog not yet pulled on this core.</p>
              )}
            </section>

            <section className="grid-panel" aria-label="Statistics">
              <h3>Statistics — baselines, not decoration</h3>
              {view.stats.length === 0 && (
                <p className="grid-note">NO BASELINE YET — the baseliner (Ogugu) is still collecting samples.</p>
              )}
              {view.stats.map((m) => (
                <div key={m.metric} className="grid-stat">
                  <strong>{m.metric}</strong>
                  <span>latest {m.latest ?? "—"} · EWMA {m.ewma !== null ? m.ewma.toFixed(2) : "—"}</span>
                  <span className="grid-dim">{m.verdict}</span>
                  {m.series.length > 1 && (
                    <span className="gdm-spark">
                      <svg
                        viewBox={`0 0 ${m.series.length - 1} 10`}
                        preserveAspectRatio="none"
                        className="gdm-spark-svg"
                        aria-hidden="true"
                      >
                        <polyline
                          fill="none"
                          stroke="#ffd74d"
                          strokeWidth="0.4"
                          points={m.series
                            .map((p, i) => {
                              const max = Math.max(1, ...m.series.map((q) => q.value));
                              return `${i},${(10 - (p.value / max) * 9).toFixed(2)}`;
                            })
                            .join(" ")}
                        />
                      </svg>
                      <span className="grid-dim" data-fit="line">
                        series: the core's own samples · as of {m.series[m.series.length - 1]!.at}
                      </span>
                    </span>
                  )}
                </div>
              ))}
              <p className="grid-note">
                False-positive rate:{" "}
                {view.falsePositiveRate === null
                  ? "not yet judged — resolve incidents as true or false to build it"
                  : `${Math.round(view.falsePositiveRate * 100)}% of judged incidents`}
              </p>
            </section>

            <DefenseMasterPanel view={view} />

            <ApplicationPanel />

            <HackNewsPanel view={view} />

            <section className="grid-panel grid-panel--wide" aria-label="Incidents and alerts">
              <h3>Incidents · Alert Outbox</h3>
              {view.incidents.length === 0 && <p className="grid-dim">No incidents on record.</p>}
              {view.incidents.map((inc) => (
                <div key={inc.id} className="grid-incident">
                  <strong>{inc.title}</strong> · sev {inc.severity} · {inc.status} ·{" "}
                  {new Date(inc.openedAtMs).toLocaleString()}
                  <div className="grid-incident-actions">
                    <button type="button" onClick={() => { void updateGridIncident({ data: { accessToken: token(), id: inc.id } }).then(() => load()); }}>
                      Acknowledge
                    </button>
                    <button type="button" onClick={() => { void updateGridIncident({ data: { accessToken: token(), id: inc.id, falsePositive: false } }).then(() => load()); }}>
                      Resolve — true
                    </button>
                    <button type="button" onClick={() => { void updateGridIncident({ data: { accessToken: token(), id: inc.id, falsePositive: true } }).then(() => load()); }}>
                      Resolve — false positive
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void exportGridEvidence({ data: { accessToken: token(), id: inc.id } }).then((r) =>
                          setEvidence(r.ok ? r.text : "export failed"),
                        );
                      }}
                    >
                      Evidence export
                    </button>
                  </div>
                  {inc.notes && <p className="grid-dim">Notes: {inc.notes}</p>}
                </div>
              ))}
              {evidence && (
                <pre className="grid-evidence">{evidence.slice(0, 4000)}</pre>
              )}
              <ul className="grid-list">
                {view.alerts.map((a) => (
                  <li key={a.id}>
                    <span className={stateChip(a.severity >= 3 ? "dead" : a.severity === 2 ? "stale" : "fresh")}>
                      {a.severityLabel}
                    </span>{" "}
                    {a.body} · {ago(a.createdMs)} ·{" "}
                    {a.channelSent ? "sent on the out-of-band channel" : "queued (channel state above)"} ·{" "}
                    {a.ackedMs ? "acknowledged" : "unacknowledged"}
                    {!a.ackedMs && (
                      <button type="button" onClick={() => { void ackGridAlert({ data: { accessToken: token(), id: a.id } }).then(() => load()); }}>
                        Ack
                      </button>
                    )}
                    <button type="button" onClick={() => void gated("silence-alert", a.dedupKey)}>
                      Silence 1h (approval-gated)
                    </button>
                  </li>
                ))}
                {view.alerts.length === 0 && <li className="grid-dim">The outbox is empty.</li>}
              </ul>
              {view.silencedKeys.length > 0 && (
                <p className="grid-note">Silenced now: {view.silencedKeys.join(", ")}</p>
              )}
            </section>

            <section className="grid-panel grid-panel--wide" aria-label="Absence, config drift and RF">
              <h3>Absence · Config Drift · RF — Iwu's record</h3>
              <p className="grid-note">{DRIFT_WORDS}</p>
              {view.drift.surfaces.length === 0 && (
                <p className="grid-dim">No drift report yet on this core — Iwu's first hash sets the baseline.</p>
              )}
              <ul className="grid-list">
                {view.drift.surfaces.map((sf) => (
                  <li key={sf.name}>
                    <strong>{sf.name}</strong> ·{" "}
                    {sf.state === "matches"
                      ? "matches the accepted baseline"
                      : sf.state === "drifted"
                        ? "DRIFTED — differs from the accepted baseline"
                        : sf.state === "unreadable"
                          ? "UNREADABLE on the unprivileged read (the ruleset leg waits on a root read — an owner step)"
                          : "no baseline entry yet"}
                  </li>
                ))}
              </ul>
              {view.drift.baselineSet && (
                <div className="grid-blockrow">
                  <button type="button" onClick={() => void gated("accept-config-baseline", "drift")}>
                    Accept current configuration as the baseline (two approvals)
                  </button>
                </div>
              )}
              <h4>Absent — established subjects gone silent</h4>
              {view.drift.absent.length === 0 && <p className="grid-dim">No known device has been silent over a day.</p>}
              {view.drift.absent.map((a) => (
                <p key={a.label} className="grid-dim">
                  {a.label} · last seen {ago(a.lastSeenMs)}
                </p>
              ))}
              <p className="grid-note">{RF_HARDWARE_WAIT_WORDS}</p>
            </section>

            <section className="grid-panel grid-panel--wide" aria-label="Agent defense">
              <h3>Agent Defense — kill switch, canaries, audit</h3>
              <p>
                Kill switch:{" "}
                <strong>{view.killSwitch.engaged ? "ENGAGED — external brains revoked" : "standing open"}</strong>
                {!view.killSwitch.engaged ? (
                  <button type="button" onClick={() => { void setGridKillSwitch({ data: { accessToken: token(), engaged: true } }).then(() => load()); }}>
                    Engage kill switch
                  </button>
                ) : (
                  <button type="button" onClick={() => void gated("agent-kill-reset", "kill-switch")}>
                    Reset (approval-gated)
                  </button>
                )}
              </p>
              <p className="grid-note">
                Per-agent identity, as configured truth: the construct's brain pipe holds the provider
                keys server-side only; each watch leg runs under its own registered name (roster above);
                state-changing actions require the owner's approval token. {view.approvalWords}
              </p>
              <h4>Signing window — sensitive actions</h4>
              <p className="grid-note">{view.signing.twoApprovalWords}</p>
              <p>
                Window:{" "}
                <strong>
                  {view.signing.window
                    ? `${String(Math.floor(view.signing.window.startMin / 60)).padStart(2, "0")}:${String(view.signing.window.startMin % 60).padStart(2, "0")}–${String(Math.floor(view.signing.window.endMin / 60)).padStart(2, "0")}:${String(view.signing.window.endMin % 60).padStart(2, "0")} house time`
                    : "none set — two approvals stand at all hours"}
                </strong>
              </p>
              <div className="grid-blockrow">
                <input
                  aria-label="Signing window, HH:MM-HH:MM"
                  placeholder="HH:MM-HH:MM"
                  value={windowDraft}
                  onChange={(e) => setWindowDraft(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (windowDraft.trim()) void gated("set-signing-window", windowDraft.trim());
                  }}
                >
                  Set window (approval-gated)
                </button>
                <button type="button" onClick={() => void gated("clear-signing-window", "signing-window")}>
                  Clear window (approval-gated)
                </button>
              </div>
              <h4>Zones · the one-way law</h4>
              <p className="grid-note">{view.diodeWords}</p>
              <ul className="grid-list">
                {view.zones.map((z) => (
                  <li key={z.id}>
                    <strong>{z.name}</strong>
                    <br />
                    <span className="grid-dim">{z.runs}</span>
                    <br />
                    <span className="grid-dim">{z.keysAndAccounts}</span>
                    <br />
                    <span className="grid-dim">{z.breachBound}</span>
                  </li>
                ))}
              </ul>
              <h4>The vault — duress road</h4>
              <p className="grid-note">{view.vault.words}</p>
              <p>
                Vault: <strong>{view.vault.armed ? "ARMED" : "NOT SET — an owner step at the core"}</strong>
                {view.vault.lastOpenedMs ? ` · last opened ${ago(view.vault.lastOpenedMs)}` : ""}
              </p>
              <div className="grid-blockrow">
                <input
                  aria-label="Vault passphrase"
                  type="password"
                  placeholder="Vault passphrase"
                  value={vaultWord}
                  onChange={(e) => setVaultWord(e.target.value)}
                />
                <button type="button" onClick={() => void openVault()}>
                  Open the vault
                </button>
              </div>
              {vaultNote && <p className="grid-note" role="status">{vaultNote}</p>}
              {vaultContents && (
                <ul className="grid-list">
                  {vaultContents.map((c) => (
                    <li key={c.name}>
                      <strong>{c.name}</strong> · {c.state}
                    </li>
                  ))}
                </ul>
              )}
              <p className="grid-note">{view.shamirWords}</p>
              <h4>Red-team loop — Nnwale</h4>
              <p className="grid-note">{REDTEAM_WORDS}</p>
              <p>
                Loop source:{" "}
                <strong>
                  {view.sources.find((s) => s.id === "redteam-1")
                    ? `${view.sources.find((s) => s.id === "redteam-1")!.state} — last report ${ago(view.sources.find((s) => s.id === "redteam-1")!.lastSeenMs)}`
                    : "never reported — the first monthly run has not landed yet"}
                </strong>
              </p>
              <ul className="grid-list">
                {CHAOS_DRILLS.map((d) => (
                  <li key={d.id}>
                    <strong>Chaos drill — {d.name}</strong> (owner's word only)
                    <br />
                    <span className="grid-dim">Breaks: {d.breaks}</span>
                    <br />
                    <span className="grid-dim">The house should: {d.houseShould}</span>
                    <br />
                    <span className="grid-dim">Proof: {d.proof}</span>
                  </li>
                ))}
              </ul>
              <h4>Canaries — any touch is hostile by definition</h4>
              <p className="grid-note">{HONEY_HONEST_WORDS}</p>
              <ul className="grid-list">
                {view.canaries.map((c) => (
                  <li key={c.id}>
                    {c.label} ({c.kind}) · planted {ago(c.plantedMs)} · touches {c.touches}
                    {c.lastTouchMs ? ` · last ${ago(c.lastTouchMs)}` : ""}
                    {c.placement ? (
                      <>
                        <br />
                        <span className="grid-dim">planted at: {c.placement}</span>
                      </>
                    ) : null}
                  </li>
                ))}
              </ul>
              <h4>Blocked addresses (owner decisions)</h4>
              {view.blockedAddresses.length === 0 && <p className="grid-dim">None recorded.</p>}
              {view.blockedAddresses.map((b) => (
                <p key={b.address} className="grid-dim">{b.address} — {b.enrichment}</p>
              ))}
              <h4>Agent audit — the construct's own calls, in the chain</h4>
              <ul className="grid-list">
                {view.agentAudit.map((e) => (
                  <li key={e.seq}>
                    #{e.seq} · {e.type} · {new Date(e.ts).toLocaleString()} ·{" "}
                    <span className="grid-dim">{e.payloadText}</span>
                  </li>
                ))}
                {view.agentAudit.length === 0 && <li className="grid-dim">No agent calls recorded yet.</li>}
              </ul>
              <div className="grid-blockrow">
                <button type="button" onClick={() => void gated("run-command", "verify-chain")}>
                  Run chain verification (approval-gated)
                </button>
                <button type="button" onClick={() => void gated("run-command", "refresh-feeds")}>
                  Refresh feeds now (approval-gated)
                </button>
              </div>
              {pendingSign && (
                <div className="grid-blockrow">
                  <button type="button" onClick={() => void countersign()}>
                    Countersign and run {pendingSign.action} (second approval)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPendingSign(null);
                      setActionNote("Countersign cancelled — the first approval token dies unused and single-use.");
                    }}
                  >
                    Cancel
                  </button>
                </div>
              )}
              {actionNote && <p className="grid-note" role="status">{actionNote}</p>}
            </section>
          </>
        )}
      </div>
    </FloatingWindow>
  );
}
