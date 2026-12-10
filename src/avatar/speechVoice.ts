/**
 * THE GODS' VOICE (owner order 2026-11-22): the gods who speak on
 * this stage are MEN, and they speak in a man's voice — the deeper
 * BRITISH browser voice is the standing default, kept unless the
 * Captain changes it. A female voice is used only when the speaker
 * is actually female. The browser's out-of-the-box default (so
 * often a woman's voice) is never left to decide for them.
 *
 * LOUDNESS (same order): he could not hear the voice on his phone
 * with the phone's own volume at maximum. The utterance volume sits
 * at its maximum by default, and the app's own audio paths (Piper /
 * ElevenLabs playback) run through a gain stage turned up past
 * unity. His level lives in the Settings tab ("Voice volume") —
 * visible, his to set, never buried — and persists like the other
 * interface preferences.
 *
 * Pure selection logic over plain voice descriptors, so the pick is
 * unit-testable without a browser (avatar rules discipline).
 */

export type SpeechGender = "male" | "female";

/** The gain applied to app-generated speech audio at full volume. */
export const SPEECH_AUDIO_GAIN = 1.5;

export const SPEECH_VOLUME_KEY = "augi.avatar.speech-volume.v1";

function clamp01(value: unknown): number {
  const numeric =
    typeof value === "number" && Number.isFinite(value) ? value : 1;
  return Math.min(1, Math.max(0, numeric));
}

/** His speech level, 0..1. Default is FULL — the order is louder. */
export function loadSpeechVolume(
  storage?: Pick<Storage, "getItem">,
): number {
  try {
    const raw = (storage ?? globalThis.localStorage)?.getItem(
      SPEECH_VOLUME_KEY,
    );
    if (raw == null) return 1;
    return clamp01(Number.parseFloat(raw));
  } catch {
    return 1;
  }
}

export function saveSpeechVolume(
  volume: number,
  storage?: Pick<Storage, "setItem">,
): void {
  try {
    (storage ?? globalThis.localStorage)?.setItem(
      SPEECH_VOLUME_KEY,
      String(clamp01(volume)),
    );
  } catch {
    /* a preference that cannot save must never break the stage */
  }
}

/** Gain for the app audio paths at a given volume level. */
export function speechAudioGain(volume: number = loadSpeechVolume()): number {
  return clamp01(volume) * SPEECH_AUDIO_GAIN;
}

type VoiceLike = Pick<SpeechSynthesisVoice, "name" | "lang"> & {
  voiceURI?: string;
};

/**
 * A VOICE'S QUALITY TIER (owner field report 2026-12-09 ~22:07
 * CST — "the voice of Osiris sounds too robotic"): on Apple
 * devices the SAME named voice ships in grades, and the grade
 * rides the voiceURI — com.apple.voice.compact.* is the small
 * robotic build every device carries by default, .enhanced.*
 * and .premium.* are the full voices a device downloads. The
 * name alone cannot tell them apart ("Daniel" is both), so a
 * pick that reads only names takes whichever namesake the list
 * puts first — on his phone, the compact one. The tier reads
 * name and voiceURI together: premium 3, enhanced / neural /
 * natural 2, unmarked (a standard full voice) 1, compact 0.
 */
export type SpeechVoiceQuality = 0 | 1 | 2 | 3;

export function speechVoiceQuality(voice: VoiceLike): SpeechVoiceQuality {
  const id = `${voice.name} ${voice.voiceURI ?? ""}`.toLowerCase();
  if (id.includes("premium")) return 3;
  if (id.includes("enhanced") || id.includes("neural") || id.includes("natural")) return 2;
  if (id.includes("compact")) return 0;
  return 1;
}

/**
 * THE PICK, ON THE RECORD (owner field report 2026-12-09
 * ~23:08 CST — the voice STILL robotic after the tier
 * ladder): three passes reasoned about the pick from the
 * code; none could see the device the line actually spoke
 * on. So the pick now stands in a small record the voice
 * status cluster reads back to him: the last line's picked
 * voice (name + quality tier) and how many voices the
 * engine offered when it was picked. A null name is the
 * honest shape of "no pick — the engine's own default
 * spoke": an empty offered list, or the verified-start
 * retry in voice.ts, which rides the default by law and
 * overwrites this record itself. Removal is one step:
 * delete this record, its note in configureSpeechUtterance
 * and in voice.ts, and the cluster's readout rows.
 */
