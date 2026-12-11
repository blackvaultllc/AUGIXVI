import { readFileSync } from "node:fs";
import path from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  ConversationController,
  matchConversationCommand,
  matchConversationSleepCommand,
  BACKCHANNEL_LINES,
  QUIET_REOPEN_DELAY_MS,
  REPLY_CAP_MS,
} from "@/avatar/conversationMode";
import {
  LocalEar,
  NO_SPEECH_TIMEOUT_LINE,
  type EarDeps,
  type EarEvents,
  type RecorderLike,
} from "@/avatar/localEar";
import { BrowserRecognitionEar, type RecognitionLike } from "@/avatar/browserEar";
import { MaatMedallion } from "@/avatar/MaatMedallion";
import { VoiceStatusCluster } from "@/avatar/VoiceStatusCluster";
import { SLASH_COMMANDS } from "@/avatar/command/slashCommands";

/**
 * CONVERSATION MODE — TALK WITH HER (owner order, voice call
 * 2026-12-09): hands-free continuous conversation. No call
 * button; the mode is raised by her three-lines menu switch,
 * by the typed "/converse on", or by the spoken "talk with
 * me" — and it never starts on its own. The pins:
 *  - the command is whole-line only (typed and spoken forms);
 *  - the cycle: his line → her answer settles → the ear
 *    reopens BY ITSELF; a silent cycle settles on the grace,
 *    a hung one on the cap, never earlier;
 *  - endpointing is the standing 2000ms — on the device road
 *    his words standing unchanged for 2000ms stop the ear
 *    once, and not a tick before;
 *  - backchannel as shipped: a soft acknowledgment only in a
 *    longer pause WITHIN his turn, at most twice a turn,
 *    never while she speaks;
 *  - interjection: a priority line drops the ear, she speaks,
 *    the ear reopens when she settles;
 *  - a quiet engine ending reopens the ear; a real failure
 *    parks the mode (blocked) with no retry spin;
 *  - the ears' drop() lets a take go — no transcript, no
 *    error — and their quiet closes report onNoSpeech only
 *    when a handler stands (the legacy failure lines stand
 *    untouched without one);
 *  - the single-shot record flow is unchanged: outside the
 *    mode the bar's mic key is the ear's own toggle.
 */

const stageSource = readFileSync(path.join(process.cwd(), "src/avatar/AvatarStage.tsx"), "utf8");
const medallionSource = readFileSync(
  path.join(process.cwd(), "src/avatar/MaatMedallion.tsx"),
  "utf8",
);

/* ------------------------------------------------------------------ */
/* A fake clock the controller's timers can be driven through.         */
/* ------------------------------------------------------------------ */

class FakeClock {
  now = 1_000_000;
  private timeouts = new Map<number, { at: number; cb: () => void }>();
  private intervals = new Map<number, { every: number; next: number; cb: () => void }>();
  private seq = 0;
  nowFn = () => this.now;
  setTimeoutFn = (cb: () => void, ms: number) => {
    const id = (this.seq += 1);
    this.timeouts.set(id, { at: this.now + ms, cb });
    return id;
  };
  clearTimeoutFn = (handle: unknown) => {
    this.timeouts.delete(handle as number);
  };
  setIntervalFn = (cb: () => void, ms: number) => {
    const id = (this.seq += 1);
    this.intervals.set(id, { every: ms, next: this.now + ms, cb });
    return id;
  };
  clearIntervalFn = (handle: unknown) => {
    this.intervals.delete(handle as number);
  };
  advance(ms: number) {
    const end = this.now + ms;
    for (;;) {
      let nextAt = Infinity;
      let run: (() => void) | null = null;
      let intervalId = -1;
      let timeoutId = -1;
      for (const [id, t] of this.timeouts) {
        if (t.at < nextAt) {
          nextAt = t.at;
          run = t.cb;
          timeoutId = id;
          intervalId = -1;
        }
      }
      for (const [id, iv] of this.intervals) {
        if (iv.next < nextAt) {
          nextAt = iv.next;
          run = iv.cb;
          intervalId = id;
          timeoutId = -1;
        }
      }
      if (!run || nextAt > end) break;
      this.now = nextAt;
      if (intervalId >= 0) {
        const iv = this.intervals.get(intervalId);
        if (iv) iv.next = this.now + iv.every;
        run();
      } else {
        this.timeouts.delete(timeoutId);
        run();
      }
    }
    this.now = end;
  }
}

