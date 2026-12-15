// THE MORNING BOARDS (owner order, voice call 2026-12-15
// ~08:15 CST; the login order made exact in the same call):
// the first things on his eyes when he logs in — (1) the
// Hack Reports, (2) the Local Hacking Check, (3) Systems
// All Running — standing in the deck's opening view above
// the defense and offense charts, and behind their own
// windows on the deck menu's road.
//
// One read serves all three: the same getGridWall read the
// Grid Command Wall makes, on the operator's own session.
// When the read cannot stand, each board says UNAVAILABLE
// in plain words — never a guessed green. Shaping lives in
// morningBoards.ts (pure, test-pinned); this file is the
// read and the rendering.

import { useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { getGridWall, type GridWallView } from "./grid/grid.server";
import { getSupabaseClientConfig } from "./operatorAuth.server";
import {
  shapeHackReports,
  shapeLocalCheck,
  shapeSystemsBoard,
  type BoardLight,
  type SystemsBoardExtras,
} from "./morningBoards";

async function loadAuthClient() {
  const fromEnv =
    typeof import.meta !== "undefined"
      ? (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      : undefined;
  const envUrl = fromEnv?.["VITE_SUPABASE_URL"];
  const envKey = fromEnv?.["VITE_SUPABASE_PUBLISHABLE_KEY"];
  if (envUrl && envKey) return createClient(envUrl, envKey);
  const config = await getSupabaseClientConfig().catch(() => null);
  if (!config) return null;
  return createClient(config.url, config.publishableKey);
}

export type MorningViewState =
  | { phase: "loading" }
  | { phase: "ready"; view: GridWallView }
  | { phase: "down" };

export function useMorningView(active: boolean): MorningViewState {
  const [state, setState] = useState<MorningViewState>({ phase: "loading" });
  const aliveRef = useRef(true);
  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);
  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    const read = async () => {
      try {
        const client = await loadAuthClient();
        const token = client
          ? (await client.auth.getSession()).data.session?.access_token
          : undefined;
        if (!token) {
          if (!cancelled && aliveRef.current) setState({ phase: "down" });
          return;
        }
        const view = await getGridWall({ data: { accessToken: token } });
        if (!cancelled && aliveRef.current) setState({ phase: "ready", view });
      } catch {
        if (!cancelled && aliveRef.current) setState({ phase: "down" });
      }
    };
    void read();
    const timer = setInterval(() => void read(), 60_000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [active]);
  return state;
}

export function boardViewOf(state: MorningViewState): GridWallView | null {
  return state.phase === "ready" ? state.view : null;
}

function LightDot({ light }: { light: BoardLight }) {
  return <span className={`office-deck__light office-deck__light--${light}`} aria-hidden="true" />;
}

export function HackReportsBody({ state }: { state: MorningViewState }) {
  if (state.phase === "loading") {
    return <p className="office-deck__empty">READING THE FILED ROUND…</p>;
  }
  const shape = shapeHackReports(boardViewOf(state));
  return (
    <>
      <p className="office-deck__morning-note">{shape.standing}</p>
      {shape.lines.length > 0 ? (
        <div className="office-deck__rows">
          {shape.lines.map((line, i) => (
            <div className="office-deck__row" key={line.key}>
              <span className="office-deck__row-label">
                {i + 1}. {line.title}
              </span>
              <span className="office-deck__row-value">
                {line.source}
                {line.at ? ` · ${new Date(line.at).toLocaleDateString()}` : ""}
                {line.fresh ? " · NEW" : ""}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="office-deck__empty">NO HEADLINES STAND IN THE FILED ROUND.</p>
      )}
      {shape.moreCount > 0 && (
        <p className="office-deck__morning-note">
          {shape.moreCount} more headline{shape.moreCount === 1 ? "" : "s"} stand in the full round — the Grid Command Wall carries every one.
        </p>
      )}
      {shape.sourceLines.length > 0 && (
        <p className="office-deck__morning-note">{shape.sourceLines.join(" · ")}</p>
      )}
    </>
  );
}

export function LocalCheckBody({ state }: { state: MorningViewState }) {
  if (state.phase === "loading") {
    return <p className="office-deck__empty">READING THE LOCAL WATCH…</p>;
  }
  const shape = shapeLocalCheck(boardViewOf(state));
  return (
    <>
      <p className="office-deck__morning-note">
        <LightDot light={shape.light} /> {shape.verdict}
      </p>
      {shape.activity.map((line) => (
        <p className="office-deck__morning-note" key={line}>{line}</p>
      ))}
      {shape.rows.length > 0 && (
        <div className="office-deck__rows">
          {shape.rows.map((row) => (
            <div className="office-deck__row" key={row.key}>
              <span className="office-deck__row-label">
                <LightDot light={row.light} /> {row.label}
              </span>
              <span className="office-deck__row-value">{row.state}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export function SystemsBoardBody({
  state,
  extras,
}: {
  state: MorningViewState;
  extras: SystemsBoardExtras;
}) {
  if (state.phase === "loading") {
    return <p className="office-deck__empty">READING THE STANDING SYSTEMS…</p>;
  }
  const shape = shapeSystemsBoard(boardViewOf(state), extras);
  return (
    <>
      {shape.downCount > 0 && (
        <p className="office-deck__morning-note">
          {shape.downCount} leg{shape.downCount === 1 ? " reads" : "s read"} DOWN below — each named in its own words.
        </p>
      )}
      {shape.sections.map((section) => (
        <div key={section.key}>
          <h4 className="office-deck__subheading">{section.title}</h4>
          <div className="office-deck__rows">
            {section.rows.map((row) => (
              <div className="office-deck__row" key={row.key}>
                <span className="office-deck__row-label">
                  <LightDot light={row.light} /> {row.label}
                </span>
                <span className="office-deck__row-value">{row.state}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
