/**
 * THE BODY REPAIR LIBRARY WINDOW (owner addition, voice
 * call 2026-12-11 ~11:57 CST).
 *
 * His study library on the human body as a whole organism
 * — cell regeneration, nanobots and nanomedicine, DNA
 * reconstruction and rejuvenation research — standing
 * owner-only with his office and records surfaces (the DNA
 * Dossier, the Reflection, Life Chess), opened from the
 * same roads they are: the Records & safety menu, the
 * command rail, his word, and the deck's own panel.
 *
 * THE TRUTH LAW IS THE WINDOW'S SHAPE: the library proper
 * holds only what stands at proof-of-concept, every entry
 * with its source named on its face and its analytics —
 * the summary and, where the record carries them, chart
 * points drawn as bars. Below it, separated and dressed
 * differently, stands the SCIENCE LAB area: THEORY —
 * research that has not reached proof, labeled THEORY /
 * SIMULATION on its face, never mixed with the proven
 * shelves and never presented as fact. The read itself
 * keeps the two apart (bodyRepairLibrary.server.ts); this
 * window only shows what the read handed it, in the two
 * places.
 *
 * HONEST STATES, per the real-data law: a store that did
 * not answer says so; an empty shelf says the library is
 * being built. Nothing is invented at render time.
 */
import { FloatingWindow } from "./windows/FloatingWindow";
import type {
  BodyRepairEntry,
  BodyRepairLibraryState,
} from "./bodyRepairLibrary.server";

/** His named areas stand first, in his order; any other
 *  area the library grows follows in its own name. */
const AREA_ORDER: Array<{ test: RegExp; rank: number }> = [
  { test: /whole|organism|body/i, rank: 0 },
  { test: /cell|regener/i, rank: 1 },
  { test: /nano/i, rank: 2 },
  { test: /dna|gene|rejuven/i, rank: 3 },
];

function areaRank(area: string): number {
  for (const { test, rank } of AREA_ORDER) if (test.test(area)) return rank;
  return 10;
}

function byArea(entries: BodyRepairEntry[]): Array<{ area: string; entries: BodyRepairEntry[] }> {
  const groups = new Map<string, BodyRepairEntry[]>();
  for (const entry of entries) {
    const list = groups.get(entry.area) ?? [];
    list.push(entry);
    groups.set(entry.area, list);
  }
  return [...groups.entries()]
    .map(([area, list]) => ({ area, entries: list }))
    .sort((a, b) => areaRank(a.area) - areaRank(b.area) || a.area.localeCompare(b.area));
}

function EntryChart({ entry }: { entry: BodyRepairEntry }) {
  if (!entry.points || entry.points.length === 0) return null;
  const max = Math.max(...entry.points.map((p) => Math.abs(p.value)), 0);
  return (
    <div
      className="window-body-repair__chart"
      role="img"
      aria-label={`Chart for ${entry.title}: ${entry.points.map((p) => `${p.label} ${p.value}`).join(", ")}`}
    >
      {entry.points.map((point) => (
        <span key={point.label} className="window-body-repair__bar-wrap">
          <span
            className="window-body-repair__bar"
            style={{ height: `${max > 0 ? Math.max(4, Math.round((Math.abs(point.value) / max) * 100)) : 4}%` }}
          />
          <span className="window-body-repair__bar-label">{point.label}</span>
          <span className="window-body-repair__bar-value">{point.value}</span>
        </span>
      ))}
    </div>
  );
}

function Entry({ entry, theory }: { entry: BodyRepairEntry; theory?: boolean }) {
  return (
    <article className={`window-body-repair__entry${theory ? " window-body-repair__entry--theory" : ""}`}>
      <h5>{entry.title}</h5>
      <p>{entry.summary}</p>
      <EntryChart entry={entry} />
      <p className="window-body-repair__source">
        Source:{" "}
        {entry.sourceUrl ? (
          <a href={entry.sourceUrl} target="_blank" rel="noreferrer">
            {entry.source}
          </a>
        ) : (
          entry.source
        )}
      </p>
    </article>
  );
}

export function BodyRepairLibraryWindow({
  state,
  onClose,
}: {
  /** The library as read from the core store; null while
   *  the read is still standing. */
  state: BodyRepairLibraryState | null;
  onClose: () => void;
}) {
  return (
    <FloatingWindow
      id="body-repair-library"
      title="Body Repair Library"
      onClose={onClose}
      initialWidth={620}
      initialHeight={600}
    >
      <div className="window-body-repair">
        <p className="window-body-repair__intro">
          His study library on the human body as a whole organism — cell regeneration,
          nanobots and nanomedicine, DNA reconstruction and rejuvenation research. Published
          research, sources named on every entry. What stands at proof-of-concept stands on
          the shelves; what has not reached proof stands below, in the science lab, labeled
          THEORY — never mixed, never presented as fact.
        </p>

        {state === null ? (
          <p className="window-body-repair__note">The library is being read…</p>
        ) : !state.read ? (
          <p className="window-body-repair__note">
            The library store did not answer from this copy — nothing is shown here rather
            than a guess.
          </p>
        ) : (
          <>
            {state.proven.length === 0 ? (
              <p className="window-body-repair__note">
                No proven entries stand yet — the library is being built. When an entry
                reaches proof-of-concept with its source named, it stands here.
              </p>
            ) : (
              byArea(state.proven).map((group) => (
                <section key={group.area} className="window-body-repair__area">
                  <h4>{group.area}</h4>
                  {group.entries.map((entry) => (
                    <Entry key={`${entry.area}-${entry.title}`} entry={entry} />
                  ))}
                </section>
              ))
            )}

            <section
              className="window-body-repair__theory"
              aria-label="Theory — the science lab area. Not proven; not presented as fact."
            >
              <h4 className="window-body-repair__theory-head">
                THEORY · SCIENCE LAB — NOT PROVEN
              </h4>
              <p className="window-body-repair__note">
                Research that has not reached proof-of-concept. It stands here for study,
                labeled THEORY / SIMULATION — it is not fact, and it never stands on the
                shelves above.
              </p>
              {state.theory.length === 0 ? (
                <p className="window-body-repair__note">No theory entries stand yet.</p>
              ) : (
                byArea(state.theory).map((group) => (
                  <section key={group.area} className="window-body-repair__area">
                    <h4>{group.area}</h4>
                    {group.entries.map((entry) => (
                      <Entry key={`${entry.area}-${entry.title}`} entry={entry} theory />
                    ))}
                  </section>
                ))
              )}
            </section>
          </>
        )}
      </div>
    </FloatingWindow>
  );
}
