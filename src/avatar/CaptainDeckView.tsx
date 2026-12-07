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
