/**
 * THE STUDY AREA WINDOW — the owner's library inside his
 * office (order 2026-12-14: "my master area, my little
 * library area"). One subject at a time on the left rail;
 * the subject's record on the right — every entry labeled
 * with its standing exactly as the ground holds it:
 * PROVEN, THEORY — NOT PROVEN, HELD ON OUR RECORD,
 * TRADITIONAL KNOWLEDGE, and the visitor guide's REPORTED
 * and NOT SETTLED — and a TEST tab per subject: questions
 * built from the subject's own proven content, answers
 * checked against the record, score shown to him.
 *
 * Chukwu stands by name and symbol only — no face is
 * rendered anywhere in this area, and none exists in the
 * data. Egypt stands only as the labeled cross-reference
 * study record. Owner-only by the room's own gate: this
 * window opens from his office command area like the DNA
 * area beside it.
 */

import { useMemo, useState } from "react";
import { FloatingWindow } from "./windows/FloatingWindow";
import {
  STUDY_SUBJECTS,
  studyCounts,
  type StudyStanding,
  type StudySubject,
} from "./studyArea";
import { ONWU_ALPHABET } from "./studyArea";
import {
  questionsForSubject,
  gradeAnswer,
  scoreTest,
} from "./studyTests";

const STANDING_LABEL: Record<StudyStanding, string> = {
  proven: "PROVEN",
  theory: "THEORY — NOT PROVEN",
  held: "HELD ON OUR RECORD",
  traditional: "TRADITIONAL KNOWLEDGE",
  reported: "REPORTED",
  "not-settled": "NOT SETTLED",
};

function StandingChip({ standing }: { standing: StudyStanding }) {
  return (
    <span
      className={`window-study__chip window-study__chip--${standing}`}
      data-standing={standing}
    >
      {STANDING_LABEL[standing]}
    </span>
  );
}

