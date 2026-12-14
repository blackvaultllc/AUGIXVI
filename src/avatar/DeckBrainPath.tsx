/**
 * THE BRAIN PATH — the order the brain answers in, standing
 * as a path on the deck (owner order 2026-12-14 14:36 CST:
 * more visualizations, more interactive). The path is
 * BRAIN_ORDER itself (brainOrder.ts): groq → gemini →
 * openrouter → mistral → nvidia → ollama → the labeled
 * stand-in. The states are the deck's own real readings —
 * the cloud legs read the stage's cloud state as one pipe,
 * the home core's leg reads the core link, the stand-in's
 * word follows from both (deckVisuals.ts shapes them; the
 * shaping law states plainly that no per-leg answering feed
 * reaches this surface). A leg touched, its fact from the
 * record stands under the path. When a leg's state changes,
 * its light pulses once — the path lives on real change,
 * and under reduced motion it stands still and complete.
 */
import { useState } from "react";
import type { CoreStatus } from "./coreLink";
import type { BrainName } from "./brainOrder";
import { BRAIN_LEG_FACTS, brainPathStates } from "./deckVisuals";

export function DeckBrainPath({
  coreStatus,
  cloudDown,
}: {
  coreStatus: CoreStatus;
  cloudDown: boolean;
}) {
  const states = brainPathStates({ coreStatus, cloudDown });
  const [picked, setPicked] = useState<BrainName | null>(null);
  return (
    <div className="office-deck__brainpath">
      <ol className="office-deck__path">
        {states.map((state, i) => (
          <li key={state.leg} className="office-deck__path-leg">
            <button
              type="button"
              className={`office-deck__path-node office-deck__path-node--${state.tone}${
                picked === state.leg ? " is-picked" : ""
              }`}
              aria-pressed={picked === state.leg}
              onClick={() => setPicked(picked === state.leg ? null : state.leg)}
            >
              <span
                key={`${state.leg}-${state.word}`}
                className="office-deck__path-dot"
                aria-hidden="true"
              />
              <span className="office-deck__path-label">{state.label}</span>
              <span className="office-deck__path-word">{state.word}</span>
            </button>
            {i < states.length - 1 && (
              <span className="office-deck__path-link" aria-hidden="true" />
            )}
          </li>
        ))}
      </ol>
      {picked && (
        <p className="office-deck__note office-deck__path-fact">{BRAIN_LEG_FACTS[picked]}</p>
      )}
      <p className="office-deck__note">
        THE ORDER THE BRAIN ANSWERS IN — the first leg that replies speaks. This surface reads
        the cloud legs as one pipe and the home core by its link; no finer reading reaches it,
        so no finer state is drawn.
      </p>
    </div>
  );
}
