import { useCallback, useEffect, useRef, useState } from "react";
import { Mic, Send, Volume2 } from "lucide-react";
import { MaatPresence } from "../MaatPresence";
import { MAAT_POSTER_FIRST } from "../MaatPresence";
import type { AvatarState } from "../AvatarBridge";
import { currentSpeechVoices, pickSpeechVoice, warmSpeechVoices } from "../speechVoice";
import {
  LEARNER_MAAT_ACTIONS,
  LEARNER_MAAT_BROWSER_PITCH,
  LEARNER_MAAT_BROWSER_RATE,
  LEARNER_MAAT_CLIPS,
  learnerMaatAction,
  learnerMaatClip,
  type LearnerMaatClip,
} from "./learnerMaatVoice";
import {
  learnerDeviceEarSupported,
  startLearnerDeviceEar,
  startLearnerRecording,
  transcribeLearnerClip,
  type LearnerDeviceEarSession,
  type LearnerRecording,
} from "./learnerEar";

/**
 * MA'AT'S SEAT ON KHADIJA'S HOME — alive (owner order, voice call
 * 2026-12-08). The figure at the head of her home is the ORIGINAL
 * Ma'at — the one made first; her father's wave look never crosses
 * to this side. Three things stand here now, by his order:
 *
 *  1. HER DANCES: every playful motion her figure honestly has —
 *     her five prepared clips — in a row of big buttons in her
 *     words. Tap one and she does it in her seat. Her "Making
 *     Something" is her orb-play class motion (she is at her
 *     making, hands busy in the light). Beside them stand HER
 *     OWN ACTIONS (owner order 2026-12-08): Wave, Thumbs Up,
 *     Orb, Music, Dance — generated from her own figure's still
 *     and checked frame by frame; tap one and she performs it,
 *     then returns to resting on her own when it ends. Nothing
 *     from the wave woman's set is seated here.
 *  2. HER YOUNG VOICE: when she speaks on this side she speaks
 *     in a young girl's voice — on the core, Piper
 *     en_US-amy-medium raised ×1.25 (a synthesized voice raised
 *     to sound young, never a recording of a child); where the
 *     core voice cannot answer, the device's own woman's voice
 *     at the young settings in learnerMaatVoice.
 *  3. HER EAR — RECORD AND SEND: the same feature her father
 *     has. One big button: tap, talk, tap to send. Her words
 *     ride her own transcribe doorway to the home speech
 *     service; the answer comes from her side's own books (the
 *     Flower's ask doorway — the only brain inside her wall),
 *     stands in her bubble, and is spoken in her young voice.
 *     On a surface with no home speech service, the device's
 *     own ears carry her words, announced in plain words.
 *
 * Her teacher, her cabinets, and her wall stand exactly as they
 * were — this seat only gained its dances, its voice, and its ear.
 */

type SeatPhase = "resting" | "recording" | "sending" | "thinking" | "speaking";

const GREETING =
  "Hello! I am Ma'at. Tap a picture to watch me, or tap the big Talk button and tell me something!";

let seatAudio: HTMLAudioElement | null = null;
let seatObjectUrl: string | null = null;

function stopSeatSpeech(): void {
  try {
    globalThis.speechSynthesis?.cancel();
  } catch {
    /* no synth here */
  }
  if (seatAudio) {
    seatAudio.pause();
    seatAudio.removeAttribute("src");
    seatAudio = null;
  }
  if (seatObjectUrl) {
    URL.revokeObjectURL(seatObjectUrl);
    seatObjectUrl = null;
  }
}

function speakMaatWordsBrowser(text: string, onState: (speaking: boolean) => void): boolean {
  const synth = globalThis.speechSynthesis;
  if (!synth || typeof globalThis.SpeechSynthesisUtterance !== "function") return false;
  synth.cancel();
  const utterance = new globalThis.SpeechSynthesisUtterance(text);
  const picked = pickSpeechVoice(currentSpeechVoices(), "female");
  if (picked) utterance.voice = picked;
  utterance.pitch = LEARNER_MAAT_BROWSER_PITCH;
  utterance.rate = LEARNER_MAAT_BROWSER_RATE;
  utterance.onstart = () => onState(true);
  utterance.onend = () => onState(false);
  utterance.onerror = () => onState(false);
  synth.speak(utterance);
  return true;
}

