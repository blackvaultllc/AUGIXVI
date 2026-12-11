/**
 * CONVERSATION MODE — TALK WITH HER (owner order, voice call
 * 2026-12-09, after his phone test of the stage pass): "when I
 * get done talking I have to press the button again — I really
 * don't want to have to do that... what about the call, like I
 * talk to you on voice... I want to be able for her to talk to
 * me... she'll speak in her way of listening to me and
 * understanding — if she needs to stop me right there then I'll
 * stop and listen to her... I don't want to put a call button
 * that sounds so retro mediocre... I like complexity."
 *
 * So there is NO call button. Conversation mode is a standing
 * mode of her seat, entered three ways, all his: the labeled
 * switch in her three-lines menu, the typed command
 * ("/converse on" / "/converse off", in the slash ledger like
 * /wordbox), and the spoken command ("talk with me" to start,
 * "end conversation" to stop). It never starts on its own and
 * it is never persisted on — a fresh page always opens in the
 * single-shot world, and the mode is his to raise each time.
 *
 * While the mode stands:
 *  - THE EAR STAYS OPEN, HANDS-FREE. He talks; the ear takes
 *    the turn by endpointing — the standing end-of-phrase law
 *    (END_OF_PHRASE_SILENCE_MS = 2000, localEar.ts) on the home
 *    road, and on the device-ear road (whose engine has no
 *    silence endpoint of its own) by this controller watching
 *    his heard words stand unchanged for the same 2000ms and
 *    then stopping the ear so the engine delivers them. Her
 *    answer is spoken; when her voice settles, the ear reopens
 *    by itself for his next line. No button presses between
 *    turns — the press-and-send record key keeps its own
 *    single-shot law outside the mode, untouched.
 *  - BACKCHANNEL, HONESTLY BOUNDED. While he speaks, she gives
 *    brief listener acknowledgments ("Uh-huh." "Yeah.") — but
 *    the pipeline cannot truly talk under him without her
 *    voice landing in his own recording, so the shipped law is
 *    the narrow one: a SOFT acknowledgment (a dedicated voice
 *    at reduced volume, never the reply channel — it takes no
 *    bubble, no record entry, no speaking state) only during
 *    a longer pause WITHIN his turn (≥1500ms of quiet after he
 *    has spoken, before the 2000ms endpoint takes the turn),
 *    at most twice a turn and never twice within 7s. Her ack
 *    is audible to the ear, like a person in the room: on the
 *    home road it simply stretches his pause window (the ear
 *    waits for 2s of silence after it, as it would for any
 *    sound), and it can ride faintly in his clip.
 *  - INTERJECTION. When her initiative gate (initiativeGate.ts
 *    — the existing law, unchanged triggers) lets a priority
 *    line through while the mode stands, the line PREEMPTS:
 *    the ear drops what it holds (his unfinished take is let
 *    go, the way a stopped sentence is), she speaks, and the
 *    ear reopens when her voice settles. In the mode the gate
 *    is consulted with the ear's business waived — the mode
 *    owns the duck — while every other gate condition (her
 *    hush, one unprompted line per his line, her mouth busy,
 *    a god at the front) governs exactly as before.
 *  - THE EAR'S QUIET CLOSES ARE NOT FAILURES HERE. Between
 *    turns the ear's engines end on their own (the home ear's
 *    silence cap, the device engine's own end): the ears
 *    report those through onNoSpeech, and the controller
 *    simply reopens the ear — no failure line stands in her
 *    bubble for a conversation still standing. A REAL failure
 *    (permission, no microphone) parks the mode in "blocked":
 *    the failure stands in her bubble in plain words (the
 *    stage's standing ear-error road) and the controller never
 *    spins a retry — he leaves and re-enters the mode to try
 *    again.
 *  - HER VOICE'S GESTURE LAW RIDES ALONG UNCHANGED: the mode's
 *    own lines (her opening, her answers, her closing) speak
 *    through the standing say path, so a line raised before
 *    his first touch is held and released by the voice
 *    provider's gesture gate (voice.ts) exactly as every
 *    other line is — SOUND WAITING in the cluster, never a
 *    silent swallow.
 *
 * PERFORMANCE (his order: "the window that she's in is not
 * clouding her moving around and processing"): the controller
 * adds ONE 250ms interval that exists only while the mode
 * stands, reading state the stage already keeps, plus one
 * subscription to the ear's existing level feed (the feed the
 * top-left cluster already reads). No new animation loops, no
 * new rendering, no new chrome — the cluster shows the mode
 * on its existing rows plus one quiet CONVERSING row.
 *
 * Pure decisions + a controller with injected deps, in the
 * house discipline (localEar.ts): the stage keeps the React
 * state; this module keeps the law, and tests drive it with
 * fakes.
 */

