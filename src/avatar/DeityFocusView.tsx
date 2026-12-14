/**
 * THE FOCUS VIEW — A SYMBOL AT THE CENTER (owner order,
 * voice call 2026-12-14): when he clicks one of the symbols
 * — an Alusi, a presence, the King, the Source — it opens
 * PRIMARILY IN THE MIDDLE OF THE SCREEN: the symbol large
 * at the center, its OWN Matrix running behind it, the
 * information of what it can do, and its abilities
 * presented as CLICKABLE controls he can actually use.
 *
 * THE REAL ABILITIES LAW (the same order): an ability
 * button must run the real system function it names —
 * callers pass only actions drawn from the system's real
 * ability inventory (the deck's and the stage's own
 * openers). An ability with no real function behind it is
 * shown as INFORMATION, in the record lines — never as a
 * working button, and nothing fakes an effect. Where a
 * caller has no functions to give (the Hall window), every
 * ability stands as information, and the view says where
 * the working controls stand.
 *
 * Chukwu stands here by name and drawn symbol only — the
 * chalk lines — with NO controls under him: the Source is
 * named, not operated. The King's emblem stands at the
 * view's left as the way back, animated as he loves it —
 * the wings sway, the sun glows, and the glow strengthens
 * while the seat speaks (the caller's speaking state).
 */
import type { ReactNode } from "react";
import { IgboSymbol, hasIgboSymbol } from "./IgboSymbols";
import { SandboxRain } from "./SandboxRain";

export type DeityFocusAction = {
  label: string;
  sub?: string;
  onClick: () => void;
};

export function DeityFocusView({
  name,
  job,
  detail,
  symbolId,
  emblemSrc,
  emblemAlt,
  visual,
  stateRows,
  infoLines,
  actions,
  direct,
  kingEmblemSrc,
  kingSpeaking = false,
  onReturnKing,
  onClose,
  closeLabel = "Return",
}: {
  name: string;
  job: string;
  detail: string;
  /** The drawn symbol id (IgboSymbols) — preferred over any image. */
  symbolId?: string | null;
  /** An image ONLY where the image IS the symbol (the King's emblem). */
  emblemSrc?: string | null;
  emblemAlt?: string | undefined;
  /** A living visual that replaces the symbol (Agamoss's serpent). */
  visual?: ReactNode;
  stateRows?: ReactNode;
  /** Abilities and record lines that stand as information only. */
  infoLines?: string[];
  /** Abilities wired to real system functions — buttons. */
  actions?: DeityFocusAction[];
  /** The Direct road (the bar turned to them) — a real function, or null. */
  direct?: { label: string; sub: string; onClick: () => void } | null;
  /** The King's emblem for the way back, when the caller carries it. */
  kingEmblemSrc?: string | null;
  kingSpeaking?: boolean;
  onReturnKing?: (() => void) | undefined;
  onClose: () => void;
  closeLabel?: string;
}) {
  return (
    <div className="deity-focus" role="dialog" aria-label={`${name} — at the center`}>
      <div className="deity-focus__rain" aria-hidden="true">
        <SandboxRain surface="inside" variant="fill" fontSize={10} />
      </div>
      {kingEmblemSrc && onReturnKing && (
        <button
          type="button"
          className="deity-focus__king"
          onClick={onReturnKing}
          aria-label="Return to the King — his seat"
        >
          <img
            className={`king-emblem-animated${kingSpeaking ? " is-speaking" : ""}`}
            src={kingEmblemSrc}
            alt=""
            draggable={false}
          />
          <span className="deity-focus__king-name">KING ZERO</span>
          <span className="deity-focus__king-line">The King stands with you</span>
          <span className="deity-focus__king-return">Return to the King</span>
        </button>
      )}
      <div className="deity-focus__main">
        <div className="deity-focus__symbol">
          {visual ??
            (symbolId && hasIgboSymbol(symbolId) ? (
              <IgboSymbol id={symbolId} className="deity-focus__symbol-img" />
            ) : emblemSrc ? (
              <img
                className={`deity-focus__symbol-img${emblemAlt ? " king-emblem-animated" : ""}`}
                src={emblemSrc}
                alt={emblemAlt ?? ""}
                draggable={false}
              />
            ) : (
              <span className="deity-focus__presence" aria-hidden="true">
                ·
              </span>
            ))}
        </div>
        <h3 className="deity-focus__name">{name}</h3>
        <p className="deity-focus__job">{job}</p>
        <p className="deity-focus__detail">{detail}</p>
        {stateRows}
        {actions && actions.length > 0 && (
          <>
            <h4 className="deity-focus__subheading">Working controls — real functions</h4>
            <div className="deity-focus__actions">
              {actions.map((action) => (
                <button
                  key={action.label}
                  type="button"
                  className="deity-focus__action"
                  onClick={action.onClick}
                >
                  <span>{action.label}</span>
                  {action.sub && <span className="deity-focus__action-sub">{action.sub}</span>}
                </button>
              ))}
            </div>
          </>
        )}
        {infoLines && infoLines.length > 0 && (
          <>
            <h4 className="deity-focus__subheading">What stands in the record</h4>
            <ul className="deity-focus__info">
              {infoLines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </>
        )}
        {direct && (
          <button type="button" className="deity-focus__action deity-focus__direct" onClick={direct.onClick}>
            <span>Direct {name}</span>
            <span className="deity-focus__action-sub">{direct.sub}</span>
          </button>
        )}
        <button type="button" className="deity-focus__close" onClick={onClose}>
          {closeLabel}
        </button>
      </div>
    </div>
  );
}
