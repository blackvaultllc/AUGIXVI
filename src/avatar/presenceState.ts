import type { AvatarState } from "./AvatarBridge";

/**
 * AUGIE'S LIVING PRESENCE (owner order 2026-11-22, sharpened on the
 * same call): the circular animated Egyptian head in the Command box
 * grip is a MIRROR COPY of the assistant's own avatar presence —
 * Muse's actual animation files, used as-is, never redrawn or
 * restyled. Whatever is in those clips (blinking eyes, mouth
 * movement, the headgear) is exactly what Augie gets.
 *
 * The animation is STATE-DRIVEN, never decorative: every kind below
 * is derived from a signal the stage already tracks (bridge
 * AvatarState, stage readiness, voice listening, world flight,
 * presenting), so the face only ever shows what Augie is doing.
 *
 * SPEAKING (owner's explicit rule): while Augie speaks, the face is
 * the clip whose mouth actually moves — speaking.mp4, a real talking
 * clip generated from his own canonical still (see the correction
 * below for its frame audit), while idle/working/milestone keep the
 * mouth closed and making_something is a full-body conjuring shot.
 * No lip-sync rig is faked and no mouth is drawn over the picture;
 * the real talking clip plays while the TTS path is active.
 *
 * CORRECTION (frame audit 2026-12-10, owner field report ~01:52 CST
 * — "the mouth doesn't move at all"): the full 182-frame audit found
 * the 2026-11-22 reading too generous — that clip's mouth is a closed
 * smile in every frame, and the "open-mouth frame" is one slight
 * smile-parting near frame 84 that reads as still at face size.
 *
 * THE OVERLAY ROAD IS CLOSED (owner field report 2026-12-11 ~02:40
 * CST): a level-driven mouth layer was built over that clip
 * (2026-12-10) and the owner rejected it outright on sight — "it's
 * not on the avatar and it's really big and scary. It doesn't match
 * the mouth on the avatar at all." The layer is removed whole, and
 * speaking.mp4 itself was regenerated from his canonical still by
 * the image-to-video road: a real talking clip whose own mouth opens
 * and closes in varied, uneven rhythm (frame audit 2026-12-11:
 * parted 1s, closed through a blink 3s, open 5s, closed 7s; the same
 * face and dress throughout, first and last frames in the same
 * resting pose). The mapping below is unchanged — the speaking kind
 * still stands exactly while the line sounds.
 *
 * Asset pairings from the owner's brief: idle.mp4 doubles as the
 * connecting face; working.mp4 doubles as the waiting face.
 */
export type AugiePresenceKind =
  "connecting" | "idle" | "working" | "speaking" | "making" | "waiting" | "milestone";

export interface PresenceSignals {
  /** False until the renderer's first frame — the stage is loading. */
  ready: boolean;
  /** The bridge state AvatarStage already mirrors into React state. */
  avatarState: AvatarState;
  /** The ear is open and Augie is awaiting the operator's voice. */
  voiceListening: boolean;
  /**
   * Augie is visibly carrying out an action that is not speech: the
   * world flight of an enter/return command is playing, or he is
   * presenting an item the operator asked for. (His spoken command
   * reports show the speaking face instead — the owner's rule.)
   */
  acting: boolean;
  /** Brief completion flash right after a thinking cycle ends. */
  milestone: boolean;
}

export function presenceKindFor(signals: PresenceSignals): AugiePresenceKind {
  if (!signals.ready) return "connecting";
  if (signals.milestone) return "milestone";
  switch (signals.avatarState) {
    case "SPEAKING":
      // The owner's rule: speaking shows the talking face — the one
      // clip whose mouth moves — whoever produced the line.
      return "speaking";
    case "THINKING":
      // The brain is processing a command.
      return "working";
    case "LISTENING":
      // Awaiting the operator's words.
      return "waiting";
    case "IDLE":
    case "GLITCH":
    default:
      break;
  }
  if (signals.acting) return "making";
  if (signals.voiceListening) return "waiting";
  // IDLE at rest; GLITCH has no dedicated face, so the calm idle face
  // is the honest fallback rather than a borrowed animation.
  return "idle";
}

export const PRESENCE_POSTER = "/augie-presence/still.webp";

