/**
 * THE DNA DOSSIER WINDOW (owner order 2026-12-08, live voice call).
 *
 * His private office study of his own blood, owner-side only — it
 * opens from the operator stage's Records & safety menu and from
 * "open my dna" / "open the dossier". Three rooms in one window:
 *
 *   THE DOSSIER — one section per component of his MyHeritage
 *     result (kit MH-3266Y6): the place exactly, what predominates
 *     there, and what the people held sacred — indigenous faith
 *     and ritual practice, Islam, Christianity, and when each
 *     arrived. Every block carries its grade on its face.
 *   THE EGYPTIAN SEAT — the substance of his Egyptian Studies
 *     Library carried into the office: the eight studies and the
 *     source shelf of primary texts.
 *   THE TRANSLATOR — a working hieroglyph study translator: the
 *     24 single-sound signs of Gardiner's list, the common signs,
 *     an English speller, and a glyph reader. Its coverage is
 *     stated on its face (hieroglyphs.ts) — a study translator,
 *     not a full Egyptological engine.
 *
 * All content is the pure data of dnaDossier.ts + hieroglyphs.ts —
 * nothing is fetched, nothing is invented at render time.
 */
import { useMemo, useState } from "react";
import { FloatingWindow } from "./windows/FloatingWindow";
import {
  DNA_COMPONENTS,
  DNA_RECORD_SOURCE,
  EGYPTIAN_SOURCE_SHELF,
  EGYPTIAN_STUDIES,
  GRADE_LABEL,
  type DnaComponent,
  type DossierBlock,
  type DossierPart,
} from "./dnaDossier";
import {
  COMMON_SIGNS,
  TRANSLATOR_COVERAGE,
  UNILITERALS,
  readGlyphs,
  spellInGlyphs,
} from "./hieroglyphs";

type View =
  | { kind: "component"; id: string }
  | { kind: "egypt" }
  | { kind: "translator" };

function Block({ block }: { block: DossierBlock }) {
  return (
    <article className="window-dossier__block">
      <p className="window-dossier__grade" data-grade={block.grade}>
        {GRADE_LABEL[block.grade]}
      </p>
      <h5>{block.heading}</h5>
      {block.body.map((paragraph, i) => (
        <p key={i}>{paragraph}</p>
      ))}
    </article>
  );
}

