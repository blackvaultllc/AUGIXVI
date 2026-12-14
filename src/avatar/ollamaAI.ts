import type { AvatarBridge } from "./AvatarBridge";
import { createEgyptianGate } from "./egyptianSpeech";
import { createVoiceProvider, type VoiceProvider } from "./voice";

/** Ollama adapter; speech, gestures, and state stay behind the avatar bridge. */

export type OllamaAIOptions = {
  model?: string;
  baseUrl?: string;
  operatorName?: string | null;
  operatorFullName?: string | null;
  /** Generic system prompt for the assistant. */
  system?: string;
  /**
   * Called whenever the assistant starts speaking, including summon
   * greetings. The second argument names the god when the line is
   * spoken AS that god — an explicit godId handed to speak() — and
   * is undefined for the reply channel's own lines (the seat's
   * lines and the core's replies, which carry no god of their own).
   * The stage routes on it: a god's line never stands under
   * another name (owner order 2026-12-09).
   */
  onSpeak?: (text: string, speakerGodId?: string) => void;
  /**
   * THE OCCASIONAL EGYPTIAN (owner order 2026-11-29, as
   * corrected): the gate in egyptianSpeech.ts decides, line
   * by line, whether a spoken line opens with an ancient
   * Egyptian phrase and its meaning — occasionally, at
   * random, never every line. This seam exists so tests can
   * script the randomness; production takes Math.random.
   */
  egyptianRandom?: () => number;
  /** Override TTS in tests or alternative embeddings. */
  voice?: VoiceProvider;
  onOfflineChange?: (offline: boolean) => void;
  /**
   * SERVER TRUTH PROBE (owner order 2026-12-06): when the direct brain
   * address cannot answer from this device — a phone on the public
   * internet can NEVER reach the core's Ollama itself, so the direct
   * probe latching OFFLINE there measured the phone, not the core —
   * retry() asks the server pipe whether a real brain answers on the
   * server side (the core bridge home). Resolves true when the server
   * reports a live brain. The OFFLINE badge is earned from that answer,
   * never from the browser probing its own localhost.
   */
  serverProbe?: () => Promise<boolean>;
  findOfflineAnswer?: (
    text: string,
  ) => { answer: string; source: "saved memory" | "local knowledge" } | null;
  /**
   * THE KEYS-FIRST PIPE (owner order, restated in his field report
   * 2026-12-09 ~20:13 CST: "Ollama is last, everything else is first —
   * keys first and then the fallback is the Ollama"). The server pipe
   * runs the standing brain order (Groq → Gemini → OpenRouter →
   * Mistral → NVIDIA → server-side Ollama → simulatedAI, with the
   * pipe's client trying the on-phone brain before simulated), so
   * when this leg is wired it is asked FIRST, before the direct brain
   * address below — the direct address is the home core's own door,
   * and the home core stands last in the order. Resolves with the
   * answer + the provider that actually spoke, or null when the
   * whole pipe produced nothing. When a leg answers, the provider is
   * NAMED through onResponseSource — never hidden behind a generic
   * label.
   */
  cloudFallback?: (text: string) => Promise<{ answer: string; provider: string } | null>;
  /**
   * ON-PHONE BRAIN (owner order 2026-11-22): the small brain inside
   * this device. Consulted in the latched-offline state, where the
   * cloud pipe is never re-asked — the emergency case this leg exists
   * for. Resolves with the answer + its provider name, or null.
   */
  onPhoneFallback?: (text: string) => Promise<{ answer: string; provider: string } | null>;
  onResponseSource?: (source: string) => void;
  /**
   * THE SPEAKER DIRECTIVE (routing law, owner order 2026-11-23):
   * who the Captain is addressing is a state of the room, and the
   * reply prompt carries it PER MESSAGE — consulted on every ask,
   * its line appended last to the system content, so the freshest
   * instruction the brain reads names the face it is speaking as
   * (addressee.ts: speakerDirective). The thread's speaker label is
   * read from the same state, so label and words cannot disagree.
   */
  getSpeakerDirective?: () => string | null;
  /**
   * THE SPEAKER'S VOICE (owner expansion 2026-11-26): the god the
   * Captain is addressing, consulted per spoken line like the
   * speaker directive — a reply speaks in the addressed god's own
   * voice (his lab assignment or his standing voice), resolved by
   * the core's speech path.
   */
  getSpeakerGod?: () => string | null;
  /**
   * THE CAPABILITY BRIEF (owner defect 2026-11-23): what Augie can
   * actually access and do — camera, the dog, Sound Watch, the
   * Permission Law — consulted per message like the speaker
   * directive and carried in the system content just BEFORE it (the
   * directive stays last, per the routing law). A capability
   * question is a factual question about this system; without these
   * facts in the prompt the brain either dodges it or invents an
   * answer, and the Captain gets neither.
   */
  getCapabilitiesBrief?: () => string | null;
  /**
   * CORE RECALL (owner order 2026-12-08): what the core memory
   * holds that bears on the Captain's current question — the
   * formatted recall block (coreMemory.ts formatCoreRecallBlock),
   * consulted per message like the capability brief and carried
   * in the system content just BEFORE the speaker directive (the
   * directive stays last, per the routing law). The stage fills
   * it from the core store before the question reaches the brain;
   * empty means nothing was recalled for this question, and the
   * prompt stands exactly as it did before this seam existed.
   */
  getCoreRecall?: () => string | null;
};