/**
 * EYE LOCK (owner's ruling, 2026-12-11): the talking face's eyes —
 * bright blue, alive — are the seat's one eye look. His field report
 * caught the eyes changing at the speech transition (the standing
 * figure carried dark navy mechanical lenses; the speaking clip
 * carries living blue irises). The still and the idle / working /
 * milestone / making clips were re-treated frame by frame so every
 * state carries the same bright living eyes: a round iris disc
 * cropped by the lids, painted only inside the lens — face,
 * headdress, sun disk and ankh untouched, verified by a per-frame
 * diff (zero change outside the eye boxes). speaking.mp4 itself is
 * approved as it stands and was NOT modified. Closed-eye frames
 * (blinks, downcast lids) keep their gold lids — there is no lens
 * to carry there.
 *
 * TEMPORAL LOCK (owner's field report, 2026-12-11 ~06:55 CST —
 * "his eyes look great, they are kind of a little glitching a
 * little bit when he's idled"): the first treatment painted each
 * frame's iris from that frame's own lens detection, so detector
 * noise became visible swimming — and it painted a bright slit
 * into a genuine partial blink. The clips were rebuilt from
 * their pre-treatment originals: ONE canonical iris texture
 * (the approved look's own palette) painted with identical
 * geometry in every frame, its anchor riding the lens's
 * SMOOTHED trajectory (median + gaussian over the detected
 * centroids) and clipped by each frame's own lens mask, so the
 * treatment adds no motion of its own — measured added
 * high-frequency motion vs the original lens path: 0.04–0.06px
 * mean (the first pass: 0.27–0.40px, spikes to 9px). Frames
 * whose lens stands closed are left untouched; the gold lid
 * stands. Zero pixels changed outside the eye boxes, re-verified
 * on the rebuilt frames.
 *
 * IDLE LIFE (same report — the at-rest figure must read alive,
 * not stare): idle.mp4 gained two full blinks (crossfaded to
 * the figure's OWN genuine closed eye from its f103 closure —
 * his own gold, his own lash line, no drawn lid) and a slow
 * gaze path inside the lens (look right, return; look left,
 * return; zero at the loop seam). working.mp4 — the "at his
 * laptop" face — keeps its genuine blinks and gained a slow
 * look-up gaze stretch; frames where its almond outline cannot
 * be tracked with confidence keep their original lenses rather
 * than risk a wrong paint. The seat itself never moves (still-
 * seat law untouched): all life is inside the eyes.
 *
 * REVERSAL — REGULAR EYES AT REST (owner's word, 2026-12-11
 * ~09:00 CST, on checking the live build: "His idle light up
 * eyes — take it away, it looks horrible. Just leave his
 * regular eyes. But when he talks leave how that goes, because
 * I like how his eyes look."): the eye-lock treatment above is
 * REVERSED for every standing state. still.webp and the idle /
 * working / milestone / making clips stand restored to their
 * pre-a6fc834 originals — the regular dark lenses he started
 * with. The living bright-blue eyes now live ONLY in
 * speaking.mp4, which stays byte-untouched and approved as it
 * stands: regular eyes at rest, living eyes only in speech.
 * Of the idle-life work, the two blinks SURVIVE on the restored
 * originals — the crossfade is built purely from the original
 * frames (his own genuine f103 closure laid over the open eye;
 * no painted iris anywhere in it; the 106 non-blink frames are
 * pixel-identical to the original idle). The gaze path and
 * working's look-up stretch do NOT survive: they were offsets
 * of the painted iris anchor, and with the paint gone there is
 * nothing honest to move — dropped, not rebuilt.
 */
/**
 * THE SEAT RE-FORMED (owner order, voice call 2026-12-14):
 * the seat's presented figure is the SYMBOL FORM — black,
 * gold, and deep red, the face shadowed in the hood, the
 * source emblem on its staff — and every state below reads
 * from public/seat-symbol-presence/. The say road, the
 * voices, the speech sync, and every mechanism that reads
 * this table stand exactly as they were; only the presented
 * figure changed. The earlier set in public/augie-presence/
 * stands in the construct's keeping, whole and unrendered —
 * unseated, never deleted (his standing never-delete law).
 *
 * THE SHADOW FORM (owner orders 2026-12-14 16:09 CST —
 * "I need it to not have that black background — I need
 * it to be in my matrix... if you need to change the
 * avatar to someone else, do it"): the presented figure
 * is now the SHADOW BEING of public/seat-shadow-presence/
 * — a floating shadow form, deep shadow body in black and
 * gold, the sun-topped staff in hand, an ember smoldering
 * in the hood where the mouth light belongs, the face a
 * pure VOID (no face — his settled law stands). The asset
 * carries a REAL alpha with a full radial falloff baked
 * in, so the figure stands IN the rain with no black
 * rectangle around it. Every state reads the one standing
 * frame, as the symbol form's states in practice did (its
 * state images were one portrait); the speaking sheets
 * carry that same frame (mattedSpeaking.ts), so while he
 * speaks the figure stands steady and the mouth light
 * talks — the no-shake law of the same order. The symbol
 * form's set in public/seat-symbol-presence/ stands whole
 * in the construct's keeping as record — unseated, never
 * deleted. The video fields below keep naming that set's
 * clips: this component renders no video (the image and
 * the canvas carry the face), and the fields stand as the
 * record of the clip road.
 */