import type { AvatarState } from "./AvatarBridge";
import { END_OF_PHRASE_SILENCE_MS, SPEECH_RMS, type EarState } from "./localEar";

/** Where the conversation stands, in plain states. */
export type ConversationPhase =
  /** The mode is off — the single-shot world. */
  | "off"
  /** The mode just opened; her opening line is settling before the ear first opens. */
  | "opening"
  /** The ear is open, waiting for him to speak. */
  | "open"
  /** The ear is open and he has spoken in this turn. */
  | "his-turn"
  /** His line is delivered; her answer is being formed. */
  | "awaiting-reply"
  /** She is speaking — an answer, or a priority line that ducked the ear. */
  | "her-line"
  /**
   * He said "stop listening": the conversation ear is closed
   * to turns — no line is taken, answered, or recorded — and
   * only the wake watch stands (see sleep() below).
   */
  | "sleeping"
  /** The ear failed; the mode stands on, parked, until he acts. */
  | "blocked";

/**
 * How long her answer may take to BEGIN before a silent cycle
 * is read as settled. A sent line can walk the core-recall
 * road (raced at 2.5s in sendCommand) before the brain is even
 * asked, and only then does THINKING stand — so the grace must
 * cover that road with room to spare. A cycle that DID raise
 * her voice (THINKING/SPEAKING seen) settles the moment the
 * bridge rests again, however long that takes.
 */
export const REPLY_GRACE_MS = 4000;
/** The failsafe: no cycle, however hung, holds the ear past this. */
export const REPLY_CAP_MS = 120_000;
/**
 * The ear closes a breath before his delivered line lands
 * (both ears report idle, THEN the transcript). A quiet close
 * is only read as an engine's own ending once this delay
 * passes with no line delivered — a delivered line cancels it
 * and the reply cycle runs instead.
 */
export const QUIET_REOPEN_DELAY_MS = 600;
/** A longer pause within his turn — the backchannel's window opens. */
export const BACKCHANNEL_PAUSE_MS = 1500;
/** No backchannel in a turn's opening breath. */
export const BACKCHANNEL_MIN_TURN_AGE_MS = 2500;
/** Two acknowledgments never land closer than this. */
export const BACKCHANNEL_MIN_GAP_MS = 7000;
/** And never more than this in one of his turns. */
export const BACKCHANNEL_MAX_PER_TURN = 2;
/** The controller's one clock beat, alive only while the mode stands. */
export const CONVERSATION_TICK_MS = 250;

/** Her listener acknowledgments — brief, in her manner, rotated. */
export const BACKCHANNEL_LINES: readonly string[] = [
  "Uh-huh.",
  "Yeah.",
  "I hear you.",
  "Mm-hm.",
] as const;

export type ConversationCommand = "on" | "off" | "status" | null;

/**
 * THE COMMAND, TYPED OR SPOKEN (his order: no call button —
 * the mode hides in the house's own command law, beside
 * /wordbox). Whole-line matches only: a sentence that merely
 * contains these words is a line for her, never a switch.
 * Typed: "/converse", "/conversation", "/talk" with an
 * optional on/off (bare = ask the standing state). Spoken:
 * "converse", "talk with me", "let's talk" to open;
 * "end conversation" and its kin to close.
 */