async function speakMaatWords(
  text: string,
  onState: (speaking: boolean) => void,
): Promise<boolean> {
  stopSeatSpeech();
  try {
    const response = await fetch("/api/learner/maat-say", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (response.ok) {
      const blob = await response.blob();
      seatObjectUrl = URL.createObjectURL(blob);
      const audio = new Audio(seatObjectUrl);
      seatAudio = audio;
      audio.onplay = () => onState(true);
      audio.onended = () => onState(false);
      audio.onerror = () => onState(false);
      await audio.play();
      return true;
    }
  } catch {
    /* the core voice did not answer — the device voice carries it */
  }
  return speakMaatWordsBrowser(text, onState);
}

export function LearnerMaatSeat() {
  const [picked, setPicked] = useState<LearnerMaatClip | null>(null);
  const [phase, setPhase] = useState<SeatPhase>("resting");
  const [bubble, setBubble] = useState(GREETING);
  const [heard, setHeard] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [deviceEarMode, setDeviceEarMode] = useState(false);
  const recordingRef = useRef<LearnerRecording | null>(null);
  const deviceEarRef = useRef<LearnerDeviceEarSession | null>(null);
  const actionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    warmSpeechVoices();
    void currentSpeechVoices();
    return () => {
      recordingRef.current?.cancel();
      deviceEarRef.current?.cancel();
      if (actionTimerRef.current) clearTimeout(actionTimerRef.current);
      stopSeatSpeech();
    };
  }, []);

  /** An action plays once through, then she rests again. */
  const playAction = useCallback((clip: LearnerMaatClip) => {
    if (actionTimerRef.current) clearTimeout(actionTimerRef.current);
    setPicked(clip);
    if (clip.playMs) {
      actionTimerRef.current = setTimeout(() => {
        actionTimerRef.current = null;
        setPicked((now) => (now?.id === clip.id ? null : now));
      }, clip.playMs);
    }
  }, []);

  const say = useCallback((text: string) => {
    setPhase("speaking");
    void speakMaatWords(text, (speaking) => {
      if (!speaking) setPhase((now) => (now === "speaking" ? "resting" : now));
    }).then((spoke) => {
      if (!spoke) setPhase((now) => (now === "speaking" ? "resting" : now));
    });
  }, []);

  const askHer = useCallback(
    async (words: string) => {
      setPhase("thinking");
      setHeard(words);
      try {
        const response = await fetch("/api/learner/ask", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ question: words }),
        });
        if (!response.ok) throw new Error("ask failed");
        const reply = (await response.json()) as { answer?: unknown };
        const answer =
          typeof reply.answer === "string" && reply.answer.trim()
            ? reply.answer
            : "I could not find that in our books. Ask me something else!";
        setBubble(answer);
        say(answer);
      } catch {
        const answer = "My books are resting right now. Please ask me again in a little while!";
        setBubble(answer);
        say(answer);
      }
    },
    [say],
  );

  async function startTalk() {
    setNote(null);
    if (actionTimerRef.current) {
      clearTimeout(actionTimerRef.current);
      actionTimerRef.current = null;
    }
    setPicked(null);
    if (deviceEarMode) {
      const started = startLearnerDeviceEar({
        onWords: (text) => setHeard(text || null),
        onDone: (result) => {
          deviceEarRef.current = null;
          if (result.ok) void askHer(result.text);
          else {
            setPhase("resting");
            setNote(result.message);
          }
        },
      });
      if (!started.ok) {
        setNote(started.message);
        return;
      }
      deviceEarRef.current = started.session;
      setPhase("recording");
      return;
    }
    const started = await startLearnerRecording();
    if (!started.ok) {
      // No recorder on this device — the device's own ears may
      // still carry her, if it has them.
      if (learnerDeviceEarSupported()) {
        setDeviceEarMode(true);
        setNote("This page listens with the device's own ears — tap Talk and say your words.");
      } else {
        setNote(started.message);
      }
      return;
    }
    recordingRef.current = started.recording;
    setPhase("recording");
  }

  async function sendTalk() {
    if (deviceEarMode) {
      deviceEarRef.current?.stop();
      return;
    }
    const recording = recordingRef.current;
    recordingRef.current = null;
    if (!recording) {
      setPhase("resting");
      return;
    }
    setPhase("sending");
    const blob = await recording.stop();
    if (!blob) {
      setPhase("resting");
      setNote("I did not hear any words. Tap Talk and try again!");
      return;
    }
    const result = await transcribeLearnerClip(blob);
    if (result.ok) {
      void askHer(result.text);
      return;
    }
    setPhase("resting");
    if (result.code === "stt-absent" && learnerDeviceEarSupported()) {
      // The honest switch, in plain words: this surface has no
      // home speech service, so her words ride the device's ears.
      setDeviceEarMode(true);
      setNote("This page listens with the device's own ears — tap Talk and say your words.");
    } else {
      setNote(result.message);
    }
  }

  const avatarState: AvatarState =
    phase === "thinking" ? "THINKING" : phase === "speaking" ? "SPEAKING" : "IDLE";
  const busy = phase === "sending" || phase === "thinking";

  const statusLine =
    phase === "recording"
      ? "I am listening — tap Send when you are done!"
      : phase === "sending"
        ? "Sending your words…"
        : phase === "thinking"
          ? "Thinking…"
          : phase === "speaking"
            ? "Speaking…"
            : "Tap Talk and tell me something!";

  return (
    <div className="learner-maat-seat" aria-label="Ma'at — Truth, Balance, Order">
      {picked ? (
        <div className="osiris-presence">
          <div
            className="augie-presence maat-presence"
            data-presence={picked.id}
            role="img"
            aria-label={`Ma'at — Truth, Balance, Order, ${picked.caption}`}
            title={`Ma'at — Truth, Balance, Order, ${picked.caption}`}
          >
            <img
              key={picked.src}
              className="augie-presence__video maat-presence__img"
              src={picked.src}
              alt=""
              draggable={false}
            />
          </div>
          <span className="osiris-presence__caption" aria-hidden="true">
            Ma&apos;at
          </span>
        </div>
      ) : (
        <MaatPresence
          ready
          figure="first"
          avatarState={avatarState}
          voiceListening={phase === "recording"}
          acting={phase === "thinking"}
          captioned={false}
        />
      )}
      <div className="maat-medallion__plate" aria-hidden="true">
        <span className="maat-medallion__plate-name">Ma&apos;at</span>
        <span className="maat-medallion__plate-role">Truth · Balance · Order</span>
      </div>

      <div className="learner-maat-bubble" aria-live="polite">
        <p>{bubble}</p>
        {heard && (
          <p className="learner-maat-bubble__heard">
            You said: <strong>{heard}</strong>
          </p>
        )}
      </div>

      <div className="learner-maat-talk">
        {phase === "recording" ? (
          <button
            type="button"
            className="learner-maat-talk__button is-recording"
            onClick={() => void sendTalk()}
            aria-label="Send what I said"
          >
            <Send aria-hidden="true" /> Send
          </button>
        ) : (
          <button
            type="button"
            className="learner-maat-talk__button"
            onClick={() => void startTalk()}
            disabled={busy}
            aria-label="Talk to Ma'at — tap, talk, tap send"
          >
            <Mic aria-hidden="true" /> {phase === "sending" ? "Sending…" : "Talk to Ma'at"}
          </button>
        )}
        <button
          type="button"
          className="learner-chip learner-maat-talk__again"
          onClick={() => say(bubble)}
        >
          <Volume2 aria-hidden="true" /> Hear it again
        </button>
        <p className="learner-maat-talk__status" aria-live="polite">
          {statusLine}
        </p>
        {note && (
          <p className="learner-maat-talk__note" role="status">
            {note}
          </p>
        )}
      </div>

      <div className="learner-maat-dances" role="group" aria-label="Watch Ma'at">
        {LEARNER_MAAT_CLIPS.map((clip) => (
          <button
            key={clip.id}
            type="button"
            className="learner-maat-dance"
            aria-pressed={picked?.id === clip.id}
            onClick={() => {
              stopSeatSpeech();
              setPhase("resting");
              if (actionTimerRef.current) {
                clearTimeout(actionTimerRef.current);
                actionTimerRef.current = null;
              }
              setPicked(clip.id === "idle" ? null : learnerMaatClip(clip.id));
            }}
          >
            <img src={clip.id === "idle" ? MAAT_POSTER_FIRST : clip.src} alt="" draggable={false} />
            <span>{clip.label}</span>
          </button>
        ))}
        {LEARNER_MAAT_ACTIONS.map((clip) => (
          <button
            key={clip.id}
            type="button"
            className="learner-maat-dance"
            aria-pressed={picked?.id === clip.id}
            onClick={() => {
              stopSeatSpeech();
              setPhase("resting");
              const action = learnerMaatAction(clip.id);
              if (action) playAction(action);
            }}
          >
            <img src={clip.src} alt="" draggable={false} />
            <span>{clip.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