export interface SpeechVoicePickRecord {
  name: string | null;
  voiceURI: string | null;
  tier: SpeechVoiceQuality | null;
  offered: number;
}

let lastSpeechVoicePick: SpeechVoicePickRecord | null = null;

export function noteSpeechVoicePick(record: SpeechVoicePickRecord | null): void {
  lastSpeechVoicePick = record;
  // The route record follows the road actually taken: an
  // engine pick means the last line rode the phone engine.
  lastVoiceRoute = record
    ? {
        kind: "engine",
        name: record.name,
        voiceURI: record.voiceURI,
        tier: record.tier,
        offered: record.offered,
      }
    : null;
}

export function speechVoicePickRecord(): SpeechVoicePickRecord | null {
  return lastSpeechVoicePick;
}

/**
 * THE SAY ROAD'S PICK (owner order 2026-12-10 — the neural
 * voice road): when a line rides /api/say's generated audio
 * instead of the phone engine, the record names THAT road —
 * the readout must never credit the engine for a line the
 * neural voice spoke, nor the reverse. The record carries the
 * endpoint's voice name and its short label ("Ryan").
 */
export interface SayRoadPickRecord {
  voice: string;
  label: string;
}

let lastSayRoadPick: SayRoadPickRecord | null = null;

/** "en-GB-RyanNeural" → "Ryan" — the name the readout speaks. */
export function neuralVoiceLabel(voice: string): string {
  const tail = voice.split("-").filter(Boolean).pop() ?? voice;
  return tail.replace(/Neural$/i, "") || voice;
}

export function noteSayRoadPick(voice: string): void {
  lastSayRoadPick = { voice, label: neuralVoiceLabel(voice) };
  lastVoiceRoute = { kind: "say", voice, label: lastSayRoadPick.label };
}

export function sayRoadPickRecord(): SayRoadPickRecord | null {
  return lastSayRoadPick;
}

/**
 * THE ROAD THE LAST LINE ACTUALLY TOOK: the say road's neural
 * voice, or the phone engine's pick — whichever spoke most
 * recently, overwritten by every line on either road (the two
 * note functions above are the only writers). The voice status
 * cluster reads this for its Voice pick row, so the row names
 * the road, not just a voice: "Say road · Ryan (neural)" or
 * "Phone engine · Daniel · compact".
 */
export type VoiceRouteRecord =
  | { kind: "say"; voice: string; label: string }
  | {
      kind: "engine";
      name: string | null;
      voiceURI: string | null;
      tier: SpeechVoiceQuality | null;
      offered: number;
    };

let lastVoiceRoute: VoiceRouteRecord | null = null;

export function voiceRouteRecord(): VoiceRouteRecord | null {
  return lastVoiceRoute;
}

const TIER_WORDS: Record<SpeechVoiceQuality, string> = {
  0: "compact",
  1: "standard",
  2: "enhanced",
  3: "premium",
};

export function speechVoiceTierWord(tier: SpeechVoiceQuality): string {
  return TIER_WORDS[tier];
}

const FEMALE_NAME_HINTS = [
  "female",
  "zira",
  "samantha",
  "victoria",
  "karen",
  "moira",
  "tessa",
  "fiona",
  "serena",
  "kate",
  "hazel",
  "susan",
  "sonia",
  "libby",
  "aria",
  "jenny",
  "joana",
  "catherine",
  "allison",
  "ava",
  "emma",
];

const MALE_NAME_HINTS = [
  "male",
  "daniel",
  "george",
  "ryan",
  "arthur",
  "brian",
  "david",
  "james",
  "alex",
  "fred",
  "thomas",
  "christopher",
  "richard",
  "guy",
  "stefan",
  "mark",
];

function nameHints(name: string, hints: string[]): boolean {
  const lower = name.toLowerCase();
  return hints.some((hint) => lower.includes(hint));
}