export function matchConversationCommand(raw: string): ConversationCommand {
  const text = raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[.!?]+$/, "");
  if (/^\/(converse|conversation|talk)\b/.test(text)) {
    const arg = text.replace(/^\/(converse|conversation|talk)\s*/, "").trim();
    if (arg === "on" || arg === "start") return "on";
    if (arg === "off" || arg === "stop" || arg === "end") return "off";
    if (arg === "") return "status";
    return null;
  }
  if (
    /^(converse|conversation mode|talk with me|let'?s talk|start conversation|start a conversation|open conversation)$/.test(
      text,
    )
  ) {
    return "on";
  }
  if (
    /^(end conversation|stop conversation|leave conversation|close conversation|conversation over|conversation off|end the conversation|stop the conversation|that'?s enough talking|we'?re done talking)$/.test(
      text,
    )
  ) {
    return "off";
  }
  return null;
}

export type ConversationSleepCommand = "sleep" | "wake" | null;

/**
 * SPOKEN SLEEP AND WAKE (owner order 2026-12-11 ~02:49 CST),
 * on the same whole-line door law as the conversation command
 * above — a sentence that merely contains these words is a
 * line for her, never a switch. "stop listening" (and its
 * closest kin) puts the standing conversation to sleep;
 * "wake up" is the one line the sleeping watch lets through.
 */
export function matchConversationSleepCommand(raw: string): ConversationSleepCommand {
  const text = raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[.!?]+$/, "");
  if (/^(stop listening|stop listening to me|go to sleep|sleep now|sleep)$/.test(text)) {
    return "sleep";
  }
  if (/^(wake up|wake|awaken|wake up osiris|osiris wake up)$/.test(text)) {
    return "wake";
  }
  return null;
}

export interface ConversationDeps {
  /** Open the stage's ear (its start()). */
  openEar: () => void;
  /** Drop what the ear holds and close it — no transcript, no error. */
  dropEar: () => void;
  /** Stop the ear the delivering way (the device ear's endpoint). */
  stopEar: () => void;
  /** The ear's measured level feed — the feed the cluster already reads. */
  subscribeLevel: (cb: (level: number) => void) => () => void;
  /** Speak one soft listener acknowledgment (never the reply channel). */
  speakBackchannel: (line: string) => void;
  /** The phase changed — the stage mirrors it for its own readouts. */
  onPhase?: (phase: ConversationPhase) => void;
  now?: () => number;
  setTimeoutFn?: (cb: () => void, ms: number) => unknown;
  clearTimeoutFn?: (handle: unknown) => void;
  setIntervalFn?: (cb: () => void, ms: number) => unknown;
  clearIntervalFn?: (handle: unknown) => void;
}

export class ConversationController {
  private readonly deps: ConversationDeps;
  private readonly nowFn: () => number;
  private phase: ConversationPhase = "off";
  private bridgeState: AvatarState = "IDLE";
  private earState: EarState = "idle";
  /** The current her-line cycle (opening / reply / priority) began. */
  private cycleStartedAt = 0;
  /** Her voice actually rose during this cycle (THINKING/SPEAKING seen). */
  private sawActivity = false;
  /** His current turn: when it began, when he was last heard, its bookkeeping. */
  private turnStartedAt = 0;
  private lastActivityAt = 0;
  private spokeThisTurn = false;
  private backchannelsThisTurn = 0;
  private lastBackchannelAt = 0;
  private backchannelCount = 0;
  /** The device ear's words so far, and when they last changed. */
  private lastHeardText = "";
  private lastHeardChangeAt = 0;
  private quietReopenTimer: unknown = null;
  private tickTimer: unknown = null;
  private levelUnsub: (() => void) | null = null;

  constructor(deps: ConversationDeps) {
    this.deps = deps;
    this.nowFn = deps.now ?? (() => Date.now());
  }

  get currentPhase(): ConversationPhase {
    return this.phase;
  }

  get isOn(): boolean {
    return this.phase !== "off";
  }

  private setPhase(next: ConversationPhase): void {
    if (next === this.phase) return;
    this.phase = next;
    this.deps.onPhase?.(next);
  }

  private earOpen(): boolean {
    return (
      this.earState === "starting" || this.earState === "listening" || this.earState === "transcribing"
    );
  }

