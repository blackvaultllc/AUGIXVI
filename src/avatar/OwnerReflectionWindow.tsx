/**
 * THE REFLECTION WINDOW (owner order 2026-12-09, live voice
 * call). Ma'at's holding of the owner, seated in his office
 * beside the DNA Dossier in the same owner-only pattern: it
 * opens from the operator stage's Records & safety menu and
 * from "open my reflection" / "the reflection". One section
 * per part of the profile — his names, the man by his own
 * account, the order and the law, his prayer and his charge,
 * his people, his work, how he is to be worked with, and the
 * places where his own record corrects itself.
 *
 * All content is the pure data of ownerReflection.ts — nothing
 * is fetched, nothing is invented at render time. The window
 * reuses the dossier's office styling; it is the same room.
 */
import { useState } from "react";
import { FloatingWindow } from "./windows/FloatingWindow";
import {
  REFLECTION_HELD_BY,
  REFLECTION_OMISSIONS,
  REFLECTION_SECTIONS,
  REFLECTION_SOURCE,
  type ReflectionSection,
} from "./ownerReflection";

function SectionView({ section }: { section: ReflectionSection }) {
  return (
    <div className="window-dossier__component">
      <h3>{section.title}</h3>
      <p className="window-dossier__line">{section.line}</p>
      {section.blocks.map((block, i) => (
        <section key={i} className="window-dossier__part">
          <h4>{block.heading}</h4>
          {block.body.map((paragraph, j) => (
            <p key={j}>{paragraph}</p>
          ))}
        </section>
      ))}
    </div>
  );
}

export function OwnerReflectionPanel() {
  const first = REFLECTION_SECTIONS[0] as ReflectionSection;
  const [activeId, setActiveId] = useState<string>(first.id);
  const section = REFLECTION_SECTIONS.find((s) => s.id === activeId) ?? first;
  return (
    <div className="window-dossier">
      <p className="window-dossier__source">{REFLECTION_SOURCE}</p>
      <p className="window-dossier__line">{REFLECTION_HELD_BY}</p>
      <nav className="window-dossier__nav" aria-label="Reflection sections">
        {REFLECTION_SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            className={
              activeId === s.id
                ? "window-dossier__nav-item is-active"
                : "window-dossier__nav-item"
            }
            onClick={() => setActiveId(s.id)}
          >
            {s.title}
          </button>
        ))}
      </nav>
      <SectionView section={section} />
      <section className="window-dossier__part">
        <h4>What this page deliberately does not hold</h4>
        <ul className="window-dossier__shelf">
          {REFLECTION_OMISSIONS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function OwnerReflectionWindow({ onClose }: { onClose: () => void }) {
  return (
    <FloatingWindow
      id="owner-reflection"
      title="The Reflection — Ma'at's Holding of the Owner"
      onClose={onClose}
      initialWidth={680}
      initialHeight={600}
    >
      <OwnerReflectionPanel />
    </FloatingWindow>
  );
}