function makeController() {
  const clock = new FakeClock();
  const calls = { open: 0, drop: 0, stop: 0, acks: [] as string[] };
  const phases: string[] = [];
  let levelCb: ((level: number) => void) | null = null;
  const controller = new ConversationController({
    openEar: () => {
      calls.open += 1;
    },
    dropEar: () => {
      calls.drop += 1;
    },
    stopEar: () => {
      calls.stop += 1;
    },
    subscribeLevel: (cb) => {
      levelCb = cb;
      return () => {
        levelCb = null;
      };
    },
    speakBackchannel: (line) => {
      calls.acks.push(line);
    },
    onPhase: (phase) => {
      phases.push(phase);
    },
    now: clock.nowFn,
    setTimeoutFn: clock.setTimeoutFn,
    clearTimeoutFn: clock.clearTimeoutFn,
    setIntervalFn: clock.setIntervalFn,
    clearIntervalFn: clock.clearIntervalFn,
  });
  /** Raise the mode: the ear opens at once (the immediate-ear
   *  law, 2026-12-11), and the ear reports it is listening. */
  const openMode = () => {
    controller.turnOn();
    controller.noteEarState("listening");
  };
  return {
    controller,
    clock,
    calls,
    phases,
    openMode,
    feedLevel: (level: number) => levelCb?.(level),
    get levelSubscribed() {
      return levelCb !== null;
    },
  };
}

/* ------------------------------------------------------------------ */
/* The command — typed and spoken, whole-line only.                    */
/* ------------------------------------------------------------------ */

describe("the conversation command — no call button, the house's command law", () => {
  it("reads the typed forms from the slash ledger's family", () => {
    expect(matchConversationCommand("/converse on")).toBe("on");
    expect(matchConversationCommand("/converse off")).toBe("off");
    expect(matchConversationCommand("/converse")).toBe("status");
    expect(matchConversationCommand("/conversation on")).toBe("on");
    expect(matchConversationCommand("/talk")).toBe("status");
    expect(matchConversationCommand("/converse start")).toBe("on");
    expect(matchConversationCommand("/converse end")).toBe("off");
  });

  it("reads the spoken forms", () => {
    expect(matchConversationCommand("talk with me")).toBe("on");
    expect(matchConversationCommand("Talk with me.")).toBe("on");
    expect(matchConversationCommand("let's talk")).toBe("on");
    expect(matchConversationCommand("converse")).toBe("on");
    expect(matchConversationCommand("start conversation")).toBe("on");
    expect(matchConversationCommand("end conversation")).toBe("off");
    expect(matchConversationCommand("stop the conversation")).toBe("off");
    expect(matchConversationCommand("conversation over")).toBe("off");
  });

  it("a sentence merely containing the words is a line for her, never a switch", () => {
    expect(matchConversationCommand("can we talk about the weather")).toBeNull();
    expect(matchConversationCommand("talk")).toBeNull();
    expect(matchConversationCommand("stop")).toBeNull();
    expect(matchConversationCommand("what does converse mean")).toBeNull();
    expect(matchConversationCommand("end conversation please, after this report")).toBeNull();
    expect(matchConversationCommand("/converse banana")).toBeNull();
    expect(matchConversationCommand("")).toBeNull();
  });

  it("stands in the slash ledger beside /wordbox, in the comms family", () => {
    const on = SLASH_COMMANDS.find((entry) => entry.command === "/converse on");
    const off = SLASH_COMMANDS.find((entry) => entry.command === "/converse off");
    expect(on?.category).toBe("comms");
    expect(off?.category).toBe("comms");
    expect(on?.voice).toBe(true);
    expect(off?.voice).toBe(true);
  });
});

/* ------------------------------------------------------------------ */
/* The cycle — talk, answer, the ear reopens on its own.               */
/* ------------------------------------------------------------------ */