function ReadView({ subject }: { subject: StudySubject }) {
  return (
    <div className="window-study__read">
      <p className="window-study__intro">{subject.intro}</p>
      <p className="window-study__ground">Ground: {subject.ground}</p>
      {subject.id === "igbo-alphabet" ? (
        <div
          className="window-study__alphabet"
          aria-label="The Ọnwụ alphabet — 36 letters"
        >
          {ONWU_ALPHABET.map((letter) => (
            <span key={letter.letter} className="window-study__letter">
              {letter.letter}
            </span>
          ))}
        </div>
      ) : null}
      <ol className="window-study__entries">
        {subject.entries.map((entry) => (
          <li
            key={entry.heading}
            className={`window-study__entry window-study__entry--${entry.standing}`}
          >
            <div className="window-study__entry-head">
              <h4>{entry.heading}</h4>
              <StandingChip standing={entry.standing} />
            </div>
            <p>{entry.body}</p>
            {entry.lesson ? (
              <p className="window-study__lesson">{entry.lesson}</p>
            ) : null}
            <p className="window-study__source">Source: {entry.source}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function TestView({ subject }: { subject: StudySubject }) {
  const questions = useMemo(
    () => questionsForSubject(subject.id),
    [subject.id],
  );
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const score = checked ? scoreTest(subject.id, answers) : null;

  if (questions.length === 0) {
    return (
      <p className="window-study__note">
        No test stands for this subject yet.
      </p>
    );
  }

  return (
    <div className="window-study__test">
      <p className="window-study__note">
        Every question is built from this subject&apos;s own record. A
        question on theory names theory in its text — theory is never
        tested as fact. Choose, then check against the record.
      </p>
      <ol className="window-study__questions">
        {questions.map((question, qi) => {
          const chosen = answers[qi];
          const right = checked && chosen !== undefined
            ? gradeAnswer(question, chosen)
            : null;
          return (
            <li key={qi} className="window-study__question">
              <p className="window-study__q-text">
                {question.question}
                {question.theory ? (
                  <span className="window-study__theory-tag">
                    {" "}
                    [THEORY]
                  </span>
                ) : null}
              </p>
              <div className="window-study__options">
                {question.options.map((option, oi) => (
                  <button
                    key={oi}
                    type="button"
                    className={
                      "window-study__option" +
                      (chosen === oi ? " is-chosen" : "") +
                      (checked && oi === question.answer
                        ? " is-record"
                        : "") +
                      (checked && chosen === oi && oi !== question.answer
                        ? " is-missed"
                        : "")
                    }
                    aria-pressed={chosen === oi}
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [qi]: oi }))
                    }
                  >
                    {option}
                  </button>
                ))}
              </div>
              {checked ? (
                <p
                  className={
                    "window-study__verdict " +
                    (right ? "is-right" : "is-missed")
                  }
                >
                  {right
                    ? "Right — the record stands with you. "
                    : chosen === undefined
                      ? "Not answered. "
                      : "Not the record's answer. "}
                  {question.record}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
      {!checked ? (
        <button
          type="button"
          className="window-study__check"
          onClick={() => setChecked(true)}
        >
          Check against the record
        </button>
      ) : (
        <div className="window-study__score" role="status">
          <strong>
            Score: {score?.correct} of {score?.total} — {score?.pct}%
          </strong>
          <button
            type="button"
            className="window-study__check"
            onClick={() => {
              setAnswers({});
              setChecked(false);
            }}
          >
            Take it again
          </button>
        </div>
      )}
    </div>
  );
}

export function StudyAreaPanel() {
  const [subjectId, setSubjectId] = useState(STUDY_SUBJECTS[0]!.id);
  const [tab, setTab] = useState<"read" | "test">("read");
  const subject =
    STUDY_SUBJECTS.find((s) => s.id === subjectId) ?? STUDY_SUBJECTS[0]!;
  const counts = studyCounts();

  return (
    <div className="window-study">
      <div className="window-study__head">
        <p className="window-study__lede">
          His library — everything his people believed in, the practice,
          and what they stood against, as original core fact. Proven
          stands as fact; theory is named theory and never dressed as
          fact; held stands on our record and says so. Traditional
          knowledge stands as the tradition's own record, beside the
          scholarship and never merged with it; reported stands as
          reporting, not adjudication; not settled says the record does
          not decide. Chukwu stands by
          name and symbol only — no face anywhere in this area.
        </p>
        <p className="window-study__counts">
          {counts.subjects} subjects · {counts.proven} proven ·{" "}
          {counts.theory} theory · {counts.held} held on our record ·{" "}
          {counts.traditional} traditional knowledge · {counts.reported}{" "}
          reported · {counts.notSettled} not settled
        </p>
      </div>
      <div className="window-study__body">
        <nav
          className="window-study__nav"
          aria-label="Study subjects"
        >
          {STUDY_SUBJECTS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={
                "window-study__navitem" +
                (s.id === subject.id ? " is-active" : "")
              }
              aria-pressed={s.id === subject.id}
              onClick={() => {
                setSubjectId(s.id);
                setTab("read");
              }}
            >
              <span className="window-study__navtitle">{s.title}</span>
              <span className="window-study__navcount">
                {s.entries.length} entries
              </span>
            </button>
          ))}
        </nav>
        <section className="window-study__main">
          <div className="window-study__tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "read"}
              className={
                "window-study__tab" + (tab === "read" ? " is-active" : "")
              }
              onClick={() => setTab("read")}
            >
              The Record
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "test"}
              className={
                "window-study__tab" + (tab === "test" ? " is-active" : "")
              }
              onClick={() => setTab("test")}
            >
              Test — Questions &amp; Answers
            </button>
          </div>
          <h3 className="window-study__subject">{subject.title}</h3>
          {tab === "read" ? (
            <ReadView subject={subject} />
          ) : (
            <TestView key={subject.id} subject={subject} />
          )}
        </section>
      </div>
    </div>
  );
}

export function StudyAreaWindow({ onClose }: { onClose: () => void }) {
  return (
    <FloatingWindow
      id="study-area"
      title="The Study Area — His Library"
      onClose={onClose}
      initialWidth={980}
      initialHeight={640}
    >
      <StudyAreaPanel />
    </FloatingWindow>
  );
}