function Part({ part }: { part: DossierPart }) {
  return (
    <section className="window-dossier__part">
      <h4>{part.heading}</h4>
      {part.blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </section>
  );
}

function ComponentView({ component }: { component: DnaComponent }) {
  return (
    <div className="window-dossier__component">
      <h3>
        {component.title} — {component.share}%
      </h3>
      <p className="window-dossier__line">{component.line}</p>
      {component.parts.map((part, i) => (
        <Part key={i} part={part} />
      ))}
      {component.subgroups?.map((part, i) => (
        <Part key={`sub-${i}`} part={part} />
      ))}
    </div>
  );
}

function EgyptView() {
  return (
    <div className="window-dossier__component">
      <h3>The Egyptian Seat — the Studies Library, in the office</h3>
      <p className="window-dossier__line">
        The core scholar-verified studies across every field Egypt left — geometry, engineering,
        medicine, law, the calendar, and writing — carried in from the Egyptian Studies Library.
        Documented fact first, consensus named, debate admitted.
      </p>
      {EGYPTIAN_STUDIES.map((study) => (
        <section key={study.title} className="window-dossier__part">
          <h4>{study.title}</h4>
          {study.blocks.map((block, i) => (
            <Block key={i} block={block} />
          ))}
        </section>
      ))}
      <section className="window-dossier__part">
        <h4>The Source Shelf — the primary texts</h4>
        <p className="window-dossier__line">Every fact above traces to one of these.</p>
        <ul className="window-dossier__shelf">
          {EGYPTIAN_SOURCE_SHELF.map((item) => (
            <li key={item.text}>
              <strong>{item.text}</strong> · {item.date} — {item.proves}. Held at: {item.heldAt}.
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function TranslatorView() {
  const [word, setWord] = useState("");
  const [glyphInput, setGlyphInput] = useState("");
  const spelled = useMemo(() => spellInGlyphs(word), [word]);
  const reading = useMemo(() => readGlyphs(glyphInput), [glyphInput]);
  return (
    <div className="window-dossier__component">
      <h3>The Hieroglyph Translator</h3>
      <p className="window-dossier__line">{TRANSLATOR_COVERAGE}</p>

      <section className="window-dossier__part">
        <h4>Spell it — English into glyphs</h4>
        <label className="window-dossier__field">
          <span>A name or word</span>
          <input
            type="text"
            value={word}
            onChange={(e) => setWord(e.target.value)}
            placeholder="e.g. Domenick"
            aria-label="Word to spell in hieroglyphs"
          />
        </label>
        {spelled.glyphs && (
          <p className="window-dossier__glyphs" data-testid="spelled-glyphs">
            {spelled.glyphs}
          </p>
        )}
        {spelled.notes.map((note) => (
          <p key={note} className="window-dossier__note">
            {note}.
          </p>
        ))}
      </section>

      <section className="window-dossier__part">
        <h4>Read it — glyphs into sound</h4>
        <label className="window-dossier__field">
          <span>Hieroglyphs</span>
          <input
            type="text"
            value={glyphInput}
            onChange={(e) => setGlyphInput(e.target.value)}
            placeholder="e.g. 𓂋𓇳"
            aria-label="Hieroglyphs to read"
          />
        </label>
        {glyphInput.trim() && (
          <p className="window-dossier__note" data-testid="glyph-reading">
            Reading: {reading.reading}
            {reading.complete ? "" : " — some signs are not on this page and are marked ·"}
          </p>
        )}
      </section>

      <section className="window-dossier__part">
        <h4>The alphabet — the 24 single-sound signs</h4>
        <div className="window-dossier__grid">
          {UNILITERALS.map((u) => (
            <div key={u.gardiner} className="window-dossier__sign">
              <span className="window-dossier__sign-glyph">{u.glyph}</span>
              <strong>{u.sound}</strong>
              <span>
                {u.sign} · {u.gardiner}
              </span>
              <span className="window-dossier__note">{u.pronounced}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="window-dossier__part">
        <h4>Common signs and words</h4>
        <div className="window-dossier__grid">
          {COMMON_SIGNS.map((s) => (
            <div key={s.gardiner + s.reading} className="window-dossier__sign">
              <span className="window-dossier__sign-glyph">{s.glyph}</span>
              <strong>{s.reading}</strong>
              <span>{s.meaning}</span>
              <span className="window-dossier__note">{s.gardiner}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function DnaDossierPanel() {
  const first = DNA_COMPONENTS[0] as DnaComponent;
  const [view, setView] = useState<View>({ kind: "component", id: first.id });
  const component =
    view.kind === "component" ? (DNA_COMPONENTS.find((c) => c.id === view.id) ?? first) : null;
  return (
    <div className="window-dossier">
      <p className="window-dossier__source">{DNA_RECORD_SOURCE}</p>
      <nav className="window-dossier__nav" aria-label="Dossier sections">
        {DNA_COMPONENTS.map((c) => (
          <button
            key={c.id}
            type="button"
            className={
              view.kind === "component" && view.id === c.id
                ? "window-dossier__nav-item is-active"
                : "window-dossier__nav-item"
            }
            onClick={() => setView({ kind: "component", id: c.id })}
          >
            {c.title} · {c.share}%
          </button>
        ))}
        <button
          type="button"
          className={
            view.kind === "egypt" ? "window-dossier__nav-item is-active" : "window-dossier__nav-item"
          }
          onClick={() => setView({ kind: "egypt" })}
        >
          Egyptian Seat
        </button>
        <button
          type="button"
          className={
            view.kind === "translator"
              ? "window-dossier__nav-item is-active"
              : "window-dossier__nav-item"
          }
          onClick={() => setView({ kind: "translator" })}
        >
          Hieroglyph Translator
        </button>
      </nav>
      {view.kind === "component" && component && <ComponentView component={component} />}
      {view.kind === "egypt" && <EgyptView />}
      {view.kind === "translator" && <TranslatorView />}
    </div>
  );
}

export function DnaDossierWindow({ onClose }: { onClose: () => void }) {
  return (
    <FloatingWindow
      id="dna-dossier"
      title="The Bloodline — DNA Dossier & Egyptian Seat"
      onClose={onClose}
      initialWidth={680}
      initialHeight={600}
    >
      <DnaDossierPanel />
    </FloatingWindow>
  );
}