describe("the conversation cycle", () => {
  it("opens the ear IMMEDIATELY when the mode raises — no warm-up, no second tap (owner order 2026-12-11)", () => {
    const { controller, calls } = makeController();
    controller.turnOn();
    // In the same act: the phase is open and the ear was opened —
    // no clock advanced, no line settled, nothing waited on.
    expect(controller.currentPhase).toBe("open");
    expect(calls.open).toBe(1);
  });

  it("her own voice is never his turn — words and levels heard while she speaks are discarded", () => {
    const { controller, clock, calls, openMode, feedLevel } = makeController();
    openMode();
    controller.noteBridgeState("SPEAKING"); // her opening line, riding beside the open ear
    controller.noteHeardWords("talk with me i am listening");
    feedLevel(0.9);
    clock.advance(5000);
    expect(calls.stop).toBe(0); // her words never endpoint into a line of his
    expect(controller.currentPhase).toBe("open"); // and never stood as his turn
    controller.noteBridgeState("LISTENING");
    controller.noteHeardWords("what is the weather"); // his real words still land
    expect(controller.currentPhase).toBe("his-turn");
  });

  it("his line drops the open ear, and the ear reopens only after her answer settles", () => {
    const { controller, clock, calls, openMode } = makeController();
    openMode();
    expect(calls.open).toBe(1);
    controller.noteHisLine();
    expect(controller.currentPhase).toBe("awaiting-reply");
    expect(calls.drop).toBe(1);
    controller.noteEarState("idle");
    controller.noteBridgeState("THINKING");
    controller.noteBridgeState("SPEAKING");
    clock.advance(5000);
    expect(calls.open).toBe(1); // she is still speaking — no reopen under her voice
    controller.noteBridgeState("LISTENING");
    clock.advance(250);
    expect(calls.open).toBe(2);
    expect(controller.currentPhase).toBe("open");
  });

  it("even a hung cycle lets the ear back at the cap", () => {
    const { controller, clock, calls, openMode } = makeController();
    openMode();
    controller.noteHisLine();
    controller.noteBridgeState("SPEAKING"); // her voice rose, then never rests
    clock.advance(REPLY_CAP_MS - 250);
    expect(calls.open).toBe(1);
    clock.advance(250);
    expect(calls.open).toBe(2);
  });

  it("a quiet engine ending reopens the ear after its breath", () => {
    const { controller, clock, calls, openMode } = makeController();
    openMode();
    controller.noteEarState("idle"); // the engine ended on its own, no line
    clock.advance(QUIET_REOPEN_DELAY_MS - 100);
    expect(calls.open).toBe(1);
    clock.advance(100);
    expect(calls.open).toBe(2);
    expect(controller.currentPhase).toBe("open");
  });

  it("a line delivered inside the quiet breath cancels the quiet reopen — the reply cycle runs instead", () => {
    const { controller, clock, calls, openMode } = makeController();
    openMode();
    controller.noteEarState("idle");
    clock.advance(300);
    controller.noteHisLine(); // his delivered line lands inside the breath
    clock.advance(QUIET_REOPEN_DELAY_MS + 1000);
    expect(calls.open).toBe(1); // no quiet reopen under her coming answer
    controller.noteBridgeState("SPEAKING");
    controller.noteBridgeState("LISTENING");
    clock.advance(250);
    expect(calls.open).toBe(2);
  });

  it("noteQuietClose reopens the ear the same way", () => {
    const { controller, clock, calls, openMode } = makeController();
    openMode();
    // The ears report the close first (state), then the quiet
    // itself — the order both ears actually fire in.
    controller.noteEarState("idle");
    controller.noteQuietClose();
    clock.advance(QUIET_REOPEN_DELAY_MS);
    expect(calls.open).toBe(2);
  });

  it("a real ear failure parks the mode — blocked, no retry spin — until he acts", () => {
    const { controller, clock, calls, openMode } = makeController();
    openMode();
    controller.noteEarState("error");
    expect(controller.currentPhase).toBe("blocked");
    clock.advance(60_000);
    expect(calls.open).toBe(1); // nothing retried on its own
    controller.turnOff();
    expect(controller.currentPhase).toBe("off");
    controller.turnOn();
    expect(controller.currentPhase).toBe("open");
  });

  it("standing down drops the ear, stops every clock, and the controller is inert while off", () => {
    const { controller, clock, calls, openMode, feedLevel } = makeController();
    openMode();
    feedLevel(0.6); // his turn stands
    expect(controller.currentPhase).toBe("his-turn");
    controller.turnOff();
    expect(controller.currentPhase).toBe("off");
    expect(calls.drop).toBe(1);
    const frozen = { ...calls, acks: [...calls.acks] };
    clock.advance(120_000);
    controller.noteHisLine();
    controller.noteHeardWords("still here");
    controller.noteEarState("error");
    clock.advance(10_000);
    expect(calls.open).toBe(frozen.open);
    expect(calls.stop).toBe(frozen.stop);
    expect(calls.acks).toEqual(frozen.acks);
    expect(controller.currentPhase).toBe("off");
  });
});

