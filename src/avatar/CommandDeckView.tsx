/**
 * THE COMMAND DECK — the Office's HUD room (owner order
 * 2026-12-07): the sandbox deck he approved, stood up inside
 * his Office in the construct — stat tiles across the top,
 * OSIRIS in the center core with the live clock, the Matrix
 * window directly under the center, Core Systems gauges, a
 * recorded-activity graph, the Agamoss Security panel, the
 * construct roster, the Sentinel panel, an event log, and
 * command buttons along the bottom.
 *
 * REAL DATA ONLY — his order, and the room's law. Every
 * figure rides the Captain's Deck pipe (the gate log, the
 * door strikes, the sector watch, the home core's real
 * meters, the home brain's own answer) or the inbox's own
 * counts; the Agamoss panel also carries the dated defense
 * record. A source this copy cannot reach reads NOT LINKED
 * on its face (commandDeck.ts shapes it so) — nothing here
 * is simulated, and the word does not appear on the deck.
 *
 * The buttons are real levers, not dress: Run Diagnostics
 * re-counts the ship at that moment and writes what it found
 * into the log; Measure the Brains runs the standing brain
 * benchmark; Juggernaut activates and stands down through
 * the Deck's own endpoint — it prepares the IC3 package for
 * his review and never files it.
 *
 * Osiris stands at the center of THIS room as a plate and a
 * clock — the stage's Osiris, his look and his voice, are
 * not touched by this room in any way.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import {
  getCaptainDeck,
  setJuggernaut,
  type CaptainDeckView as DeckFacts,
} from "./captainDeck.server";
import { runBrainBenchmark } from "./brainBenchmark.server";
import { getNotifications, getInboxRequests } from "./notifications.server";
import { categorizeNotifications } from "./notificationCategories";
import { SandboxRain } from "./SandboxRain";
import { getOperatorAccessToken } from "./trustedDevice";
import {
  COMMAND_ROSTER,
  buildCommandPanels,
  type CommandDeckFacts,
  type InboxCounts,
} from "./commandDeck";

type DeckState = { kind: "loading" } | { kind: "closed" } | { kind: "open" };

const REFRESH_MS = 15_000;

function useNow(stepMs: number): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), stepMs);
    return () => clearInterval(timer);
  }, [stepMs]);
  return now;
}

function formatUptime(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(seconds)}`
    : `${pad(minutes)}:${pad(seconds)}`;
}

export function CommandDeckView({ onClose }: { onClose: () => void }) {
  const [state, setState] = useState<DeckState>({ kind: "loading" });
  const [facts, setFacts] = useState<CommandDeckFacts | null>(null);
  const [inbox, setInbox] = useState<InboxCounts | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [sessionLog, setSessionLog] = useState<string[]>([]);
  const openedAtRef = useRef(Date.now());
  const stateRef = useRef(state);
  stateRef.current = state;
  const now = useNow(1000);

  const load = useCallback(async (): Promise<DeckFacts | null> => {
    try {
      const token = await getOperatorAccessToken();
      if (!token) {
        setState({ kind: "closed" });
        return null;
      }
      const [view, inboxView, requestsView] = await Promise.all([
        getCaptainDeck({ data: { accessToken: token } }),
        getNotifications({ data: { accessToken: token } }).catch(() => null),
        getInboxRequests({ data: { accessToken: token } }).catch(() => null),
      ]);
      if (!view.authorized) {
        setState({ kind: "closed" });
        return null;
      }
      setFacts(view);
      if (inboxView && inboxView.authorized && inboxView.storageAvailable) {
        const requestsById = new Map(
          (requestsView?.authorized ? requestsView.requests : []).map((r) => [r.id, r]),
        );
        const piles = categorizeNotifications(inboxView.entries, requestsById);
        setInbox({
          deities: piles.deities.length,
          contracts: piles.contracts.length,
          agents: piles.agents.length,
          unread: inboxView.unread,
        });
      } else {
        setInbox(null);
      }
      setState({ kind: "open" });
      return view;
    } catch {
      if (stateRef.current.kind === "loading") setState({ kind: "closed" });
      return null;
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = setInterval(() => void load(), REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  const logLine = useCallback((line: string) => {
    setSessionLog((lines) => [line, ...lines].slice(0, 6));
  }, []);

  const runDiagnostics = async () => {
    setBusy(true);
    try {
      const view = await load();
      if (view) {
        logLine(
          `Diagnostics — counted at ${new Date(view.generatedAt).toLocaleTimeString()}: ` +
            `gate ${view.gate ? view.gate.total : "not linked"}, ` +
            `strikes ${view.strikes ? view.strikes.totalStrikes : "not linked"}, ` +
            `sector ${view.sector ? view.sector.events : "not linked"} events, ` +
            `brain ${view.ollama ? `answering (Ollama ${view.ollama.version})` : "not answering from this copy"}.`,
        );
      } else {
        logLine("Diagnostics — the deck did not answer. Nothing was changed.");
      }
    } finally {
      setBusy(false);
    }
  };

  const measureBrains = async () => {
    setBusy(true);
    setNote("");
    try {
      const token = await getOperatorAccessToken();
      if (!token) return;
      const result = await runBrainBenchmark({ data: { accessToken: token } });
      setNote(result.note);
      logLine(`Brain benchmark — ${result.note}`);
      void load();
    } catch {
      setNote("The benchmark did not answer. Nothing was recorded.");
    } finally {
      setBusy(false);
    }
  };

  const flipJuggernaut = async (active: boolean) => {
    setBusy(true);
    setNote("");
    try {
      const token = await getOperatorAccessToken();
      if (!token) {
        setState({ kind: "closed" });
        return;
      }
      const view = await setJuggernaut({ data: { accessToken: token, active } });
      if (!view.authorized) {
        setState({ kind: "closed" });
        return;
      }
      setFacts(view);
      setState({ kind: "open" });
      logLine(
        active
          ? "Juggernaut activated — the defense picture and the IC3 package stand on the Captain's Deck for your review. Nothing was filed."
          : "Juggernaut stood down.",
      );
    } catch {
      setNote("Juggernaut did not answer. Nothing was changed.");
    } finally {
      setBusy(false);
    }
  };

  const panels = buildCommandPanels(facts, inbox);
  const juggernautActive = facts?.juggernaut?.active ?? false;
  const juggernautLinked = facts?.juggernaut != null;

  return (
    <div className="office-command-deck" aria-label="The Command Deck — the Office HUD">
      <p className="office-command-deck__plate">Command Deck</p>
      <p className="office-command-deck__law">
        Your office board. Every figure is counted from the ship&apos;s own records — the gate
        log, the door strikes, the sector watch, the home core&apos;s meters, the inbox. A source
        this copy cannot reach reads NOT LINKED on its face. Nothing here is invented.
      </p>
      <button type="button" className="captains-office__btn" onClick={onClose}>
        Back to the office
      </button>

      {state.kind === "loading" && <p className="office-command-deck__note">Opening the deck…</p>}
      {state.kind === "closed" && (
        <p className="office-command-deck__note">
          The deck answers only to the Captain&apos;s own verified sign-in.
        </p>
      )}

      {state.kind === "open" && (
        <>
          <p className="office-command-deck__note">
            {facts?.available
              ? `Live — counted at ${new Date(facts.generatedAt).toLocaleTimeString()}. Refreshes on its own.`
              : "This copy cannot reach the home core's records — unlinked panels say so. Open the deck on the home core for the live figures."}
          </p>

          <div className="office-command-deck__tiles" role="list" aria-label="Standing figures">
            {panels.tiles.map((tile) => (
              <div
                key={tile.label}
                role="listitem"
                className={`office-command-deck__tile${tile.linked ? "" : " office-command-deck__tile--unlinked"}`}
              >
                <span className="office-command-deck__tile-value">{tile.value}</span>
                <span className="office-command-deck__tile-label">{tile.label}</span>
              </div>
            ))}
          </div>

          <div className="office-command-deck__grid">
            <div className="office-command-deck__column">
              <section className="office-command-deck__panel" aria-label="Core systems">
                <h3 className="office-command-deck__heading">Core Systems — the Home Core</h3>
                <ul className="office-command-deck__gauges">
                  {panels.gauges.map((gaugeRow) => (
                    <li key={gaugeRow.label} className="office-command-deck__gauge">
                      <span className="office-command-deck__gauge-label">{gaugeRow.label}</span>
                      <span
                        className={`office-command-deck__gauge-value${gaugeRow.linked ? "" : " office-command-deck__unlinked"}`}
                      >
                        {gaugeRow.text}
                      </span>
                      {gaugeRow.pct !== null && (
                        <span className="office-command-deck__bar" aria-hidden="true">
                          <span
                            className="office-command-deck__bar-fill"
                            style={{ width: `${Math.min(100, Math.max(0, gaugeRow.pct))}%` }}
                          />
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="office-command-deck__panel" aria-label="Recorded activity">
                <h3 className="office-command-deck__heading">Recorded Activity</h3>
                {panels.bars ? (
                  <ul className="office-command-deck__bars">
                    {panels.bars.map((bar) => (
                      <li key={bar.label} className="office-command-deck__bar-row">
                        <span className="office-command-deck__bar-label">{bar.label}</span>
                        <span className="office-command-deck__bar" aria-hidden="true">
                          <span
                            className="office-command-deck__bar-fill"
                            style={{ width: `${Math.round(bar.share * 100)}%` }}
                          />
                        </span>
                        <span className="office-command-deck__bar-value">{bar.value}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="office-command-deck__unlinked">— NOT LINKED</p>
                )}
              </section>

              <section className="office-command-deck__panel" aria-label="Inbox counts">
                <h3 className="office-command-deck__heading">Inbox — by Tab</h3>
                {panels.inbox ? (
                  <ul className="office-command-deck__stats">
                    {panels.inbox.map((row) => (
                      <li key={row.label}>
                        {row.label}: {row.count}
                      </li>
                    ))}
                    <li>Unread: {panels.inboxUnread ?? 0}</li>
                  </ul>
                ) : (
                  <p className="office-command-deck__unlinked">— NOT LINKED</p>
                )}
              </section>
            </div>

            <div className="office-command-deck__column office-command-deck__column--center">
              <section
                className="office-command-deck__panel office-command-deck__core"
                aria-label="King Zero — the center core"
              >
                {/* OSIRIS STANDS IN THE BOX, THE SANDBOX MATRIX
                    RAINS INSIDE IT BEHIND HIM (owner order
                    2026-12-07 13:17 CST): the center box holds
                    Osiris, and inside the box, behind him, is
                    the same color Matrix from his sandbox — not
                    the lining, not another rain. */}
                <div className="office-command-deck__core-rain" aria-hidden="true">
                  {/* The box's own measure steps down with the
                      locked size (owner order 2026-12-09: 12→10
                      everywhere; the deck boxes take the same
                      2px step, 15→13 and 14→12). */}
                  <SandboxRain surface="inside" variant="fill" fontSize={13} />
                </div>
                <div className="office-command-deck__disc" aria-hidden="true">
                  <span className="office-command-deck__disc-ring" />
                </div>
                <p className="office-command-deck__core-name">OSIRIS</p>
                <p className="office-command-deck__core-seat">Gate Key · Center Core</p>
                <p className="office-command-deck__clock">
                  {now.toLocaleTimeString([], { hour12: false })}
                </p>
                <p className="office-command-deck__core-sub">
                  {now.toLocaleDateString([], {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
                <p className="office-command-deck__core-sub">
                  Session uptime {formatUptime(now.getTime() - openedAtRef.current)}
                </p>
              </section>

              <section className="office-command-deck__panel" aria-label="The Matrix window">
                <h3 className="office-command-deck__heading">The Matrix Window</h3>
                <div className="office-command-deck__matrix">
                  <SandboxRain surface="inside" variant="fill" fontSize={12} />
                </div>
                <p className="office-command-deck__note">
                  The sandbox Matrix — gold and red rain, his code and the company&apos;s words
                  spelling down the streams, the same rain as the login and the stage.
                </p>
              </section>
            </div>

            <div className="office-command-deck__column">
              <section className="office-command-deck__panel" aria-label="Agamoss security">
                <h3 className="office-command-deck__heading">Agamoss Security</h3>
                <ul className="office-command-deck__rows">
                  {panels.agamoss.map((row) => (
                    <li key={row.label} className="office-command-deck__row">
                      <span className="office-command-deck__row-label">{row.label}</span>
                      <span
                        className={`office-command-deck__row-text${row.linked ? "" : " office-command-deck__unlinked"}`}
                      >
                        {row.text}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="office-command-deck__note">
                  SIS serpents stand posted at the owner&apos;s other websites — watch, defend,
                  protect; offense by emergency standards only. No serpent reports to this
                  construct yet, so the row above says NOT LINKED rather than inventing coverage.
                </p>
              </section>

              <section className="office-command-deck__panel" aria-label="Construct roster">
                <h3 className="office-command-deck__heading">Construct Roster</h3>
                <ul className="office-command-deck__rows">
                  {COMMAND_ROSTER.map((entry) => (
                    <li key={entry.name} className="office-command-deck__row">
                      <span className="office-command-deck__row-label">{entry.name}</span>
                      <span className="office-command-deck__row-text">{entry.seat}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="office-command-deck__panel" aria-label="Overwatch — the estate">
                <h3 className="office-command-deck__heading">Overwatch — the Estate</h3>
                <ul className="office-command-deck__rows">
                  {panels.sentinel.map((row) => (
                    <li key={row.label} className="office-command-deck__row">
                      <span className="office-command-deck__row-label">{row.label}</span>
                      <span
                        className={`office-command-deck__row-text${row.linked ? "" : " office-command-deck__unlinked"}`}
                      >
                        {row.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>

          <section
            className="office-command-deck__panel office-command-deck__log-panel"
            aria-label="Event log"
          >
            <h3 className="office-command-deck__heading">Event Log — the Gate&apos;s Latest</h3>
            {sessionLog.length > 0 && (
              <ul className="office-command-deck__log">
                {sessionLog.map((line, i) => (
                  <li key={`session-${i}`}>{line}</li>
                ))}
              </ul>
            )}
            {panels.eventLogLinked ? (
              panels.eventLog.length > 0 ? (
                <ul className="office-command-deck__log">
                  {panels.eventLog.map((line, i) => (
                    <li key={`gate-${i}`}>{line}</li>
                  ))}
                </ul>
              ) : (
                <p className="office-command-deck__note">No gate attempts on record.</p>
              )
            ) : (
              <p className="office-command-deck__unlinked">— NOT LINKED</p>
            )}
          </section>

          <div className="office-command-deck__commands" aria-label="Deck commands">
            <button
              type="button"
              className="captains-office__btn captains-office__btn--gold"
              disabled={busy}
              onClick={() => void runDiagnostics()}
            >
              Run Diagnostics
            </button>
            <button
              type="button"
              className="captains-office__btn captains-office__btn--gold"
              disabled={busy}
              onClick={() => void measureBrains()}
            >
              Measure the Brains
            </button>
            <button
              type="button"
              className="captains-office__btn captains-office__btn--gold"
              disabled={busy || !juggernautLinked}
              onClick={() => void flipJuggernaut(!juggernautActive)}
            >
              {juggernautActive ? "Stand Juggernaut Down" : "Activate Juggernaut"}
            </button>
          </div>
          {note && <p className="office-command-deck__note">{note}</p>}
        </>
      )}
    </div>
  );
}
