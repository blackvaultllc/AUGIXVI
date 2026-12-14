/**
 * THE GATE STRIP — the gate's own activity drawn as a strip
 * (owner order 2026-12-14 14:36 CST: more visualizations).
 * The knocks on the gate (the trap-path log, read through
 * getGateLog — the same operator-verified road the Gate Log
 * window reads) stand as cells in time order, newest at the
 * right; the snapshot grades (getStoplightLog, the same
 * verified road) stand as their counts, the latest of each
 * one tap away. A cell touched, the knock's whole line
 * stands under the strip; a grade touched, its latest entry
 * — the account, the time, the record's reason.
 *
 * The strip states its own standing plainly, as the deck's
 * law requires: sealed where the session does not verify,
 * not-standing where this copy keeps no log, quiet where
 * the log is empty. Nothing is drawn from a record that did
 * not answer.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { getSupabaseClientConfig } from "./operatorAuth.server";
import { getGateLog, type GateLogView } from "./gateLog.server";
import { getStoplightLog, type StoplightView } from "./snapshotStoplight.server";
import type { StoplightGrade } from "./snapshotStoplight";
import {
  GRADE_ORDER,
  GRADE_WORDS,
  shapeGateStrip,
  type GateStripShape,
} from "./deckVisuals";

type StripState =
  | { kind: "loading" }
  | { kind: "down" }
  | { kind: "ready"; shape: GateStripShape };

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

export function DeckGateStrip() {
  const [state, setState] = useState<StripState>({ kind: "loading" });
  const [pickedCell, setPickedCell] = useState<string | null>(null);
  const [pickedGrade, setPickedGrade] = useState<StoplightGrade | null>(null);

  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const client = await loadAuthClient();
        const accessToken = client
          ? (await client.auth.getSession()).data.session?.access_token
          : undefined;
        if (!accessToken) {
          if (live) setState({ kind: "ready", shape: shapeGateStrip(null, null) });
          return;
        }
        const view: GateLogView | null = await getGateLog({ data: { accessToken } }).catch(
          () => null,
        );
        if (view === null) {
          if (live) setState({ kind: "down" });
          return;
        }
        // The grading log rides its own verification; its
        // failure never takes the knock strip down with it.
        const stoplight: StoplightView | null = await getStoplightLog({
          data: { accessToken },
        }).catch(() => null);
        if (live) setState({ kind: "ready", shape: shapeGateStrip(view, stoplight) });
      } catch {
        if (live) setState({ kind: "down" });
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  if (state.kind === "loading") {
    return (
      <div className="office-deck__gate">
        <p className="office-deck__note">READING THE GATE…</p>
      </div>
    );
  }
  if (state.kind === "down") {
    return (
      <div className="office-deck__gate">
        <p className="office-deck__note">
          THE GATE LOG DID NOT ANSWER — nothing is drawn here rather than a guess. The full
          record stands in the Gate Log.
        </p>
      </div>
    );
  }

  const shape = state.shape;
  const gradesBlock = shape.grades.available ? (
    <>
      <div className="office-deck__grade-chips" role="group" aria-label="Snapshot grades on the record">
        {GRADE_ORDER.map((grade) => (
          <button
            key={grade}
            type="button"
            className={`office-deck__grade-chip office-deck__grade-chip--${grade}${
              pickedGrade === grade ? " is-picked" : ""
            }`}
            aria-pressed={pickedGrade === grade}
            onClick={() => setPickedGrade(pickedGrade === grade ? null : grade)}
          >
            <span className="office-deck__grade-dot" aria-hidden="true" />
            {grade.toUpperCase()} · {shape.grades.counts[grade]}
          </button>
        ))}
      </div>
      {pickedGrade && shape.grades.latest[pickedGrade] && (
        <p className="office-deck__note">
          {GRADE_WORDS[pickedGrade]}. Latest: {shape.grades.latest[pickedGrade]!.account} —{" "}
          {new Date(shape.grades.latest[pickedGrade]!.at).toLocaleString()} —{" "}
          {shape.grades.latest[pickedGrade]!.reason}
        </p>
      )}
      {pickedGrade && !shape.grades.latest[pickedGrade] && (
        <p className="office-deck__note">
          {GRADE_WORDS[pickedGrade]}. No entry of this grade stands on the record.
        </p>
      )}
    </>
  ) : (
    <p className="office-deck__note">
      THE GRADING LOG DOES NOT ANSWER ON THIS COPY — no grades are drawn.
    </p>
  );

  if (shape.kind === "sealed") {
    return (
      <div className="office-deck__gate">
        <p className="office-deck__note">
          THE GATE LOG ANSWERS ONLY TO THE OPERATOR&rsquo;S VERIFIED SESSION — under it, the
          knocks and the grades stand here as a strip. The full record stands in the Gate Log.
        </p>
        {gradesBlock}
      </div>
    );
  }
  if (shape.kind === "unavailable") {
    return (
      <div className="office-deck__gate">
        <p className="office-deck__note">
          THE KNOCK LOG DOES NOT STAND ON THIS COPY — the public copy keeps no local log. Where
          the log lives, the knocks stand here as a strip; the full record stands in the Gate
          Log.
        </p>
        {gradesBlock}
      </div>
    );
  }
  if (shape.kind === "empty") {
    return (
      <div className="office-deck__gate">
        <p className="office-deck__note">
          NO KNOCKS RECORDED — the gate stands quiet on this record.
        </p>
        {gradesBlock}
      </div>
    );
  }

  const picked = shape.cells.find((cell) => cell.key === pickedCell) ?? null;
  return (
    <div className="office-deck__gate">
      <div className="office-deck__gate-nums">
        <span>
          KNOCKS ON THE RECORD <strong>{shape.total}</strong>
        </span>
        <span>
          SOURCES <strong>{shape.distinctIps}</strong>
        </span>
        <span>
          TRAP PATHS <strong>{shape.distinctPaths}</strong>
        </span>
      </div>
      <div
        className="office-deck__gate-strip"
        role="group"
        aria-label="The newest knocks, oldest at the left"
      >
        {shape.cells.map((cell) => (
          <button
            key={cell.key}
            type="button"
            className={`office-deck__gate-cell${pickedCell === cell.key ? " is-picked" : ""}`}
            aria-pressed={pickedCell === cell.key}
            aria-label={`${cell.method} ${cell.path}, ${cell.ts}`}
            title={`${cell.method} ${cell.path}`}
            onClick={() => setPickedCell(pickedCell === cell.key ? null : cell.key)}
          />
        ))}
      </div>
      <div className="office-deck__gate-ends" aria-hidden="true">
        <span>{shape.cells[0]?.ts ?? ""}</span>
        <span>{shape.cells[shape.cells.length - 1]?.ts ?? ""}</span>
      </div>
      {picked ? (
        <p className="office-deck__note office-deck__gate-detail">{picked.detail}</p>
      ) : (
        <p className="office-deck__note">
          THE NEWEST KNOCKS, OLDEST AT THE LEFT — touch one and its whole line stands here.
        </p>
      )}
      {gradesBlock}
    </div>
  );
}
