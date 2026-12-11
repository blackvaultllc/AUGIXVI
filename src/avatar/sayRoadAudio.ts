/**
 * THE SAY ROAD'S OWN STAGE — ONE ELEMENT, ONE CONTEXT, PRIMED
 * AT HIS FIRST TOUCH ANYWHERE (owner field report 2026-12-11
 * ~06:55 CST — "Osiris only speaks when I click in his text
 * box... when I start him up it says he's speaking and I see
 * him talking but until I click the screen I don't hear
 * nothing").
 *
 * The root the earlier primes never reached: every prime before
 * this one warmed a THROWAWAY — a warm-up AudioContext created
 * and closed inside the gesture, a silent synthesis utterance —
 * while the say road itself played each line through a FRESH
 * AudioContext (born suspended, its resume raced and often
 * lost) and a FRESH audio element no gesture had ever touched.
 * On his phone a browser grants programmatic sound to the
 * exact surfaces a gesture has blessed; the road's own surfaces
 * were never among them, so a line the page initiated — the
 * startup greeting above all — ran its speaking state in
 * silence until some later tap (in practice, the tap into the
 * text box before his next message) happened to carry a line
 * through.
 *
 * The law now: the say road owns ONE element and ONE context
 * for the document's life. A primer stands from this module's
 * first load — the root route imports it, so it stands on the
 * LANDING GATE, before the sign-in, before the stage exists —
 * and his first pointer or key press ANYWHERE in the standing
 * flow (the gate taps and sign-in taps he already makes)
 * primes the road's exact path: the shared context is resumed
 * inside the gesture, and the shared element plays twenty
 * milliseconds of silence inside the gesture, which is the
 * blessing a phone browser asks of the very element later
 * lines will sound through. From then on every say-road line —
 * the greeting included — plays through surfaces already
 * proven inside a touch of his. The primer never stands down:
 * a context a phone interruption suspends again is re-resumed
 * by the next touch, at the cost of one guarded no-op per tap.
 *
 * Nothing here speaks a word: the prime is silence, the
 * element is muted while it plays, and the line lifecycle
 * (which element state a line may touch) stays in voice.ts,
 * which marks the element busy while a line rides it so a
 * mid-line tap's prime never reaches into a sounding line.
 */

const SILENT_WAV =
  "data:audio/wav;base64,UklGRmQBAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YUABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==";

let sharedElement: HTMLAudioElement | null = null;
let sharedElementCtor: typeof Audio | null = null;
let sharedContext: AudioContext | null = null;
let sharedContextCtor: typeof AudioContext | null = null;
let elementBlessed = false;
let elementBusy = false;

/**
 * The say road's one element. Cached against the surface's
 * current Audio constructor: a surface that swaps the
 * constructor (a test's stub, an embed's shim) gets its own
 * element, never a stranger's.
 */
export function sayRoadElement(): HTMLAudioElement | null {
  try {
    const ctor = globalThis.Audio;
    if (typeof ctor !== "function") return null;
    if (sharedElement && sharedElementCtor === ctor) return sharedElement;
    sharedElement = new ctor();
    sharedElementCtor = ctor;
    elementBlessed = false;
    return sharedElement;
  } catch {
    return null;
  }
}

/** The say road's one context — same caching law as the element. */
export function sayRoadContext(): AudioContext | null {
  try {
    const ctor = (
      globalThis as { AudioContext?: typeof AudioContext }
    ).AudioContext;
    if (typeof ctor !== "function") return null;
    if (sharedContext && sharedContextCtor === ctor) return sharedContext;
    sharedContext = new ctor();
    sharedContextCtor = ctor;
    return sharedContext;
  } catch {
    return null;
  }
}

/** True once a gesture has verifiably begun silence on the shared element. */
export function sayRoadElementBlessed(): boolean {
  return elementBlessed;
}

/**
 * The shared element, for a line to ride — but only once it
 * stands BLESSED. An unblessed shared element has no gift a
 * fresh element lacks, and the road's standing shape (a fresh
 * element per line, the gate holding page-initiated lines
 * until the first touch) governs until the blessing lands:
 * the first touch primes the shared element, the flush that
 * rides that same touch may still take a fresh element under
 * the gesture's own activation, and every line after rides
 * the blessed one.
 */
export function blessedSayRoadElement(): HTMLAudioElement | null {
  if (!elementBlessed) return null;
  return sharedElement;
}

/**
 * voice.ts marks the shared element busy for the length of a
 * line that rides it: a tap landing mid-line primes the
 * context only — it never pauses, mutes, or re-sources the
 * element a voice is sounding through.
 */
export function setSayRoadElementBusy(busy: boolean): void {
  elementBusy = busy;
}

/**
 * Prime the say road's exact path inside the caller's gesture:
 * resume the shared context, and — until it stands blessed —
 * begin the silent file on the shared element itself. Every
 * failure is swallowed: a prime that cannot land costs the
 * gesture nothing, and the next touch tries again.
 */
export function primeSayRoadAudio(): void {
  try {
    const context = sayRoadContext();
    if (context && context.state !== "running") {
      void context.resume().catch(() => undefined);
    }
  } catch {
    /* no WebAudio on this surface — the element prime still applies */
  }
  try {
    if (elementBusy || elementBlessed) return;
    const element = sayRoadElement();
    if (!element) return;
    if (!element.paused && !element.ended) return;
    element.muted = true;
    element.src = SILENT_WAV;
    const attempt = element.play() as unknown;
    if (attempt && typeof (attempt as { then?: unknown }).then === "function") {
      (attempt as Promise<void>).then(
        () => {
          elementBlessed = true;
          try {
            element.pause();
            element.removeAttribute("src");
            element.load();
          } catch {
            /* the blessing stands even if the reset shrugs */
          }
          element.muted = false;
        },
        () => {
          // Refused: the blessing did not land. Unmute at once —
          // a later line must never inherit the prime's mute —
          // and let the next gesture try again.
          element.muted = false;
        },
      );
    } else {
      // An engine whose play() returns no promise (the jsdom
      // shape): nothing verifiable happened; leave the flag
      // standing down and the element unmuted.
      element.muted = false;
    }
  } catch {
    /* priming must never cost the gesture that carried it */
  }
}

// THE PRIMER STANDS FROM FIRST LOAD (the root route imports
// this module): the landing gate is the first screen of his
// standing flow, and its taps — and the sign-in's after them —
// are the touches that prime the road, long before the stage
// or its voice provider exist. Registered once per document;
// the handlers are guarded no-ops once the road stands primed.
try {
  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("pointerdown", primeSayRoadAudio);
    window.addEventListener("keydown", primeSayRoadAudio);
  }
} catch {
  /* a surface that refuses listeners primes through the provider's unlock instead */
}