/* ------------------------------------------------------------------ */
/* Endpointing — the standing 2000ms governs his pauses.               */
/* ------------------------------------------------------------------ */

describe("endpointing on the device road — his words standing unchanged for 2000ms", () => {
  it("stops the ear at the full window, never a tick before, and only once", () => {
    const { controller, clock, calls, openMode } = makeController();
    openMode();
    controller.noteHeardWords("what is the weather");
    clock.advance(1750);
    expect(calls.stop).toBe(0); // a mid-thought pause is not the end of his phrase
    clock.advance(250);
    expect(calls.stop).toBe(1); // the full 2000ms stood — the ear delivers his words
    clock.advance(2000);
    expect(calls.stop).toBe(1); // the endpoint fires once
  });

  it("fresh words restart the window", () => {
    const { controller, clock, calls, openMode } = makeController();
    openMode();
    controller.noteHeardWords("what is");
    clock.advance(1750);
    controller.noteHeardWords("what is the weather");
    clock.advance(1750);
    expect(calls.stop).toBe(0);
    clock.advance(250);
    expect(calls.stop).toBe(1);
  });
});

/* ------------------------------------------------------------------ */
/* Backchannel — as shipped: soft, sparse, only in his pauses.         */
/* ------------------------------------------------------------------ */

describe("backchannel — a soft acknowledgment during a longer pause within his turn", () => {
  it("fires in the pause, rotates her lines, and stops at two a turn", () => {
    const { controller, clock, calls, openMode, feedLevel } = makeController();
    openMode();
    feedLevel(0.6); // he starts speaking — his turn stands
    expect(controller.currentPhase).toBe("his-turn");
    clock.advance(2250);
    expect(calls.acks).toEqual([]); // not in his turn's opening breath
    clock.advance(250);
    expect(calls.acks).toEqual([BACKCHANNEL_LINES[0]]);
    feedLevel(0.6); // he resumes
    clock.advance(7000); // the gap runs out mid-pause
    expect(calls.acks).toEqual([BACKCHANNEL_LINES[0], BACKCHANNEL_LINES[1]]);
    feedLevel(0.6);
    clock.advance(10_000);
    expect(calls.acks).toHaveLength(2); // two a turn, never more
  });

  it("never sounds while she is the one speaking", () => {
    const { controller, clock, calls, openMode, feedLevel } = makeController();
    openMode();
    feedLevel(0.6);
    controller.noteBridgeState("SPEAKING");
    clock.advance(10_000);
    expect(calls.acks).toEqual([]);
    controller.noteBridgeState("LISTENING");
    clock.advance(250);
    expect(calls.acks).toEqual([BACKCHANNEL_LINES[0]]);
  });

  it("never sounds before he has spoken at all", () => {
    const { controller, clock, calls, openMode } = makeController();
    openMode();
    clock.advance(30_000);
    expect(calls.acks).toEqual([]);
  });
});

/* ------------------------------------------------------------------ */
/* Interjection — the priority line ducks the ear.                     */
/* ------------------------------------------------------------------ */