  /**
   * Raise the mode — THE EAR OPENS IMMEDIATELY (owner order
   * 2026-12-11 ~02:49 CST — LIVE AUDIO = LISTENING NOW: "when
   * the owner turns live audio on, the ear opens IMMEDIATELY —
   * he is being heard from that moment, no second tap, no
   * warm-up state"). The old road waited out her opening
   * line's settle (the "opening" phase, up to the reply grace
   * for a silent cycle) before the ear first opened; that
   * warm-up is abolished. The ear opens in the same act that
   * raises the mode, and her opening line speaks alongside —
   * her own voice is never mistaken for his (the guards in
   * noteHeardWords / noteLevel: while the bridge stands
   * THINKING or SPEAKING, heard words and levels are hers,
   * never his turn). The only silence in the mode is the one
   * he chooses: the mode's own off, or sleep (below).
   */
  turnOn(): void {
    if (this.phase !== "off") return;
    this.cancelQuietReopen();
    this.resetTurn();
    this.subscribeLevels();
    this.startTicking();
    this.setPhase("open");
    this.deps.openEar();
  }

  /** Stand the mode down: the ear closes, every clock stops. */
  turnOff(): void {
    if (this.phase === "off") return;
    this.setPhase("off");
    this.cancelQuietReopen();
    this.stopTicking();
    this.levelUnsub?.();
    this.levelUnsub = null;
    if (this.earOpen()) this.deps.dropEar();
  }

  get isSleeping(): boolean {
    return this.phase === "sleeping";
  }

  /**
   * SPOKEN SLEEP (owner order 2026-12-11 ~02:49 CST): his
   * whole line "stop listening" closes the conversation ear —
   * she waits, hearing no turns: no line is taken, answered,
   * or recorded (the stage's funnel discards every line while
   * this phase stands, and her initiative does not speak).
   * One watch only remains: the ear is kept reopened by the
   * quiet-reopen road so a whole-line "wake up" can reach
   * her — every other word the watch hears is discarded by
   * the funnel, never delivered. A tap also wakes (the stage
   * calls wake()).
   */
  sleep(): void {
    if (this.phase === "off" || this.phase === "sleeping") return;
    this.cancelQuietReopen();
    this.resetTurn();
    this.setPhase("sleeping");
    if (this.earOpen()) this.deps.dropEar();
  }

  /** Wake from spoken sleep: the ear opens, the turns resume. */
  wake(): void {
    if (this.phase !== "sleeping") return;
    this.cancelQuietReopen();
    this.settleToOpen();
  }

  /**
   * A line of his was sent (any road into sendCommand: his
   * voice's transcript, his typed line, a forwarded line). The
   * turn is hers now: an ear still open (he typed mid-mode)
   * drops, and the ear stays down until her answer settles.
   */
  noteHisLine(): void {
    if (this.phase === "off" || this.phase === "sleeping") return;
    this.cancelQuietReopen();
    this.resetTurn();
    this.beginHerCycle("awaiting-reply", false);
    if (this.earOpen()) this.deps.dropEar();
  }

  /**
   * Her initiative spoke a priority line through the gate while
   * the mode stands: the ear ducks NOW (it drops his unfinished
   * take), she speaks, and the settle reopens the ear.
   */
  notePriorityLine(): void {
    if (this.phase === "off" || this.phase === "sleeping") return;
    this.cancelQuietReopen();
    this.resetTurn();
    this.beginHerCycle("her-line", true);
    if (this.earOpen()) this.deps.dropEar();
  }

  /** The bridge's state (her voice's own machine), as it changes. */
  noteBridgeState(next: AvatarState): void {
    this.bridgeState = next;
    if (this.phase === "off") return;
    if (next === "THINKING" || next === "SPEAKING" || next === "GLITCH") {
      this.sawActivity = true;
    }
    if (next === "SPEAKING" && this.phase === "awaiting-reply") {
      this.setPhase("her-line");
    }
  }

