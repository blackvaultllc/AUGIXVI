/**
 * THE STUDY SHELF — the study area's record drawn as a
 * shelf of blocks (owner order 2026-12-14 14:36 CST: more
 * visualizations). Every subject of the study area stands
 * as one block: its entries divided by their standing —
 * proven, theory, held, traditional knowledge, reported,
 * not settled — as segments of one bar, sized by the counts
 * themselves (deckVisuals.ts shapes them from STUDY_SUBJECTS;
 * the totals line is studyCounts()'s own, the same numbers
 * the Study Area window states). A subject touched, its
 * ground and its counts stand under the shelf. Nothing here
 * is a second record: the shelf is the study area's data,
 * drawn.
 */
import { useState } from "react";
import { STUDY_SUBJECTS, studyCounts } from "./studyArea";
import { STANDING_WORDS, shapeStudyShelf, shelfCountsLine } from "./deckVisuals";

export function DeckStudyShelf() {
  const counts = studyCounts();
  const shelf = shapeStudyShelf(STUDY_SUBJECTS);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const picked = shelf.find((subject) => subject.id === pickedId) ?? null;
  return (
    <div className="office-deck__shelf">
      <p className="office-deck__note">
        {counts.subjects} subjects · {counts.proven} proven · {counts.theory} theory ·{" "}
        {counts.held} held on our record · {counts.traditional} traditional knowledge ·{" "}
        {counts.reported} reported · {counts.notSettled} not settled
      </p>
      <div className="office-deck__shelf-blocks">
        {shelf.map((subject) => (
          <button
            key={subject.id}
            type="button"
            className={`office-deck__shelf-block${pickedId === subject.id ? " is-picked" : ""}`}
            aria-pressed={pickedId === subject.id}
            onClick={() => setPickedId(pickedId === subject.id ? null : subject.id)}
          >
            <span className="office-deck__shelf-title">{subject.title}</span>
            <span className="office-deck__shelf-bar" aria-hidden="true">
              {subject.segments.map((segment) => (
                <span
                  key={segment.standing}
                  className={`office-deck__shelf-seg office-deck__shelf-seg--${segment.standing}`}
                  style={{ width: `${Math.round(segment.share * 100)}%` }}
                />
              ))}
            </span>
            <span className="office-deck__shelf-count">{subject.total}</span>
          </button>
        ))}
      </div>
      {picked && (
        <div className="office-deck__shelf-detail">
          <p className="office-deck__note">
            {picked.title} — {shelfCountsLine(picked)}.
          </p>
          <p className="office-deck__note">{picked.ground}</p>
        </div>
      )}
      <p className="office-deck__note">
        The bars are the labels themselves, counted:{" "}
        {Object.values(STANDING_WORDS).join(" · ")} — the study area&rsquo;s own standings,
        never folded into one another.
      </p>
    </div>
  );
}