function isFemaleVoice(voice: VoiceLike): boolean {
  // "female" is checked before "male" on purpose: the word
  // "female" contains "male", and a woman's voice must never be
  // picked for a god.
  return nameHints(voice.name, FEMALE_NAME_HINTS);
}

function isMaleVoice(voice: VoiceLike): boolean {
  if (isFemaleVoice(voice)) return false;
  return nameHints(voice.name, MALE_NAME_HINTS);
}

function isBritish(voice: VoiceLike): boolean {
  const lang = voice.lang.toLowerCase().replace("_", "-");
  return (
    lang.startsWith("en-gb") ||
    voice.name.toLowerCase().includes("uk english") ||
    voice.name.toLowerCase().includes("united kingdom")
  );
}

function isEnglish(voice: VoiceLike): boolean {
  return voice.lang.toLowerCase().replace("_", "-").startsWith("en");
}

/** The best voice in one rung of the ladder: highest quality
 *  tier wins; ties keep the list's own order. */
function bestInClass<T extends VoiceLike>(
  voices: readonly T[],
  match: (voice: T) => boolean,
): T | null {
  let best: T | null = null;
  for (const voice of voices) {
    if (!match(voice)) continue;
    if (best === null || speechVoiceQuality(voice) > speechVoiceQuality(best)) {
      best = voice;
    }
  }
  return best;
}

/**
 * Pick the standing voice for a speaker. For the gods (male): the
 * deeper British man's voice first. A voice KNOWN to be a man's
 * (its name says so) outranks a British voice whose name gives
 * no gender away (owner order 2026-11-27 ~23:03 CST, phone fix
 * pass 7 — he heard "a robotic woman voice" on his phone: an
 * unknown-gender British voice can BE a woman's, and a god is
 * never handed a woman's voice on a guess). The unknown-gender
 * British voice still stands above any remaining voice, and the
 * British default stands last, because its tone is the deeper
 * one he chose. For a female speaker: a woman's voice or none —
 * never a man's.
 *
 * QUALITY RIDES THE LADDER (owner field report 2026-12-09
 * ~22:07 CST — "too robotic"): within every rung the highest
 * quality tier wins, so an enhanced namesake beats its compact
 * twin; and a COMPACT voice is excluded from the pool entirely
 * whenever any usable voice of a higher tier exists for this
 * speaker — the compact build is never the pick while a better
 * voice stands on the device. Compact voices are used only
 * when they are all the device offers this speaker. The pick
 * reads only the list it is handed, and configureSpeechUtterance
 * hands it the engine's list read fresh at speak time — a
 * voice not present on the device is never picked.
 */
export function pickSpeechVoice<T extends VoiceLike>(
  voices: readonly T[],
  gender: SpeechGender = "male",
): T | null {
  const usable =
    gender === "female"
      ? voices.filter((v) => isFemaleVoice(v))
      : voices.filter((v) => !isFemaleVoice(v));
  const betterExists = usable.some((v) => speechVoiceQuality(v) > 0);
  const pool = betterExists
    ? voices.filter((v) => speechVoiceQuality(v) > 0)
    : voices;
  if (gender === "female") {
    return (
      bestInClass(pool, (v) => isBritish(v) && isFemaleVoice(v)) ??
      bestInClass(pool, (v) => isEnglish(v) && isFemaleVoice(v)) ??
      bestInClass(pool, (v) => isFemaleVoice(v)) ??
      null
    );
  }
  return (
    bestInClass(pool, (v) => isBritish(v) && isMaleVoice(v)) ??
    bestInClass(pool, (v) => isEnglish(v) && isMaleVoice(v)) ??
    bestInClass(pool, (v) => isBritish(v) && !isFemaleVoice(v)) ??
    bestInClass(pool, (v) => isMaleVoice(v)) ??
    bestInClass(pool, (v) => isBritish(v)) ??
    null
  );
}

let voiceCache: SpeechSynthesisVoice[] = [];