  /** The ear's state, as it changes. */
  noteEarState(next: EarState): void {
    const was = this.earState;
    this.earState = next;
    if (this.phase === "off") return;
    if (next === "error") {
      // A real failure while the ear was meant to stand open
      // parks the mode — the failure line stands in her bubble
      // (the stage's ear-error road) and nothing retries on its
      // own. An error inside a her-line cycle (a transcription
      // that failed on its way) is not the ear's standing
      // failure: the cycle's own settle reopens the ear.
      if (this.phase === "open" || this.phase === "his-turn") {
        this.cancelQuietReopen();
        this.setPhase("blocked");
      }
      return;
    }
    if (
      next === "idle" &&
      was !== "idle" &&
      (this.phase === "open" || this.phase === "his-turn" || this.phase === "sleeping")
    ) {
      // The ear closed with no line delivered and no error —
      // its engine ended on its own (or was dropped by a road
      // that means to reopen). Give a delivered line its breath
      // to land (it reports a moment after the close), then
      // reopen quietly: the conversation is still standing.
      // While SLEEPING this same road is the wake watch: the
      // ear reopens so "wake up" can reach her, and the funnel
      // discards everything else it hears.
      this.scheduleQuietReopen();
    }
  }

  /** The ear closed quietly with nothing heard (onNoSpeech). */
  noteQuietClose(): void {
    if (this.phase === "off") return;
    if (this.phase === "open" || this.phase === "his-turn" || this.phase === "sleeping") {
      this.scheduleQuietReopen();
    }
  }

  /** The stage swapped its ear (the device-ear handoff): re-read its level feed. */
  noteEarInstalled(): void {
    if (this.phase === "off") return;
    this.subscribeLevels();
  }

  /** His words as the device ear hears them (its onHeard). */
  noteHeardWords(text: string): void {
    if (this.phase === "off") return;
    // HER OWN VOICE IS NEVER HIS TURN (the immediate-ear law,
    // 2026-12-11): with the ear open from the moment the mode
    // raises, her opening line — and any line of hers — can
    // reach the microphone while the bridge stands THINKING
    // or SPEAKING. Words heard in that span are discarded,
    // never counted as his activity, never endpointed into a
    // line of his.
    if (this.bridgeState === "SPEAKING" || this.bridgeState === "THINKING") {
      this.lastHeardText = "";
      return;
    }
    const clean = text.trim();
    if (clean === this.lastHeardText) return;
    this.lastHeardText = clean;
    this.lastHeardChangeAt = this.nowFn();
    if (!clean) return;
    this.noteActivity();
  }

  /** One measured level from the ear's own feed (its subscribeLevel). */
  noteLevel(level: number): void {
    if (this.phase === "off") return;
    // Her own voice's level is not his activity (see noteHeardWords).
    if (this.bridgeState === "SPEAKING" || this.bridgeState === "THINKING") return;
    if (level >= SPEECH_RMS) this.noteActivity();
  }

  private noteActivity(): void {
    const now = this.nowFn();
    if (!this.spokeThisTurn) {
      this.spokeThisTurn = true;
      this.turnStartedAt = now;
      if (this.phase === "open") this.setPhase("his-turn");
    }
    this.lastActivityAt = now;
  }

  private beginHerCycle(phase: "opening" | "awaiting-reply" | "her-line", sawActivity: boolean): void {
    this.cycleStartedAt = this.nowFn();
    this.sawActivity = sawActivity;
    this.setPhase(phase);
  }

  private resetTurn(): void {
    this.spokeThisTurn = false;
    this.turnStartedAt = 0;
    this.lastActivityAt = 0;
    this.backchannelsThisTurn = 0;
    this.lastHeardText = "";
    this.lastHeardChangeAt = 0;
  }

  private settleToOpen(): void {
    this.resetTurn();
    this.setPhase("open");
    this.deps.openEar();
  }

  private scheduleQuietReopen(): void {
    this.cancelQuietReopen();
    const setTimeoutFn =
      this.deps.setTimeoutFn ?? ((cb: () => void, ms: number) => setTimeout(cb, ms));
    this.quietReopenTimer = setTimeoutFn(() => {
      this.quietReopenTimer = null;
      if (this.phase !== "open" && this.phase !== "his-turn" && this.phase !== "sleeping") return;
      if (this.earState !== "idle") return;
      this.resetTurn();
      this.deps.openEar();
    }, QUIET_REOPEN_DELAY_MS);
  }