describe("interjection — her priority line preempts, then the ear reopens", () => {
  it("drops his unfinished take, and the settle after her line reopens the ear", () => {
    const { controller, clock, calls, openMode, feedLevel } = makeController();
    openMode();
    feedLevel(0.6); // mid-turn
    expect(controller.currentPhase).toBe("his-turn");
    controller.notePriorityLine();
    expect(calls.drop).toBe(1); // the ear ducked before her first syllable
    expect(calls.stop).toBe(0); // his unfinished take is let go, never delivered
    expect(controller.currentPhase).toBe("her-line");
    controller.noteEarState("idle");
    controller.noteBridgeState("SPEAKING");
    clock.advance(2000);
    expect(calls.open).toBe(1); // no reopen under her voice
    controller.noteBridgeState("LISTENING");
    clock.advance(250);
    expect(calls.open).toBe(2);
    expect(controller.currentPhase).toBe("open");
  });
});

/* ------------------------------------------------------------------ */
/* The ears' seams — drop() and the quiet close.                       */
/* ------------------------------------------------------------------ */

class FakeRecorder implements RecorderLike {
  mimeType = "audio/webm";
  ondataavailable: RecorderLike["ondataavailable"] = null;
  onstop: RecorderLike["onstop"] = null;
  start = vi.fn(() => undefined);
  stop = vi.fn(() => {
    this.ondataavailable?.({ data: new Blob(["clip"], { type: "audio/webm" }) });
    this.onstop?.();
  });
}

function makeLocalEar(
  overrides: Partial<EarDeps> = {},
  levels: number[] = [0],
  withNoSpeech = false,
) {
  const events: EarEvents & { transcripts: string[]; errors: string[]; quietCloses: number } = {
    transcripts: [],
    errors: [],
    quietCloses: 0,
    onTranscript: (text) => events.transcripts.push(text),
    onError: (message) => events.errors.push(message),
    onState: () => undefined,
  };
  if (withNoSpeech) {
    events.onNoSpeech = () => {
      events.quietCloses += 1;
    };
  }
  let tickCb: (() => void) | null = null;
  let nowValue = 0;
  let levelIndex = 0;
  const recorder = new FakeRecorder();
  const stream = { getTracks: () => [{ stop: vi.fn() }] } as unknown as MediaStream;
  const deps: EarDeps = {
    getUserMedia: vi.fn(async () => stream),
    createRecorder: () => recorder,
    createLevelMonitor: () => ({
      level: () => levels[Math.min(levelIndex++, levels.length - 1)] ?? 0,
      stop: vi.fn(),
    }),
    transcribe: vi.fn(async () => ({ text: "a line of his" })),
    setIntervalFn: (cb) => {
      tickCb = cb;
      return 1;
    },
    clearIntervalFn: () => {
      tickCb = null;
    },
    now: () => nowValue,
    ...overrides,
  };
  const ear = new LocalEar(events, deps);
  return {
    ear,
    events,
    deps,
    tick(ms = 100) {
      nowValue += ms;
      tickCb?.();
    },
  };
}

