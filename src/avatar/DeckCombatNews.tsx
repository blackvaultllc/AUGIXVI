/**
 * CURRENT NEWS — THE COMBAT DESK'S FEED (owner order
 * 2026-12-14 ~16:26 CST: in combat mode, "here goes the
 * current news. I need everything.").
 *
 * Two real streams the construct already carries, each
 * item with its source and time:
 *
 * - FROM THE WATCH — the Sector Watch log (the cameras'
 *   own record, read through its operator-verified road,
 *   newest first): what the watch saw, where, and when.
 *   Where the watch does not answer on this copy, the
 *   block reads UNAVAILABLE — never filler.
 * - FROM THE RECORD — the hack watch: the latest entries
 *   of the house's defense history (the researched record
 *   of 2026-12-14, each entry carrying its attribution
 *   standing and its named source). This is the record,
 *   labeled as the record — not a live wire, and it does
 *   not pretend to be one.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { DEFENSE_HISTORY } from "./cyberHistory";
import { getSupabaseClientConfig } from "./operatorAuth.server";
import { getSectorWatch, type SectorWatchView } from "./sectorWatch.server";

type NewsState =
  | { kind: "loading" }
  | { kind: "down" }
  | { kind: "ready"; view: SectorWatchView };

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

const STANDING_WORDS: Record<string, string> = {
  proven: "PROVEN",
  theory: "THEORY",
  reported: "REPORTED",
  traditional: "TRADITIONAL KNOWLEDGE",
  held: "HELD ON OUR RECORD",
  "not-settled": "NOT SETTLED",
};

export function DeckCombatNews() {
  const [state, setState] = useState<NewsState>({ kind: "loading" });
  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const client = await loadAuthClient();
        const accessToken = client
          ? (await client.auth.getSession()).data.session?.access_token
          : undefined;
        if (!accessToken) {
          if (live) setState({ kind: "down" });
          return;
        }
        const view = await getSectorWatch({ data: { accessToken } }).catch(() => null);
        if (!live) return;
        if (!view || !view.authorized) setState({ kind: "down" });
        else setState({ kind: "ready", view });
      } catch {
        if (live) setState({ kind: "down" });
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  const recordEntries = DEFENSE_HISTORY.entries.slice(-5).reverse();

  return (
    <div className="office-deck__rows">
      <p className="office-deck__note">FROM THE WATCH — THE SECTOR LOG, NEWEST FIRST</p>
      {state.kind === "loading" && <p className="office-deck__note">READING THE WATCH…</p>}
      {state.kind === "down" && (
        <p className="office-deck__note">
          UNAVAILABLE — the sector watch does not answer on this copy. Nothing is drawn here
          rather than a guess.
        </p>
      )}
      {state.kind === "ready" &&
        (state.view.log.length === 0 ? (
          <p className="office-deck__note">THE WATCH LOG STANDS EMPTY — nothing recorded yet.</p>
        ) : (
          state.view.log.slice(0, 5).map((entry) => (
            <div className="office-deck__row" key={entry.id}>
              <span className="office-deck__row-label">
                {new Date(entry.at).toLocaleString("en-US", {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              <span className="office-deck__row-value">{entry.cameraName}</span>
              <span className="office-deck__row-note">{entry.text}</span>
            </div>
          ))
        ))}
      <p className="office-deck__note">
        FROM THE RECORD — THE HACK WATCH, LATEST ENTRIES ON THE HOUSE RECORD OF 2026-12-14
      </p>
      {recordEntries.map((entry) => (
        <div className="office-deck__row" key={entry.heading}>
          <span className="office-deck__row-label">
            {STANDING_WORDS[entry.standing] ?? entry.standing.toUpperCase()}
          </span>
          <span className="office-deck__row-value">{entry.heading}</span>
          <span className="office-deck__row-note">{entry.source}</span>
        </div>
      ))}
    </div>
  );
}