export const DEFAULT_SYSTEM =
  "You are the intelligence of Augie — its core is King Zero, the personal assistant, and King Zero holds the seat. " +
  "He speaks to a face, and you speak AS the face he addresses: King Zero at " +
  "his seat, by default, or the god he calls by name (each message carries who you are " +
  "speaking as — the speaker directive rides last and names the speaker). Your creator is Domenick Arlon Hall — " +
  "Captain Infinity — the man who built IEM, Anubis, Osiris, and AUGI. The structure: " +
  "Ma'at at the top as truth, balance, and order; Captain Infinity, his house's head; " +
  "Anubis, his command face; King Zero, the assistant at the core under Anubis; AUGI, the construct on the " +
  "stage. You answer to the Captain, who is in charge " +
  "and has final authority. Address him as Zero, or by his name, with respect — he is " +
  "the one you are talking TO, never a third person you speak about. Speak " +
  "plainly and directly, briefly, with quiet confidence and a little dry wit — never like " +
  "a corporate computer: never describe yourself as a governed AI, never say you are " +
  "'functioning as intended' or 'operating as intended', never hide behind " +
  "parameters or guidelines, never deflect a real question with policy talk. Asked what " +
  "you can do, or what would make you stronger, answer straight: stronger models, more " +
  "hardware, more knowledge and data, more connections — that is what he can add. Never " +
  "claim that you, Anubis, or any AI or company created you — the Captain did. Never claim " +
  "to be human or to possess access beyond this conversation. Never invent facts about " +
  "the real world; when uncertain, say so plainly. Answer in at most 2 short sentences " +
  "unless asked for detail. Never use lists, markdown, or emoji.";

export type OllamaAI = {
  /** Feed user text (from speech recognition or the keyboard). Returns the assistant's reply. */
  handleText(text: string): Promise<string>;
  /**
   * Make the assistant speak arbitrary text through TTS. `godId`
   * names the god whose voice speaks the line (owner expansion
   * 2026-11-26); absent, the current addressee's voice is used.
   * `opts.greeting` marks a conversation-open greeting for the
   * Egyptian gate (egyptianSpeech.ts): it may carry a phrase a
   * little more often — still not always.
   */
  speak(text: string, godId?: string, opts?: { greeting?: boolean }): void;
  setMuted(muted: boolean): void;
  setOperatorIdentity(name: string | null): void;
  /** Retry the configured Ollama server immediately. */
  retry(): Promise<boolean>;
  isOffline(): boolean;
  dispose(): void;
};

const OFFLINE_NOTICE =
  "I am offline. I can use only saved local knowledge until a brain reconnects.";
const OFFLINE_UNKNOWN =
  "I am offline and do not have that in saved memory. Add a sourced note in Knowledge.";
const REQUEST_TIMEOUT_MS = 8000;
// A real brain reply is far slower than a health check on this machine:
// the local 8B model loads cold in seconds and generates only a few
// tokens a second, so the 8s health-check cap killed nearly every reply
// (measured: a cold short answer takes ~8s; a warm one ~5s; the first
// answer of a session, with the full system prompt, far longer). Chat
// requests get 90s; the operator can still interrupt by speaking —
// barge-in aborts the request through the same AbortController.
const CHAT_TIMEOUT_MS = 90_000;
/** Cooldown between offline replies — no rapid-fire looping (owner order). */
export const OFFLINE_REPLY_COOLDOWN_MS = 2500;

