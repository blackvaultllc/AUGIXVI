/**
 * THE OWNER BREACH CHALLENGE — the spoken challenge, on screen.
 *
 * Raised only when the weighing of the owner's own sign-in
 * snapshot came back RED (ownerChallenge.ts carries the law),
 * or when a standing challenge meets him at a later sign-in.
 * Ma'at SPEAKS the challenge — the question below is her voice
 * first; the words stand on the panel because she has spoken
 * them, and the answer field is his road back. The judging
 * happens server-side against the sealed keys; this panel
 * never holds an answer, only the question and the field.
 *
 * The panel blocks nothing else in the house and locks
 * nothing: the session stands FLAGGED in the security record
 * until the keys are spoken, and that flag — not a lock — is
 * the challenge's whole force, by his design.
 */
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { answerOwnerChallengeFn } from "./ownerChallenge.server";
import {
  OWNER_CHALLENGE_ALARM_LINE,
  OWNER_CHALLENGE_STILL_FLAGGED_LINE,
  OWNER_CHALLENGE_STOOD_DOWN_LINE,
  OWNER_CHALLENGE_WEAVE,
} from "./ownerChallenge";
import { configureSpeechUtterance, warmSpeechVoices } from "./speechVoice";

/** Speak one line in Ma'at's voice — the house's synthesis road,
 *  configured as hers (speechVoice.ts). A surface with no voice
 *  keeps the words on the panel; the record is unaffected. */
function speakMaat(text: string): void {
  try {
    const synth = globalThis.speechSynthesis;
    if (!synth) return;
    warmSpeechVoices();
    const utterance = new SpeechSynthesisUtterance(text);
    configureSpeechUtterance(utterance, { gender: "female" });
    synth.speak(utterance);
  } catch {
    /* no voice on this surface — the question still stands on the panel */
  }
}

export function OwnerBreachChallenge({
  accessToken,
  challengeId,
  question,
  resurfaced,
  onStoodDown,
}: {
  accessToken: string;
  challengeId: string;
  question: string;
  /** True when this challenge was raised at an earlier sign-in
   *  and stands unanswered — her alarm line opens it. */
  resurfaced: boolean;
  /** The keys were spoken: the session stands down. */
  onStoodDown: () => void;
}) {
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [stoodDown, setStoodDown] = useState(false);
  const spokenForRef = useRef<string | null>(null);

  // THE ASKING, WOVEN (owner order 2026-12-11 ~09:54 CST):
  // her voice speaks the weave — a walk back into his years,
  // then one thing at a time — while the panel keeps the
  // canonical question as the record of what is asked. The
  // `question` prop still stands on the panel verbatim; only
  // the spoken shape changed. The mechanics are untouched.
  const speakChallenge = useCallback(() => {
    if (resurfaced) speakMaat(OWNER_CHALLENGE_ALARM_LINE);
    for (const beat of OWNER_CHALLENGE_WEAVE) speakMaat(beat);
  }, [resurfaced]);

  // Her voice opens the challenge. A browser that has not yet
  // heard his touch may hold the line — the "Hear her question"
  // button below speaks it again inside his own gesture, the
  // road that always carries.
  useEffect(() => {
    if (spokenForRef.current === challengeId) return;
    spokenForRef.current = challengeId;
    speakChallenge();
  }, [challengeId, speakChallenge]);

  async function submitAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !answer.trim()) return;
    setBusy(true);
    setNote("");
    try {
      const result = await answerOwnerChallengeFn({
        data: { accessToken, challengeId, answer: answer.trim() },
      });
      if (!result.authorized) {
        setNote("The operator session is gone — sign in again.");
        return;
      }
      if (!result.available || !result.found) {
        setNote("The challenge record could not be reached on the core. The alarm stands.");
        return;
      }
      if (result.correct) {
        setStoodDown(true);
        setNote("It is you. The alarm stands down, and the record says so.");
        speakMaat(OWNER_CHALLENGE_STOOD_DOWN_LINE);
        window.setTimeout(onStoodDown, 1200);
        return;
      }
      setAnswer("");
      setNote("That is not the answer she holds. The alarm stands, and this session stays flagged.");
      speakMaat(OWNER_CHALLENGE_STILL_FLAGGED_LINE);
    } catch {
      setNote("The answer could not be carried to the core. The alarm stands.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="owner-challenge" aria-label="Ma'at's challenge" data-testid="owner-challenge">
      <p className="owner-challenge__title">Ma&rsquo;at asks</p>
      <p className="owner-challenge__question">{question}</p>
      <button type="button" className="owner-challenge__hear" onClick={speakChallenge}>
        Hear her question
      </button>
      {!stoodDown && (
        <form className="owner-challenge__form" onSubmit={(event) => void submitAnswer(event)}>
          <label>
            Your answer
            <input
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
            />
          </label>
          <button type="submit" disabled={busy || !answer.trim()}>
            {busy ? "Weighing…" : "Answer"}
          </button>
        </form>
      )}
      {note && (
        <p className="owner-challenge__note" role="status">
          {note}
        </p>
      )}
    </section>
  );
}