  private cancelQuietReopen(): void {
    if (this.quietReopenTimer === null) return;
    const clearTimeoutFn = this.deps.clearTimeoutFn ?? ((h: unknown) => clearTimeout(h as number));
    clearTimeoutFn(this.quietReopenTimer);
    this.quietReopenTimer = null;
  }

  private subscribeLevels(): void {
    this.levelUnsub?.();
    this.levelUnsub = this.deps.subscribeLevel((level) => this.noteLevel(level));
  }

  private startTicking(): void {
    this.stopTicking();
    const setIntervalFn =
      this.deps.setIntervalFn ?? ((cb: () => void, ms: number) => setInterval(cb, ms));
    this.tickTimer = setIntervalFn(() => this.tick(), CONVERSATION_TICK_MS);
  }

  private stopTicking(): void {
    if (this.tickTimer === null) return;
    const clearIntervalFn =
      this.deps.clearIntervalFn ?? ((h: unknown) => clearInterval(h as number));
    clearIntervalFn(this.tickTimer);
    this.tickTimer = null;
  }

  private tick(): void {
    if (this.phase === "off" || this.phase === "blocked" || this.phase === "sleeping") return;
    const now = this.nowFn();

    // HER LINE SETTLES → THE EAR REOPENS. The bridge resting
    // (LISTENING/IDLE) ends the cycle when her voice actually
    // rose during it, or when the grace for a silent cycle has
    // run; the cap ends even a hung cycle.
    if (this.phase === "opening" || this.phase === "awaiting-reply" || this.phase === "her-line") {
      const bridgeResting = this.bridgeState === "LISTENING" || this.bridgeState === "IDLE";
      const settled =
        (bridgeResting && (this.sawActivity || now - this.cycleStartedAt >= REPLY_GRACE_MS)) ||
        now - this.cycleStartedAt >= REPLY_CAP_MS;
      if (settled) this.settleToOpen();
      return;
    }

    if (this.phase !== "open" && this.phase !== "his-turn") return;
    if (this.earState !== "listening") return;

    // THE DEVICE EAR'S ENDPOINT: its engine has no silence
    // endpoint of its own — his words standing unchanged for
    // the standing end-of-phrase window IS the end of his
    // phrase, and stopping the ear delivers them. (The home
    // ear never reports heard words, so this law is inert
    // there; its own endpoint governs.)
    if (
      this.lastHeardText &&
      now - this.lastHeardChangeAt >= END_OF_PHRASE_SILENCE_MS
    ) {
      // The endpoint fires once: the words are spent (the ear's
      // delivery and his line's own cycle take it from here),
      // so a later tick cannot stop the ear a second time.
      this.lastHeardText = "";
      this.deps.stopEar();
      return;
    }

    // BACKCHANNEL: a soft listener acknowledgment during a
    // longer pause within his turn — never over his words
    // (it waits for quiet), never while she is speaking or
    // thinking, sparingly (see the header law).
    if (
      this.phase === "his-turn" &&
      this.spokeThisTurn &&
      this.bridgeState !== "SPEAKING" &&
      this.bridgeState !== "THINKING" &&
      now - this.turnStartedAt >= BACKCHANNEL_MIN_TURN_AGE_MS &&
      now - this.lastActivityAt >= BACKCHANNEL_PAUSE_MS &&
      now - this.lastBackchannelAt >= BACKCHANNEL_MIN_GAP_MS &&
      this.backchannelsThisTurn < BACKCHANNEL_MAX_PER_TURN
    ) {
      this.lastBackchannelAt = now;
      this.backchannelsThisTurn += 1;
      const line = BACKCHANNEL_LINES[this.backchannelCount % BACKCHANNEL_LINES.length]!;
      this.backchannelCount += 1;
      this.deps.speakBackchannel(line);
    }
  }
}