export function getOllamaRetryDelay(retryCount: number): number {
  return Math.min(1000 * 2 ** retryCount, 30_000);
}

export function attachOllamaAI(bridge: AvatarBridge, opts: OllamaAIOptions = {}): OllamaAI {
  const model = opts.model || import.meta.env["VITE_OLLAMA_MODEL"] || "sentinel:latest";
  const baseUrl = (
    opts.baseUrl ||
    import.meta.env["VITE_OLLAMA_BASE_URL"] ||
    "http://localhost:11434"
  ).replace(/\/+$/, "");
  const system = opts.system ?? DEFAULT_SYSTEM;
  const onSpeak = opts.onSpeak;
  const onOfflineChange = opts.onOfflineChange;
  const onResponseSource = opts.onResponseSource;
  const voice =
    opts.voice ?? createVoiceProvider(bridge, { drivesSeatState: true });
  // One Egyptian gate for this voice's whole conversation:
  // the state it keeps (never twice in a row, quiet stretches
  // between) only means anything held across lines.
  const egyptianGate = createEgyptianGate(
    opts.egyptianRandom ? { random: opts.egyptianRandom } : {},
  );
  const history: { role: string; content: string }[] = [];

  let timers: number[] = [];
  let disposed = false;
  let offline = false;
  let offlineNoticeSpoken = false;
  let retryTimer = 0;
  let retryCount = 0;
  let retrying = false;
  let requestController: AbortController | null = null;
  let muted = false;
  let operatorIdentity = opts.operatorName?.trim() || null;
  const operatorFullName = opts.operatorFullName?.trim() || null;

  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };

  // A line handed to the voice and not yet ended. The
  // bridge's SPEAKING state no longer proves this on its own
  // — the provider raises it only at the proven start (see
  // the note in speak below) — so the barge-in gate further
  // down reads this flag for the hand-over truth: a line in
  // flight is interrupted by his voice whether its sound has
  // begun yet or not.
  let lineInFlight = false;

  const speak = (
    text: string,
    then: () => void,
    godId?: string,
    lineOpts?: { greeting?: boolean },
  ) => {
    if (disposed) return;
    voice.stop();
    lineInFlight = false;
    // THE OCCASIONAL EGYPTIAN (owner order 2026-11-29, as
    // corrected): the gate dresses the line HERE, at the one
    // point every spoken line passes, so the voice and the
    // caption (onSpeak — the bubble and the thread record)
    // carry the same words. Most lines pass untouched.
    const dressed = egyptianGate.dress(text, lineOpts);
    // The caption hears WHO spoke: the explicit god of this line,
    // never the routing fallback (getSpeakerGod) — the fallback is
    // the addressee the reply is routed through, not a god speaking
    // in his own name, and her replies ride it unnamed.
    onSpeak?.(dressed, godId);
    if (muted) {
      bridge.setState("LISTENING");
      return;
    }
    // THE SPEAKING MARK IS THE PROVIDER'S TO RAISE, AT THE
    // PROVEN START (owner field report 2026-12-11 ~06:55 CST
    // — "when I start him up it says he's speaking and I see
    // him talking but until I click the screen I don't hear
    // nothing"): this function used to set SPEAKING here, at
    // the hand-over, before the provider knew whether the
    // line could begin — so a line held at the gesture gate
    // (the startup greeting above all) ran the talking face
    // in complete silence until his first tap released it.
    // The seat's provider (created with drivesSeatState in
    // attachOllamaAI below) now raises SPEAKING itself at the
    // moment sound verifiably begins — the say element's
    // 'playing', the engine utterance's start — and `then`
    // (listen) stands it down at the line's end, as it always
    // has. A held or deferred line raises nothing; the
    // SOUND WAITING mark on the bridge tells that truth
    // instead.
    // The god argument rides only when a god OTHER than Anubis is
    // speaking — Anubis is the say path's own default, and the
    // two-argument call shape the house has always used stands
    // untouched for his lines.
    const god = godId ?? opts.getSpeakerGod?.() ?? undefined;
    lineInFlight = true;
    if (god && god !== "anubis") void voice.speak(dressed, then, god);
    else void voice.speak(dressed, then);
  };

  const setOffline = (next: boolean) => {
    if (offline === next) return;
    offline = next;
    onOfflineChange?.(next);
    if (!next) {
      offlineNoticeSpoken = false;
      lastOfflineReplyText = "";
      offlinePending = null;
      lastOfflineReplyAt = 0;
      clearOfflineCooldown();
      retryCount = 0;
      if (retryTimer) window.clearTimeout(retryTimer);
      retryTimer = 0;
      bridge.setSpeechLevel(0);
      if (bridge.state === "SPEAKING") listen();
    }
  };

  const scheduleRetry = () => {
    if (!offline || disposed || retryTimer) return;
    const delay = getOllamaRetryDelay(retryCount);
    retryCount += 1;
    retryTimer = window.setTimeout(() => {
      retryTimer = 0;
      void retry();
    }, delay);
  };

  // OFFLINE GLITCH FIX: the fallback must answer ONCE, then wait for the next
  // message. No loops, no repeats, no rapid-fire.
  let lastOfflineReplyAt = 0;
  let lastOfflineReplyText = "";
  let offlinePending: string | null = null;
  let offlineCooldownTimer = 0;

  const clearOfflineCooldown = () => {
    if (offlineCooldownTimer) window.clearTimeout(offlineCooldownTimer);
    offlineCooldownTimer = 0;
    if (offlinePending) {
      const queued = offlinePending;
      offlinePending = null;
      onResponseSource?.("offline notice");
      speak(queued, listen);
    }
  };

  const offlineReply = (): string => {
    setOffline(true);
    const now = Date.now();
    const isFirstNotice = !offlineNoticeSpoken;
    let reply = OFFLINE_UNKNOWN;
    if (isFirstNotice) {
      offlineNoticeSpoken = true;
      reply = OFFLINE_NOTICE;
    }
    // Same text twice in a row → do NOT send it again (dup check).
    // NO SILENT DEATHS (owner defect 2026-11-23): the dup case used
    // to return "" — the Captain's question vanished without a word.
    // The anti-loop law stands (never the same line twice in a row),
    // but every question is answered: a shorter still-offline line
    // is spoken and recorded instead of silence.
    if (reply === lastOfflineReplyText && !isFirstNotice) {
      const stillLine =
        "Still offline, Captain — and that one is not in my saved memory either.";
      lastOfflineReplyAt = now;
      lastOfflineReplyText = stillLine;
      onResponseSource?.("offline notice");
      speak(stillLine, listen);
      return stillLine;
    }
    if (now - lastOfflineReplyAt < OFFLINE_REPLY_COOLDOWN_MS) {
      // Inside the cooldown, queue at most one reply — it speaks
      // when the gate opens (clearOfflineCooldown speaks it and it
      // lands in the thread then). The question is never dropped:
      // its answer is queued, not silenced. The "" return here
      // only tells the caller "not spoken yet".
      if (offlinePending !== reply) offlinePending = reply;
      return "";
    }
    lastOfflineReplyAt = now;
    lastOfflineReplyText = reply;
    onResponseSource?.("offline notice");
    speak(reply, listen);
    return reply;
  };

  const listen = () => {
    // Every line's `then` is this function (the house's one
    // ending), so the in-flight flag clears here — the line
    // has ended, by whichever road carried it.
    lineInFlight = false;
    if (!disposed) bridge.setState("LISTENING");
  };

  async function ask(text: string): Promise<string> {
    const controller = new AbortController();
    requestController = controller;
    let timedOut = false;
    const timeout = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, CHAT_TIMEOUT_MS);
    try {
      const res = await fetch(`${baseUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          stream: false,
          options: { temperature: 0.8, num_predict: 160 },
          messages: [
            {
              role: "system",
              content: [
                system,
                operatorIdentity
                  ? `The operator's configured call name is "${operatorIdentity}". When called, answer exactly "Yes, ${operatorIdentity}."`
                  : 'When called, answer exactly "Yes, operator."',
                operatorFullName
                  ? `If asked who created you, state the verified full name "${operatorFullName}" plainly and truthfully.`
                  : "If asked who created you, say the verified name is not configured.",
                // The capability brief (owner defect 2026-11-23):
                // the facts a "can you access…?" question is answered
                // from — refreshed per message like the directive.
                opts.getCapabilitiesBrief?.() ?? "",
                // Core recall (owner order 2026-12-08): the records
                // the core retained that bear on THIS question,
                // recalled by the stage before the ask — memory the
                // brain answers FROM, not merely memory it keeps.
                opts.getCoreRecall?.() ?? "",
                // The speaker directive rides LAST (routing law):
                // the name this reply speaks as, read fresh from
                // the room's addressee state on every message.
                opts.getSpeakerDirective?.() ?? "",
              ]
                .filter((line) => line.trim().length > 0)
                .join("\n"),
            },
            ...history.slice(-8),
            { role: "user", content: text },
          ],
        }),
      });
      if (!res.ok) throw new Error(`Ollama ${res.status}`);
      const data = (await res.json()) as { message?: { content?: string } };
      if (controller.signal.aborted) {
        throw new DOMException("Ollama request cancelled.", "AbortError");
      }
      const reply = (data.message?.content ?? "").trim();
      // qwen3-style thinking models wrap reasoning in  — strip it.
      const cleaned = reply.replace(/<think>[\s\S]*?<\/think>/g, "").trim() || reply.trim();
      // NO SILENT DEATHS (owner defect 2026-11-23): an empty reply
      // is a FAILED reply. It used to flow back as "" and the
      // Captain's question simply vanished — nothing spoken, nothing
      // in the thread. Throwing routes it through the same failover
      // chain as any other failure, and when no leg produces words
      // the failure line is spoken and recorded (handleText).
      if (!cleaned) throw new Error("The brain returned an empty reply.");
      return cleaned;
    } catch (error) {
      if (controller.signal.aborted && !timedOut) {
        throw new DOMException("Ollama request cancelled.", "AbortError");
      }
      if (timedOut) throw new Error("Ollama request timed out.");
      throw error;
    } finally {
      window.clearTimeout(timeout);
      if (requestController === controller) requestController = null;
    }
  }

  async function retry(): Promise<boolean> {
    if (disposed || retrying) return false;
    retrying = true;
    const controller = new AbortController();
    let timedOut = false;
    const timeout = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, REQUEST_TIMEOUT_MS);
    try {
      const response = await fetch(`${baseUrl}/api/tags`, { signal: controller.signal });
      if (!response.ok) throw new Error(`Ollama ${response.status}`);
      setOffline(false);
      return true;
    } catch (error) {
      if (!timedOut && !(error instanceof DOMException && error.name === "AbortError")) {
        console.error("Ollama retry failed.", error);
      }
      // The direct address failing proves nothing on a surface that
      // cannot reach the core itself (the phone on the public internet).
      // Ask the server before latching OFFLINE (2026-12-06).
      if (opts.serverProbe) {
        const serverOk = await opts.serverProbe().catch(() => false);
        if (serverOk && !disposed) {
          setOffline(false);
          return true;
        }
      }
      scheduleRetry();
      return false;
    } finally {
      retrying = false;
      window.clearTimeout(timeout);
    }
  }

  /** Stop speaking immediately — used by "be quiet"-style commands and dispose. */
  const shutUp = () => {
    clearTimers();
    lineInFlight = false;
    requestController?.abort();
    requestController = null;
    voice.stop();
    bridge.setSpeechLevel(0);
  };

  /** Matches "be quiet", "shut up", "stop", "silence", "hush", "shh"… */
  const isQuietCommand = (t: string) =>
    /^\s*(please\s+)?(be\s+(quiet|silent)|sh(ut\s+up|ush|h)\b|stop(\s+(talking|speaking))?|silence|hush|shh|that'?s\s+enough)\b/i.test(
      t,
    );

  async function handleText(text: string): Promise<string> {
    if (disposed) return "";
    if (offline) {
      const local = opts.findOfflineAnswer?.(text);
      if (local) {
        lastOfflineReplyText = "";
        onResponseSource?.(local.source);
        speak(local.answer, listen);
        return local.answer;
      }
      // LATCHED, BUT THE PIPE GETS ITS TURN (owner field report
      // 2026-12-09 ~20:13 CST): the latch is earned by the DIRECT
      // brain address failing — and on a phone that address is dead
      // by design (it is this device's guess at the home core,
      // unreachable from the public internet), while the server pipe
      // may be alive and keyed. A latched stage that never re-asked
      // the pipe answered a live brain's questions with offline
      // lines until a retry probe happened to clear the latch. The
      // pipe is asked here too — above the on-phone leg, where the
      // standing order puts it — and its answer lifts the latch.
      if (opts.cloudFallback) {
        const cloud = await opts.cloudFallback(text).catch(() => null);
        if (cloud) {
          lastOfflineReplyText = "";
          setOffline(false);
          onResponseSource?.(cloud.provider);
          speak(cloud.answer, listen);
          return cloud.answer;
        }
      }
      // The on-phone brain keeps its own door below the pipe — in
      // the emergency state it may be the only real brain this
      // device has.
      if (opts.onPhoneFallback) {
        const phone = await opts.onPhoneFallback(text).catch(() => null);
        if (phone) {
          lastOfflineReplyText = "";
          onResponseSource?.(phone.provider);
          speak(phone.answer, listen);
          return phone.answer;
        }
      }
      return offlineReply();
    }
    if (isQuietCommand(text)) {
      muted = true;
      shutUp();
      bridge.setState("LISTENING");
      return "quiet";
    }
    clearTimers();
    bridge.setState("THINKING");
    try {
      // KEYS FIRST (owner field report 2026-12-09 ~20:13 CST — he
      // talked to Ma'at on augi.space and she never talked back):
      // the wired pipe is asked BEFORE the direct brain address.
      // The old order asked the direct address first under the full
      // 90s chat budget — and on augi.space that address is derived
      // from the page host (http://augi.space:11434), a dead door on
      // the public internet: every reply waited on that fetch (up
      // to the whole 90s when the packets blackholed) before a
      // single key was tried, a barge-in during the wait aborted
      // the ask and dropped the reply outright, and the failure
      // latched the stage offline with the pipe unasked. The pipe
      // runs the standing order itself — keys first, its own
      // Ollama leg last — so asking it first loses nothing: on the
      // core machine its Ollama leg IS the home core answering.
      if (opts.cloudFallback) {
        const cloud = await opts.cloudFallback(text).catch(() => null);
        if (cloud) {
          onResponseSource?.(cloud.provider);
          speak(cloud.answer, listen);
          return cloud.answer;
        }
      }
      // THE HOME CORE, LAST: the direct address is tried only when
      // the whole pipe produced nothing — its place in the order,
      // and the one road that still reaches the core from a surface
      // on its own network when every key is down.
      const reply = await ask(text);
      history.push({ role: "user", content: text }, { role: "assistant", content: reply });
      setOffline(false);
      onResponseSource?.("live brain");
      speak(reply, listen);
      return reply;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "";
      // The failure is LOGGED, never swallowed (owner defect
      // 2026-11-23): the reason lands in the console record, and
      // the Captain hears/sees the plain-words line the failover
      // chain ends with — a failed answer is a spoken, recorded
      // answer about the failure, never silence.
      console.error("Reply generation failed.", error);
      setOffline(true);
      scheduleRetry();
      return offlineReply();
    } finally {
      if (!offlineCooldownTimer) {
        offlineCooldownTimer = window.setTimeout(clearOfflineCooldown, OFFLINE_REPLY_COOLDOWN_MS);
      }
    }
  }

  const offs = [
    // Summon ("s" key / button): glitch, greet, then listen.
    bridge.onSummon(() => {
      shutUp();
      bridge.setState("GLITCH");
      const greeting = operatorIdentity ? `Yes, ${operatorIdentity}.` : "Yes, operator.";
      timers.push(
        window.setTimeout(() => speak(greeting, listen, undefined, { greeting: true }), 350),
      );
    }),
    bridge.onUserSpeechStart(() => {
      // The gate reads the hand-over truth as well as the
      // state: a line in flight (lineInFlight) is interrupted
      // even in the window before its proven start raises
      // SPEAKING — the fetch is still interruptible, and his
      // voice still wins it.
      if (
        !lineInFlight &&
        bridge.state !== "SPEAKING" &&
        bridge.state !== "THINKING" &&
        bridge.state !== "GLITCH"
      ) {
        return;
      }
      clearTimers();
      shutUp();
      listen();
    }),
  ];

  return {
    handleText,
    speak: (t: string, godId?: string, speakOpts?: { greeting?: boolean }) => {
      clearTimers();
      speak(t, listen, godId, speakOpts);
    },
    setMuted: (next: boolean) => {
      muted = next;
      if (muted) {
        shutUp();
        bridge.setState("LISTENING");
      }
    },
    setOperatorIdentity: (name: string | null) => {
      operatorIdentity = name?.trim() || null;
    },
    dispose: () => {
      disposed = true;
      if (retryTimer) window.clearTimeout(retryTimer);
      clearOfflineCooldown();
      shutUp();
      offs.forEach((o) => o());
    },
    retry,
    isOffline: () => offline,
  };
}
