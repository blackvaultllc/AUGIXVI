/**
 * THE CAPTAIN'S DECK (owner order 2026-12-06 ~18:30 CST) —
 * his command area for the ship: "put a section in there
 * where I can control the ship... my captain area... to look
 * at live statistics and things... my Batman computer area."
 *
 * It stands in the Captain's Office beside the Case Room and
 * the Study, and nowhere else. Every number on it is counted
 * server-side from the real records (the gate log, the door
 * strikes, the sector watch, the home brain's own answer) and
 * it refreshes itself while it stands open. A source that
 * does not exist on the answering copy says so on its face —
 * nothing here is seeded, simulated, or dressed up.
 *
 * The levers are the real ones: JUGGERNAUT — Agamoss's full
 * defense. Activating it records the activation, assembles
 * the defense picture from the real logs, and prepares the
 * IC3 package for his review. It is never filed from here;
 * filing at ic3.gov is his own act.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { getCaptainDeck, setJuggernaut, type CaptainDeckView as DeckView } from "./captainDeck.server";
import { runBrainBenchmark } from "./brainBenchmark.server";
import {
  getWatchProposals,
  decideWatchProposal,
  type WatchView,
} from "./superintelligenceWatch.server";
import { getOperatorAccessToken } from "./trustedDevice";

type DeckState =
  | { kind: "loading" }
  | { kind: "closed" }
  | { kind: "open"; view: DeckView };

const REFRESH_MS = 15_000;

export function CaptainDeckView({ onClose }: { onClose: () => void }) {
  const [state, setState] = useState<DeckState>({ kind: "loading" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const stateRef = useRef(state);
  stateRef.current = state;

  const load = useCallback(async () => {
    try {
      const token = await getOperatorAccessToken();
      if (!token) {
        setState({ kind: "closed" });
        return;
      }
      const view = await getCaptainDeck({ data: { accessToken: token } });
      if (!view.authorized) {
        setState({ kind: "closed" });
        return;
      }
      setState({ kind: "open", view });
    } catch {
      if (stateRef.current.kind === "loading") setState({ kind: "closed" });
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = setInterval(() => void load(), REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  const flipJuggernaut = async (active: boolean) => {
    setBusy(true);
    setError("");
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
      setState({ kind: "open", view });
    } catch {
      setError("Juggernaut did not answer. Nothing was changed.");
    } finally {
      setBusy(false);
    }
  };

  const [watch, setWatch] = useState<WatchView | null>(null);
  const [benchNote, setBenchNote] = useState("");
  const loadWatch = useCallback(async () => {
    try {
      const token = await getOperatorAccessToken();
      if (!token) return;
      const result = await getWatchProposals({ data: { accessToken: token } });
      if (result.authorized) setWatch(result);
    } catch {
      // The watch section states its own unavailability below.
    }
  }, []);
  useEffect(() => {
    void loadWatch();
  }, [loadWatch]);

  const runBenchmark = async () => {
    setBusy(true);
    setBenchNote("");
    try {
      const token = await getOperatorAccessToken();
      if (!token) return;
      const result = await runBrainBenchmark({ data: { accessToken: token } });
      setBenchNote(result.note);
      void load();
    } catch {
      setBenchNote("The benchmark did not answer. Nothing was recorded.");
    } finally {
      setBusy(false);
    }
  };

  const decide = async (id: string, decision: "approved" | "denied") => {
    setBusy(true);
    try {
      const token = await getOperatorAccessToken();
      if (!token) return;
      const reason = window.prompt(
        decision === "approved"
          ? "Approved — your reason, for the record (approval builds nothing by itself; the one-build path does):"
          : "Denied — your reason, for the record:",
      );
      if (reason === null) return;
      const result = await decideWatchProposal({ data: { accessToken: token, id, decision, reason } });
      if (result.authorized) setWatch(result);
    } finally {
      setBusy(false);
    }
  };

  const view = state.kind === "open" ? state.view : null;
  const juggernaut = view?.juggernaut ?? null;
  const latestActivation = juggernaut?.activations.at(-1) ?? null;

  return (
    <div className="office-captain-deck" aria-label="The Captain's Deck — command">
      <p className="office-captain-deck__plate">Captain&apos;s Deck</p>
      <p className="office-captain-deck__law">
        Your command area. Every figure is counted live from the ship&apos;s own records — the
        gate log, the door strikes, the sector watch, the home brain. A source this copy cannot
        reach says so on its face. Nothing here is simulated.
      </p>
      <button type="button" className="captains-office__btn" onClick={onClose}>
        Back to the office
      </button>

      {state.kind === "loading" && <p className="office-captain-deck__note">Opening the deck…</p>}
      {state.kind === "closed" && (
        <p className="office-captain-deck__note">
          The deck answers only to the Captain&apos;s own verified sign-in.
        </p>
      )}

      {view && (
        <>
          <p className="office-captain-deck__note">
            {view.available
              ? `Live — counted at ${new Date(view.generatedAt).toLocaleTimeString()}. Refreshes on its own.`
              : "This copy cannot reach the home core's records. Open the deck on the home core for the live figures."}
          </p>

          <section className="office-captain-deck__section" aria-label="Gate and door">
            <h3 className="office-captain-deck__heading">Gate &amp; Door</h3>
            {view.gate ? (
              <ul className="office-captain-deck__stats">
                <li>Recorded gate attempts: {view.gate.total}</li>
                <li>In the last 24 hours: {view.gate.last24h}</li>
                <li>Distinct addresses: {view.gate.uniqueIps}</li>
                <li>Probe paths at secrets/admin surfaces: {view.gate.probePaths}</li>
              </ul>
            ) : (
              <p className="office-captain-deck__note">Gate log unavailable on this copy.</p>
            )}
            {view.strikes ? (
              <ul className="office-captain-deck__stats">
                <li>
                  Door strikes: {view.strikes.totalStrikes} across {view.strikes.addresses}{" "}
                  addresses — {view.strikes.restricted} restricted
                </li>
              </ul>
            ) : (
              <p className="office-captain-deck__note">Door strikes unavailable on this copy.</p>
            )}
            {view.gate && view.gate.recent.length > 0 && (
              <ul className="office-captain-deck__recent">
                {view.gate.recent.map((attempt, i) => (
                  <li key={`${attempt.ts}-${i}`}>
                    {attempt.ts} — {attempt.method} {attempt.path} — {attempt.ip}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="office-captain-deck__section" aria-label="Sector watch">
            <h3 className="office-captain-deck__heading">Sector Watch</h3>
            {view.sector ? (
              <ul className="office-captain-deck__stats">
                <li>Log entries: {view.sector.logEntries}</li>
                <li>Events: {view.sector.events}</li>
                <li>Judgments: {view.sector.judgments}</li>
                {view.sector.latestTs && <li>Latest activity: {view.sector.latestTs}</li>}
              </ul>
            ) : (
              <p className="office-captain-deck__note">Sector watch unavailable on this copy.</p>
            )}
          </section>

          <section className="office-captain-deck__section" aria-label="Core and brain">
            <h3 className="office-captain-deck__heading">Core &amp; Brain</h3>
            {view.ollama ? (
              <ul className="office-captain-deck__stats">
                <li>Home brain: Ollama {view.ollama.version} — answering</li>
                <li>Models on the core: {view.ollama.models}</li>
              </ul>
            ) : (
              <p className="office-captain-deck__note">
                The home brain is not answering from this copy.
              </p>
            )}
          </section>

          <section className="office-captain-deck__section" aria-label="Hardware meters">
            <h3 className="office-captain-deck__heading">Hardware — the Home Core</h3>
            {view.hardware ? (
              <ul className="office-captain-deck__stats">
                <li>RAM in use: {view.hardware.ramUsedPct === null ? "no reading" : `${view.hardware.ramUsedPct}%`}</li>
                <li>CPU temperature: {view.hardware.cpuTempC === null ? "no reading" : `${view.hardware.cpuTempC}°C`}</li>
                <li>Disk in use: {view.hardware.diskUsedPct === null ? "no reading" : `${view.hardware.diskUsedPct}%`}</li>
                <li>
                  Models loaded now:{" "}
                  {view.hardware.loadedModels.length > 0 ? view.hardware.loadedModels.join(", ") : "none loaded"}
                </li>
              </ul>
            ) : (
              <p className="office-captain-deck__note">
                The meters read the home core itself — this copy is not the core, so they stand
                unavailable here.
              </p>
            )}
          </section>

          <section className="office-captain-deck__section" aria-label="Overwatch">
            <h3 className="office-captain-deck__heading">Overwatch — the Estate under Agamoss</h3>
            <ul className="office-captain-deck__stats">
              <li>Cameras: {view.overwatch.cameras}</li>
              <li>His machines: {view.overwatch.machines}</li>
              <li>His phone: {view.overwatch.phone}</li>
              <li>Drones (Sentinel / AUGIBOT): {view.overwatch.drones}</li>
            </ul>
          </section>

          <section className="office-captain-deck__section" aria-label="Agamoss and the SIS">
            <h3 className="office-captain-deck__heading">Agamoss &amp; the SIS</h3>
            <p className="office-captain-deck__note">
              Agamoss is king of the serpents and holds the full defensive knowledge. His SIS
              serpents stand posted at the owner&apos;s other websites — watch, defend, protect;
              offense by emergency standards only, under the owner&apos;s authority, the lawful
              way. Each serpent carries only its assignment (need-to-know); Agamoss deploys what
              the situation calls for, never all at once.
            </p>
            <p className="office-captain-deck__note">
              Serpent reports on record in this construct: none — no site has a serpent reporting
              here yet, and the board says so rather than inventing coverage.
            </p>
          </section>

          <section className="office-captain-deck__section" aria-label="Brain benchmark">
            <h3 className="office-captain-deck__heading">Brain Benchmark — Measured, Not Claimed</h3>
            {view.benchmark ? (
              <>
                <p className="office-captain-deck__note">Last measured run: {view.benchmark.at}</p>
                <ul className="office-captain-deck__stats">
                  {view.benchmark.rows.map((row) => (
                    <li key={row.provider}>
                      {row.provider}: {row.answered ? `answered in ${row.latencyMs}ms` : "did not answer"} —{" "}
                      {row.note}
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="office-captain-deck__note">No measured run on record yet.</p>
            )}
            <button
              type="button"
              className="captains-office__btn captains-office__btn--gold"
              disabled={busy}
              onClick={() => void runBenchmark()}
            >
              Measure the brains now
            </button>
            {benchNote && <p className="office-captain-deck__note">{benchNote}</p>}
          </section>

          <section className="office-captain-deck__section" aria-label="Superintelligence watch">
            <h3 className="office-captain-deck__heading">Superintelligence Watch — Proposals</h3>
            <p className="office-captain-deck__note">
              The watch files proposals; it adds nothing on its own. Montu flags first — a flag
              advises, it never blocks you. Your decision is the only door, and you may bypass
              Montu at any time. Approval builds nothing by itself: the one-build path does,
              online and offline together.
            </p>
            {watch === null && (
              <p className="office-captain-deck__note">The watch&apos;s record has not answered yet.</p>
            )}
            {watch && !watch.storageAvailable && (
              <p className="office-captain-deck__note">
                The proposals live on the home core — not reachable on this copy.
              </p>
            )}
            {watch && watch.storageAvailable && watch.proposals.length === 0 && (
              <p className="office-captain-deck__note">No proposals on record.</p>
            )}
            {watch &&
              watch.proposals.map((proposal) => (
                <div key={proposal.id} className="office-captain-deck__proposal">
                  <p className="office-captain-deck__note">
                    <strong>{proposal.found}</strong> — {proposal.at.slice(0, 10)} — status:{" "}
                    {proposal.status}
                  </p>
                  <ul className="office-captain-deck__stats">
                    <li>Why it matters: {proposal.relevance}</li>
                    <li>What it would add: {proposal.addition}</li>
                    <li>Where it would sit: {proposal.seat}</li>
                    {proposal.montuFlag && <li>Montu&apos;s flag: {proposal.montuFlag}</li>}
                    {proposal.decisionReason && <li>Your recorded reason: {proposal.decisionReason}</li>}
                  </ul>
                  {proposal.status === "proposed" && (
                    <div className="captains-office__knock-row">
                      <button
                        type="button"
                        className="captains-office__btn captains-office__btn--gold"
                        disabled={busy}
                        onClick={() => void decide(proposal.id, "approved")}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="captains-office__btn"
                        disabled={busy}
                        onClick={() => void decide(proposal.id, "denied")}
                      >
                        Deny
                      </button>
                    </div>
                  )}
                </div>
              ))}
          </section>

          {view.probabilityChain.length > 0 && (
            <section className="office-captain-deck__section" aria-label="The chain">
              <h3 className="office-captain-deck__heading">The Chain — Probability to Truth</h3>
              <ul className="office-captain-deck__stats">
                {view.probabilityChain.map((line) => (
                  <li key={line.slice(0, 24)}>{line}</li>
                ))}
              </ul>
            </section>
          )}

          <section className="office-captain-deck__section" aria-label="Juggernaut">
            <h3 className="office-captain-deck__heading">Juggernaut — Agamoss&apos;s Full Defense</h3>
            {juggernaut ? (
              <>
                <p className="office-captain-deck__note">
                  State: {juggernaut.active ? `ACTIVE — since ${juggernaut.activatedAt}` : "standing by"}
                </p>
                <button
                  type="button"
                  className="captains-office__btn captains-office__btn--gold"
                  disabled={busy}
                  onClick={() => void flipJuggernaut(!juggernaut.active)}
                >
                  {juggernaut.active ? "Stand Juggernaut down" : "Activate Juggernaut"}
                </button>
                {error && <p className="office-captain-deck__note">{error}</p>}
                {latestActivation && (
                  <>
                    <h4 className="office-captain-deck__subheading">
                      Latest activation — {latestActivation.at}
                    </h4>
                    <pre className="office-captain-deck__record">{latestActivation.picture}</pre>
                    <h4 className="office-captain-deck__subheading">
                      IC3 package — prepared for your review, not filed
                    </h4>
                    <pre className="office-captain-deck__record">{latestActivation.ic3Package}</pre>
                  </>
                )}
              </>
            ) : (
              <p className="office-captain-deck__note">
                Juggernaut&apos;s record lives on the home core. This copy cannot reach it.
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