async function flush() {
  for (let i = 0; i < 5; i += 1) {
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
}

describe("the home ear's drop — a take let go, never delivered, never an error", () => {
  it("drop while listening: no transcription is even attempted", async () => {
    const { ear, events, deps, tick } = makeLocalEar({}, [0.6]);
    await ear.start();
    for (let i = 0; i < 5; i += 1) tick();
    ear.drop();
    await flush();
    expect(ear.currentState).toBe("idle");
    expect(deps.transcribe).not.toHaveBeenCalled();
    expect(events.transcripts).toEqual([]);
    expect(events.errors).toEqual([]);
  });

  it("drop while a transcription is in flight swallows its late words", async () => {
    let resolveTranscribe: (value: { text: string }) => void = () => undefined;
    const transcribe = vi.fn(
      () =>
        new Promise<{ text: string }>((resolve) => {
          resolveTranscribe = resolve;
        }),
    );
    const levels = [...Array(5).fill(0.6), ...Array(30).fill(0)];
    const { ear, events, tick } = makeLocalEar({ transcribe }, levels);
    await ear.start();
    for (let i = 0; i < 25; i += 1) tick(); // speech, then the endpoint
    expect(ear.currentState).toBe("transcribing");
    expect(transcribe).toHaveBeenCalledTimes(1);
    ear.drop();
    expect(ear.currentState).toBe("idle");
    resolveTranscribe({ text: "late words that must never land" });
    await flush();
    expect(events.transcripts).toEqual([]);
    expect(events.errors).toEqual([]);
    expect(ear.currentState).toBe("idle");
  });

  it("a full silent stretch closes QUIETLY when a handler stands — no error, idle", async () => {
    const { ear, events, tick } = makeLocalEar({}, [0], true);
    await ear.start();
    for (let i = 0; i < 610; i += 1) tick(); // past the 60s listening cap
    await flush();
    expect(events.quietCloses).toBe(1);
    expect(events.errors).toEqual([]);
    expect(ear.currentState).toBe("idle");
  });

  it("without a handler the standing no-speech failure line stands, untouched", async () => {
    const { ear, events, tick } = makeLocalEar({}, [0], false);
    await ear.start();
    for (let i = 0; i < 610; i += 1) tick();
    await flush();
    expect(events.quietCloses).toBe(0);
    expect(events.errors).toEqual([NO_SPEECH_TIMEOUT_LINE]);
    expect(ear.currentState).toBe("error");
  });
});

class FakeRecognition implements RecognitionLike {
  lang = "";
  interimResults = false;
  continuous = false;
  maxAlternatives = 1;
  onresult: RecognitionLike["onresult"] = null;
  onerror: RecognitionLike["onerror"] = null;
  onend: RecognitionLike["onend"] = null;
  start = vi.fn(() => undefined);
  stop = vi.fn(() => {
    this.onend?.();
  });
  abort = vi.fn(() => undefined);

  emitResult(transcript: string, isFinal = true) {
    const result = Object.assign([{ transcript }], { isFinal }) as unknown as ArrayLike<{
      transcript: string;
    }> & { isFinal?: boolean };
    this.onresult?.({ results: [result] as unknown as ArrayLike<typeof result> });
  }
  emitError(error: string) {
    this.onerror?.({ error });
  }
  emitEnd() {
    this.onend?.();
  }
}

function makeDeviceEar(withNoSpeech = false) {
  const events: EarEvents & { transcripts: string[]; errors: string[]; quietCloses: number } = {
    transcripts: [],
    errors: [],
    quietCloses: 0,
    onTranscript: (text) => events.transcripts.push(text),
    onError: (message) => events.errors.push(message),
    onState: () => undefined,
  };
  if (withNoSpeech) {
    events.onNoSpeech = () => {
      events.quietCloses += 1;
    };
  }
  const recognition = new FakeRecognition();
  const ear = new BrowserRecognitionEar(events, { createRecognition: () => recognition });
  return { ear, events, recognition };
}

describe("the device ear's drop and quiet close", () => {
  it("drop aborts the engine and lets its heard words go", async () => {
    const { ear, events, recognition } = makeDeviceEar();
    await ear.start();
    recognition.emitResult("half a sentence", false);
    ear.drop();
    expect(recognition.abort).toHaveBeenCalled();
    expect(ear.currentState).toBe("idle");
    expect(events.transcripts).toEqual([]);
    expect(events.errors).toEqual([]);
    recognition.emitEnd(); // the engine's own late end changes nothing
    expect(events.transcripts).toEqual([]);
    expect(events.errors).toEqual([]);
  });

  it("a no-speech error with nothing heard is a quiet close when a handler stands", async () => {
    const { ear, events, recognition } = makeDeviceEar(true);
    await ear.start();
    recognition.emitError("no-speech");
    expect(events.quietCloses).toBe(1);
    expect(events.errors).toEqual([]);
    expect(ear.currentState).toBe("idle");
  });

  it("a bare engine end with nothing heard is a quiet close when a handler stands", async () => {
    const { ear, events, recognition } = makeDeviceEar(true);
    await ear.start();
    recognition.emitEnd();
    expect(events.quietCloses).toBe(1);
    expect(events.errors).toEqual([]);
    expect(ear.currentState).toBe("idle");
  });
});

/* ------------------------------------------------------------------ */
/* The furniture — her menu switch, the cluster's mode row, wiring.    */
/* ------------------------------------------------------------------ */

function renderSeat(extra: Partial<Parameters<typeof MaatMedallion>[0]> = {}) {
  return renderToStaticMarkup(
    <MaatMedallion
      ready
      avatarState="IDLE"
      voiceListening={false}
      acting={false}
      speaking={false}
      anchored={false}
      onToggleAnchor={() => undefined}
      onResetWindow={() => undefined}
      onOpenMenu={() => undefined}
      onMinimizeWindow={() => undefined}
      onSelectFace={() => undefined}
      onDirectMessage={() => undefined}
      {...extra}
    />,
  );
}

describe("her three-lines menu carries the Conversation switch — and no call button exists", () => {
  it("the switch stands in her menu when the stage wires it, with its standing state", () => {
    const off = renderSeat({ toolsOpen: true, onToggleConversation: () => undefined });
    expect(off).toContain("Conversation — talk with her");
    expect(off).toContain('aria-checked="false"');
    const on = renderSeat({
      toolsOpen: true,
      onToggleConversation: () => undefined,
      conversationOn: true,
    });
    expect(on).toContain('aria-checked="true"');
  });

  it("a bare render carries no switch — Khadija's side and the gate keep none of this", () => {
    const bare = renderSeat({ toolsOpen: true });
    expect(bare).not.toContain("Conversation — talk with her");
  });

  it("there is no call button anywhere in her seat", () => {
    const html = renderSeat({
      toolsOpen: true,
      onToggleConversation: () => undefined,
      onToggleVoice: () => undefined,
      onOpenHistory: () => undefined,
    });
    expect(html.toLowerCase()).not.toContain("call");
    expect(medallionSource.toLowerCase()).not.toContain("start call");
  });
});

describe("the top-left cluster shows the mode on its standing rows", () => {
  function renderCluster(extra: Partial<Parameters<typeof VoiceStatusCluster>[0]> = {}) {
    return render(
      <VoiceStatusCluster
        ear={null}
        speaking={false}
        heardLive=""
        visible
        onToggleVisible={() => undefined}
        {...extra}
      />,
    );
  }

  it("the CONVERSING row stands only while the mode stands", () => {
    const on = renderCluster({ conversing: true });
    const row = on.container.querySelector(".voice-cluster__talk");
    expect(row).not.toBeNull();
    expect(row?.textContent).toContain("CONVERSING");
    const off = renderCluster();
    expect(off.container.querySelector(".voice-cluster__talk")).toBeNull();
  });
});

describe("the stage wiring — the mode's doors and its cycle hooks", () => {
  it("the command is read in sendCommand, whole-line, before routing", () => {
    expect(stageSource).toContain("matchConversationCommand(text)");
    expect(stageSource.indexOf("matchConversationCommand(text)")).toBeLessThan(
      stageSource.indexOf("// ROUTING (owner order 2026-11-23"),
    );
  });

  it("every line he sends is noted to the controller while the mode stands", () => {
    expect(stageSource).toContain("if (conversationOnRef.current) getConversation().noteHisLine();");
  });

  it("the initiative's priority line ducks through the controller, with the ear's business waived only in the mode", () => {
    expect(stageSource).toContain(
      'earBusy: earStateRef.current !== "idle" && !conversationOnRef.current',
    );
    expect(stageSource).toContain("conversationRef.current?.notePriorityLine()");
  });

  it("the ear's events feed the controller: states, heard words, quiet closes, installs", () => {
    expect(stageSource).toContain("conversationRef.current?.noteEarState(nextEarState)");
    expect(stageSource).toContain("conversationRef.current?.noteHeardWords(text)");
    expect(stageSource).toContain("conversationRef.current?.noteQuietClose()");
    expect(stageSource).toContain("conversationRef.current?.noteEarInstalled()");
    expect(stageSource).toContain("conversationRef.current?.noteBridgeState(next)");
  });

  it("her menu switch and the cluster row are fed from the stage's standing state", () => {
    expect(stageSource).toContain(
      "onToggleConversation={() => setConversationMode(!conversationOnRef.current)}",
    );
    expect(stageSource).toContain("conversationOn={conversationOn}");
    expect(stageSource).toContain("conversing={conversationOn}");
  });

  it("the single-shot flow stands untouched: outside the mode the bar's mic key is the ear's own toggle", () => {
    expect(stageSource).toContain("onToggleVoice={handleBarMic}");
    const barMic = stageSource.slice(stageSource.indexOf("const handleBarMic"));
    expect(barMic.slice(0, 400)).toContain("setConversationMode(false)");
    expect(barMic.slice(0, 400)).toContain("earRef.current?.toggle()");
  });

  it("the mode is never persisted on — no storage key raises it", () => {
    expect(stageSource).not.toContain("localStorage.setItem(\"augi.conversation");
    expect(stageSource).not.toContain("augi.conversation-mode");
  });
});

/* ------------------------------------------------------------------ */
/* Spoken sleep and wake (owner order 2026-12-11 ~02:49 CST).         */
/* ------------------------------------------------------------------ */

describe("spoken sleep and wake — the same whole-line door law", () => {
  it("reads the sleep and wake doors, whole-line only", () => {
    expect(matchConversationSleepCommand("stop listening")).toBe("sleep");
    expect(matchConversationSleepCommand("Stop listening.")).toBe("sleep");
    expect(matchConversationSleepCommand("go to sleep")).toBe("sleep");
    expect(matchConversationSleepCommand("wake up")).toBe("wake");
    expect(matchConversationSleepCommand("Wake up!")).toBe("wake");
    expect(matchConversationSleepCommand("please stop listening to me now")).toBeNull();
    expect(matchConversationSleepCommand("don't stop listening")).toBeNull();
    expect(matchConversationSleepCommand("wake up the kids")).toBeNull();
    expect(matchConversationSleepCommand("")).toBeNull();
  });

  it("sleep closes the ear to turns: no line is noted, no backchannel sounds, her initiative is silent", () => {
    const { controller, clock, calls, openMode, feedLevel } = makeController();
    openMode();
    controller.sleep();
    expect(controller.currentPhase).toBe("sleeping");
    expect(controller.isSleeping).toBe(true);
    expect(calls.drop).toBe(1); // the open ear was dropped
    controller.noteHisLine(); // the funnel discards before this in the stage; the controller also refuses
    expect(controller.currentPhase).toBe("sleeping");
    controller.notePriorityLine();
    expect(controller.currentPhase).toBe("sleeping");
    feedLevel(0.6);
    clock.advance(30_000);
    expect(calls.acks).toEqual([]);
    expect(controller.currentPhase).toBe("sleeping");
  });

  it("the wake watch stands: a quiet ear ending while sleeping reopens the ear, still sleeping", () => {
    const { controller, clock, calls, openMode } = makeController();
    openMode();
    controller.sleep();
    controller.noteEarState("idle"); // the dropped ear reports idle
    clock.advance(QUIET_REOPEN_DELAY_MS);
    expect(calls.open).toBe(2); // reopened — for the wake word only
    expect(controller.currentPhase).toBe("sleeping");
  });

  it("wake reopens the ear and the turns resume", () => {
    const { controller, clock, calls, openMode } = makeController();
    openMode();
    controller.sleep();
    controller.noteEarState("idle");
    clock.advance(QUIET_REOPEN_DELAY_MS);
    controller.wake();
    expect(controller.currentPhase).toBe("open");
    expect(controller.isSleeping).toBe(false);
    expect(calls.open).toBe(3); // wake opened the ear again
    controller.noteHisLine();
    expect(controller.currentPhase).toBe("awaiting-reply");
  });

  it("the stage funnel carries the law: sleep read before the turn, wake and off read while sleeping, the rest discarded", () => {
    const stageSource = readFileSync(
      path.join(process.cwd(), "src/avatar/AvatarStage.tsx"),
      "utf8",
    );
    expect(stageSource).toContain("matchConversationSleepCommand(text) === \"sleep\"");
    expect(stageSource).toContain("getConversation().isSleeping");
    expect(stageSource).toContain("matchConversationSleepCommand(text) === \"wake\"");
    expect(stageSource).toContain("getConversation().sleep()");
    expect(stageSource).toContain("getConversation().wake()");
  });
});