/** The browser's voice list, cached once the engine publishes it. */
export function currentSpeechVoices(): SpeechSynthesisVoice[] {
  try {
    const list = globalThis.speechSynthesis?.getVoices?.() ?? [];
    if (list.length) voiceCache = [...list];
  } catch {
    /* keep whatever the cache already holds */
  }
  return voiceCache;
}

/**
 * Warm the voice list early: engines publish their voices
 * asynchronously, and a first speak that asks too early gets an
 * empty list and falls back to the browser default — the exact
 * failure this module exists to prevent.
 */
export function warmSpeechVoices(): void {
  void currentSpeechVoices();
  try {
    globalThis.speechSynthesis?.addEventListener?.("voiceschanged", () => {
      void currentSpeechVoices();
    });
  } catch {
    /* older engines have no such event; speak-time reads still work */
  }
}

/**
 * Set an utterance up as a god's speech: the picked voice for the
 * speaker's gender, the deeper pitch for the gods, and his volume
 * level (full by default). Safe on any engine — where no matching
 * voice exists, pitch and volume still carry the order.
 */
export function configureSpeechUtterance(
  utterance: SpeechSynthesisUtterance,
  options: { gender?: SpeechGender; volume?: number } = {},
): void {
  const gender = options.gender ?? "male";
  utterance.volume = clamp01(options.volume ?? loadSpeechVolume());
  // The pick is made from the engine's list read FRESH at
  // speak time (currentSpeechVoices re-reads getVoices on
  // every call): only a voice actually present on this device
  // can be picked, never a name remembered from an earlier
  // list — a picked-but-absent voice is itself a road to the
  // robotic fallback (owner field report 2026-12-09 ~22:07).
  const voices = currentSpeechVoices();
  const picked = pickSpeechVoice(voices, gender);
  if (picked) utterance.voice = picked;
  // The pick goes on the record (see SpeechVoicePickRecord):
  // the cluster's readout names this exact voice and tier.
  noteSpeechVoicePick({
    name: picked?.name ?? null,
    voiceURI: picked?.voiceURI ?? null,
    tier: picked ? speechVoiceQuality(picked) : null,
    offered: voices.length,
  });
  if (gender === "female") {
    utterance.rate = 0.95;
    utterance.pitch = 1;
    return;
  }
  // DEEPER (owner order 2026-11-27 ~23:03 CST, phone fix pass 7):
  // "Change his voice to a deep male voice. It sounds like a
  // robotic woman voice." The male pitch stepped 0.8 → 0.6 — the
  // deep end of the band the speech engines honor — so even
  // where the picked voice is the device's own, a god's line
  // lands deep and male, never at the neutral 1.0 the robotic
  // default speaks at.
  // ONE STEP DEEPER (owner order 2026-11-28 ~01:19 CST): he
  // heard the 0.6 voice — "almost there" — and ordered it one
  // step deeper still: 0.6 → 0.5. The rate stands at 0.95,
  // untouched, so the step is pitch alone.
  // THE DEPTH IS QUALITY-AWARE NOW (owner field report
  // 2026-12-09 ~22:07 CST — "too robotic"): the 0.5 was tuned
  // against the voice the pick USED to land on — on his phone
  // the compact build, whose thin sound needed forcing down,
  // and the forcing is itself half the robotic artifact (a
  // pitch-shifted compact voice is the most mechanical sound
  // the engine makes). A full voice is already deep in its own
  // register: an enhanced or premium pick carries the depth at
  // 0.8 with a slower, stiller rate (0.92) and stays a man's
  // natural voice; a standard pick keeps the standing 0.5; a
  // compact pick — only ever chosen when nothing better
  // stands on the device — is shifted less (0.6), so the
  // fallback he may still hear is as little forced as the
  // depth allows. With no pick at all the standing character
  // (0.5 / 0.95) stands untouched.
  const quality = picked ? speechVoiceQuality(picked) : null;
  if (quality !== null && quality >= 2) {
    utterance.rate = 0.92;
    utterance.pitch = 0.8;
  } else if (quality === 0) {
    utterance.rate = 0.95;
    utterance.pitch = 0.6;
  } else {
    utterance.rate = 0.95;
    utterance.pitch = 0.5;
  }
}
