/**
 * SOUND FOR THE COMMAND (owner order 2026-12-14 ~16:25 CST,
 * on the live call: "If the radar picks up anything, I need
 * sound effects in my construct area, for my whole command.
 * If it does pick up something, I hear sound. I need to
 * hear these alerts — they help me correlate to look at the
 * screen at a specific time, if needed. A sound for
 * notifications.").
 *
 * Three classes, three sounds, tellable apart by ear, all
 * synthesized here with WebAudio — no audio assets:
 *
 * - RADAR PICKUP — a soft rising ping: a sine tone sweeping
 *   740 → 1180 Hz over 0.22 s, gentle attack, clean decay.
 *   It rises the way a contact rises out of the sweep.
 * - GATE / SECURITY EVENT — a low knock, twice: two short
 *   196 Hz triangle pulses, 0.09 s each, 0.13 s apart — a
 *   muted knock on the door, felt more than heard.
 * - NOTIFICATION — a single soft bell: a 660 Hz sine with a
 *   half-second exponential decay, quiet and round.
 *
 * REAL EVENTS ONLY, by the order's own law: the sounds fire
 * from the deck's real sources — a NEW standing warning on
 * the radar (the stage's warnings, the same strings the
 * disc draws as blips), a NEW knock or grade in the gate
 * logs the deck already reads (getGateLog / getStoplightLog,
 * operator-verified), a NEW entry in the deck's inbox
 * (getNotifications). Nothing fires on a timer; labeled
 * simulation never reaches this module, so it stays silent.
 * One sound per event: the tracker deduplicates by event
 * id, and the first read of each source is a silent
 * BASELINE — what already stands when the deck opens makes
 * no sound; only what arrives after does.
 *
 * THE MUTE LAW: the construct's standing sound level — the
 * speech volume of record (speechVoice.ts, persisted on
 * this device, the level his Settings carry) — governs
 * every alert. At zero the alerts are silent, everywhere;
 * above zero they sound at a modest share of it. ARMING:
 * the sounds ride the say road's one AudioContext
 * (sayRoadAudio.ts), which the first touch anywhere primes;
 * before that prime, or while the context stands suspended,
 * a sound simply does not play — the browser's autoplay
 * law, the same engagement that arms the gate voice.
 */
import { sayRoadContext } from "./sayRoadAudio";
import { loadSpeechVolume, speechAudioGain } from "./speechVoice";

export type DeckAlertClass = "radar" | "gate" | "notification";

export interface DeckAlertSoundSpec {
  /** The oscillators of the sound, in order. */
  tones: { type: OscillatorType; from: number; to: number; at: number; dur: number }[];
  /** Peak gain of the sound, before the master level. */
  peak: number;
}

export const DECK_ALERT_SOUNDS: Record<DeckAlertClass, DeckAlertSoundSpec> = {
  radar: {
    tones: [{ type: "sine", from: 740, to: 1180, at: 0, dur: 0.22 }],
    peak: 0.22,
  },
  gate: {
    tones: [
      { type: "triangle", from: 196, to: 196, at: 0, dur: 0.09 },
      { type: "triangle", from: 196, to: 196, at: 0.13, dur: 0.09 },
    ],
    peak: 0.3,
  },
  notification: {
    tones: [{ type: "sine", from: 660, to: 660, at: 0, dur: 0.5 }],
    peak: 0.18,
  },
};

/**
 * The dedupe + baseline tracker. One instance lives for the
 * deck's session: each source's first observation is its
 * baseline (recorded, silent); every later observation
 * returns only the ids never seen, and records them, so an
 * event sounds exactly once, however often it is re-read.
 */
export class DeckAlertTracker {
  private seen: Record<DeckAlertClass, Set<string>> = {
    radar: new Set(),
    gate: new Set(),
    notification: new Set(),
  };
  private baselined: Record<DeckAlertClass, boolean> = {
    radar: false,
    gate: false,
    notification: false,
  };

  /** Observe a source's current ids; returns the NEW ones
   *  (empty on the baseline read). */
  observe(alertClass: DeckAlertClass, ids: readonly string[]): string[] {
    const known = this.seen[alertClass];
    if (!this.baselined[alertClass]) {
      for (const id of ids) known.add(id);
      this.baselined[alertClass] = true;
      return [];
    }
    const fresh: string[] = [];
    for (const id of ids) {
      if (!known.has(id)) {
        known.add(id);
        fresh.push(id);
      }
    }
    return fresh;
  }
}

/** The gate knock's id — the knock carries no id of its own,
 *  so its time, method, path, and source stand as one. */
export function gateKnockId(knock: {
  ts: string;
  method: string;
  path: string;
  ip: string;
}): string {
  return `${knock.ts}|${knock.method}|${knock.path}|${knock.ip}`;
}

/** The snapshot grade's id — its snapshot, account, and time. */
export function stoplightEntryId(entry: {
  at: number;
  account: string;
  snapshotId: string;
}): string {
  return `${entry.at}|${entry.account}|${entry.snapshotId}`;
}

/**
 * Play one alert sound. Returns whether it sounded: false
 * when the master level is zero (muted), when the say
 * road's context is not primed and running (not yet armed),
 * or when WebAudio is unavailable. Never throws.
 */
export function playDeckAlert(
  alertClass: DeckAlertClass,
  context: AudioContext | null = sayRoadContext(),
): boolean {
  try {
    const master = speechAudioGain(loadSpeechVolume());
    if (master <= 0) return false;
    if (!context || context.state !== "running") return false;
    const spec = DECK_ALERT_SOUNDS[alertClass];
    const now = context.currentTime;
    for (const tone of spec.tones) {
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = tone.type;
      const start = now + tone.at;
      osc.frequency.setValueAtTime(tone.from, start);
      if (tone.to !== tone.from) {
        osc.frequency.exponentialRampToValueAtTime(tone.to, start + tone.dur);
      }
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(spec.peak * master, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + tone.dur);
      osc.connect(gain).connect(context.destination);
      osc.start(start);
      osc.stop(start + tone.dur + 0.05);
    }
    return true;
  } catch {
    return false;
  }
}
