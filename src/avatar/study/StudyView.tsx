/**
 * THE STUDY — his private learning area, standing INSIDE
 * Captain Zero's Office (owner order 2026-11-28 ~14:51 CST).
 * It lives in the Office's layer and obeys the Office's
 * law: nothing in here calls a god in, pops anything up,
 * or makes a sound in the record — it is a quiet room with
 * books and a quick test. The Captain opens it from the
 * Office, reads, tests himself, and goes back.
 *
 * The library is data (studyLibrary.ts); the quick test
 * runs off its own small bank (studyQuiz.ts — the note
 * there says why it does not ride the Daily Training bank)
 * and the score shown is the score earned in that run.
 */
import { useMemo, useState } from "react";
import { STUDY_SUBJECTS, type StudySubject } from "./studyLibrary";
import {
  loadStudyScores,
  questionsForSubject,
  saveStudyScore,
  scoreRun,
  type StudyScore,
} from "./studyQuiz";

type StudyMode =
  | { kind: "shelf" }
  | { kind: "subject"; subject: StudySubject }
  | { kind: "quiz"; subject: StudySubject; index: number; picks: number[] }
  | { kind: "result"; subject: StudySubject; correct: number; total: number };

export function StudyView({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = useState<StudyMode>({ kind: "shelf" });
  const [scores, setScores] = useState<Record<string, StudyScore>>(() => loadStudyScores());

  const quizQuestions = useMemo(
    () => (mode.kind === "quiz" || mode.kind === "result" ? questionsForSubject(mode.subject.id) : []),
    [mode],
  );
  const currentQuestion = mode.kind === "quiz" ? quizQuestions[mode.index] : undefined;

  return (
    <div className="office-study" aria-label="The Study — your private learning area">
      <p className="office-study__plate">The Study</p>
      <p className="office-study__law">
        Your private study, Zero. Read what you need, test yourself when you
        are ready. Nothing in here calls out — the room stays quiet.
      </p>
      <p className="office-study__pointer">
        For the Linux and Windows command cheat sheets, open the Special
        Commands area — it stands in Workshop &amp; study, next to Binary.
      </p>

      {mode.kind === "shelf" && (
        <>
          <div className="office-study__shelf" role="list" aria-label="Study subjects">
            {STUDY_SUBJECTS.map((subject) => {
              const last = scores[subject.id];
              const count = questionsForSubject(subject.id).length;
              return (
                <button
                  key={subject.id}
                  type="button"
                  role="listitem"
                  className="office-study__subject"
                  onClick={() => setMode({ kind: "subject", subject })}
                >
                  <span className="office-study__subject-title">{subject.title}</span>
                  <span className="office-study__subject-meta">
                    {subject.sections.length} sections
                    {count > 0 ? ` · quick test of ${count}` : ""}
                    {last ? ` · last score ${last.correct} of ${last.total}` : ""}
                  </span>
                </button>
              );
            })}
          </div>
          <button type="button" className="captains-office__btn" onClick={onClose}>
            Back to the Office
          </button>
        </>
      )}

      {mode.kind === "subject" && (
        <div className="office-study__doc">
          <p className="office-study__doc-title">{mode.subject.title}</p>
          <p className="office-study__doc-intro">{mode.subject.intro}</p>
          {mode.subject.sections.map((section) => (
            <div key={section.heading} className="office-study__section">
              <p className="office-study__heading">{section.heading}</p>
              {section.paragraphs.map((paragraph, i) => (
                <p key={i} className="office-study__para">
                  {paragraph}
                </p>
              ))}
              {section.examples?.map((example) => (
                <div key={example.title} className="office-study__example">
                  <p className="office-study__example-title">{example.title}</p>
                  <pre className="office-study__code">{example.code}</pre>
                  {example.note && <p className="office-study__note">{example.note}</p>}
                </div>
              ))}
            </div>
          ))}
          <div className="office-study__row">
            <button
              type="button"
              className="captains-office__btn"
              onClick={() => setMode({ kind: "shelf" })}
            >
              Back to the shelf
            </button>
            {questionsForSubject(mode.subject.id).length > 0 && (
              <button
                type="button"
                className="captains-office__btn captains-office__btn--gold"
                onClick={() =>
                  setMode({ kind: "quiz", subject: mode.subject, index: 0, picks: [] })
                }
              >
                Take the quick test — {mode.subject.title}
              </button>
            )}
          </div>
        </div>
      )}

      {mode.kind === "quiz" && currentQuestion && (
        <div className="office-study__quiz" aria-label={`Quick test — ${mode.subject.title}`}>
          <p className="office-study__quiz-progress">
            Question {mode.index + 1} of {quizQuestions.length} — {mode.subject.title}
          </p>
          <p className="office-study__quiz-question">{currentQuestion.question}</p>
          <div className="office-study__choices">
            {currentQuestion.choices.map((choice, choiceIndex) => (
              <button
                key={choiceIndex}
                type="button"
                className="office-study__choice"
                onClick={() => {
                  const picks = [...mode.picks, choiceIndex];
                  if (mode.index + 1 >= quizQuestions.length) {
                    const correct = scoreRun(quizQuestions, picks);
                    setScores(
                      saveStudyScore(mode.subject.id, {
                        correct,
                        total: quizQuestions.length,
                        at: Date.now(),
                      }),
                    );
                    setMode({
                      kind: "result",
                      subject: mode.subject,
                      correct,
                      total: quizQuestions.length,
                    });
                  } else {
                    setMode({ ...mode, index: mode.index + 1, picks });
                  }
                }}
              >
                {choice}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="captains-office__btn"
            onClick={() => setMode({ kind: "subject", subject: mode.subject })}
          >
            Stop the test — back to the lesson
          </button>
        </div>
      )}

      {mode.kind === "result" && (
        <div className="office-study__result" role="status">
          <p className="office-study__score">
            You scored {mode.correct} of {mode.total} — {mode.subject.title}
          </p>
          <p className="office-study__note">
            That is the score this run earned, counted from your answers. It
            stands as your last score for this subject on this device.
          </p>
          <div className="office-study__row">
            <button
              type="button"
              className="captains-office__btn"
              onClick={() => setMode({ kind: "subject", subject: mode.subject })}
            >
              Back to the lesson
            </button>
            <button
              type="button"
              className="captains-office__btn captains-office__btn--gold"
              onClick={() => setMode({ kind: "shelf" })}
            >
              Back to the shelf
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