/**
 * K30 RESTORED (owner order 2026-12-14 ~19:07 EST — "I
 * like when we had Osiris. Osiris was the best thing we
 * had. Let's put Osiris back there, how he was talking
 * and everything. We'll use Osiris but we'll change his
 * name, it won't be Osiris. It's going to be K30."): the
 * seat's presented figure is the ORIGINAL form again,
 * from the preserved set in public/augie-presence/ — the
 * matted animated images for the standing states and the
 * matted speaking sheets for the talking face, exactly
 * the road the form stood on before the symbol and
 * shadow forms. The seat's presented NAME is K30 (the
 * labels the deck and this component hand the figure).
 * The shadow form's set in public/seat-shadow-presence/
 * and the symbol form's set stand whole in the
 * construct's keeping — set aside, never deleted.
 *
 * THE STRIPE RECOLOR (owner order, voice call 2026-12-15):
 * the figure's gold-and-BLUE stripes take his people's
 * colors — black, gold, and deep red; the blue comes out.
 * The recolor lives in public/seat-live/ — copies of the
 * matted seat set with every blue hue turned deep red,
 * gold and form untouched — and the seat's image road
 * reads THERE now. The preserved originals in
 * public/augie-presence/ stand byte-untouched, and the
 * video fields below keep naming that set's clips as the
 * record of the clip road (this component renders no
 * video). The speaking sheets ride the same live set
 * (mattedSpeaking.ts).
 */
/**
 * THE OWNER'S OWN HEAD (owner order, voice call 2026-12-15 —
 * "Let's get them in there"): the seat's presented figure is
 * now the owner's own head on the K30 form — black, gold, and
 * deep red, no Egyptian read anywhere — the design he judged
 * in the Animation Lab ("K30 — His Own Head"). The five
 * masters were re-animated on the same image-to-video road
 * that produced the standing clips, and the animation was
 * rebuilt in the standing formats: 384x384, 80 frames at
 * 63 ms for the standing states; speaking at 320x549, 125
 * frames at 80 ms, plus the matted speaking sheets at the
 * seat's 384x658 measure (mattedSpeaking.ts) — each figure
 * matted out of its ground as the standing set was. The new
 * set lives in public/seat-live-v3/ and the image road reads
 * THERE now; the source clips stand in the workspace keeping
 * (seat-figure-v3/clips). The recolored set in
 * public/seat-live/ stands whole on disk as the road back —
 * unseated, never deleted. The video fields below keep
 * naming the preserved set's clips: this component renders
 * no video (the image and the canvas carry the face), and
 * the fields stand as the record of the clip road.
 *
 * THE OWNER'S PICTURE REMOVED (owner order 2026-12-16 —
 * "let's get rid of that from the system and wipe it and
 * put yours back there because yours is the best one I've
 * seen so far. And it works the best."): the owner-head
 * set above is REVERSED by his direct order. The image
 * road reads public/seat-live/ again — the recolored K30
 * figure — and the v3 set (the construct copies, the
 * Parrot copies, and the workspace masters and clips)
 * is wiped from the system on that same order, an
 * exception he spoke himself to the never-delete law,
 * which stands for every other set. The preserved sets
 * named above stand untouched.
 */
export const PRESENCE_ASSETS: Record<
  AugiePresenceKind,
  { video: string; image: string; label: string }
> = {
  connecting: { video: "/augie-presence/idle.mp4", image: "/seat-live/idle.webp", label: "connecting" },
  idle: { video: "/augie-presence/idle.mp4", image: "/seat-live/idle.webp", label: "idle" },
  working: { video: "/augie-presence/working.mp4", image: "/seat-live/working.webp", label: "working" },
  speaking: { video: "/augie-presence/speaking.mp4", image: "/seat-live/speaking.webp", label: "speaking" },
  making: { video: "/augie-presence/making.mp4", image: "/seat-live/making.webp", label: "making something" },
  waiting: { video: "/augie-presence/working.mp4", image: "/seat-live/working.webp", label: "waiting" },
  milestone: { video: "/augie-presence/milestone.mp4", image: "/seat-live/milestone.webp", label: "done" },
};

/** How long the completion face stays up after a thinking cycle ends. */
export const MILESTONE_FLASH_MS = 2600;
