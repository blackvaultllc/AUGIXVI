import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { OsirisSeatMedallion } from "@/avatar/OsirisSeatMedallion";
import { godVoiceSpec } from "@/avatar/voiceSettings";

/**
 * OSIRIS IN THE SEAT — THE RESTORATION (owner ruling, voice
 * call 2026-12-09 ~21:15 CST, executing his conditional
 * ruling of ~20:22 the same evening): he saw the animated
 * Ma'at figure and rejected it outright — "No I don't like
 * it at all" — then gave the word: "Osiris." His seat is
 * the form that stood before Ma'at took it: the AugiePresence
 * figure and its state system in the seat's standing
 * furniture, his bar (Message Osiris), no ring, no gold box,
 * no plate. Ma'at is not deleted — she stands in her place
 * in the system; her medallion, presence, and animated
 * figure stand in the codebase unrendered from this stage
 * (maat-seat.test.tsx keeps their pins).
 *
 * THE AUDIO (his added order in the same breath — "Make
 * sure you fix the audio"): his lines ride the seat's one
 * voice provider — the verified-start, deferral, and SOUND
 * WAITING law of voice.ts, pinned for every seat line in
 * voice.test.ts — and the seat's unaddressed lines carry
 * HIS god id to the say path, so the core resolves his own
 * Voice Lab assignment. The pins below hold the seat-side
 * half of that road: his assignment exists, the say path
 * passes a non-default god id through untouched, and the
 * stage wires the seat's id in.
 */

const stageSource = readFileSync(
  path.join(process.cwd(), "src/avatar/AvatarStage.tsx"),
  "utf8",
);
const ollamaSource = readFileSync(
  path.join(process.cwd(), "src/avatar/ollamaAI.ts"),
  "utf8",
);

function renderSeat() {
  return renderToStaticMarkup(
    <OsirisSeatMedallion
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
    />,
  );
}

describe("Osiris's seat medallion — his figure, his bar, his name treatment", () => {
  it("stands under his own root class in the seat's dress", () => {
    const html = renderSeat();
    expect(html).toContain("osiris-medallion osiris-seat-medallion");
    expect(html).not.toContain("maat-medallion");
  });

  it("his figure is AugiePresence — his own clips and still, caption suppressed", () => {
    const html = renderSeat();
    // THE MATTED FIGURE (owner order 2026-12-11 ~10:00 CST):
    // his face in the seat is his own matted image now — the
    // still-poster form this pin used to read died with the
    // video element; the law it guards (his figure, his
    // assets, never Ma'at's) stands unchanged. K30 RESTORED
    // (owner order 2026-12-14 ~19:07 EST): the matted image
    // is the original form's own idle face again.
    // THE STRIPE RECOLOR (owner order, voice call
    // 2026-12-15): the seat's preload names the LIVE set —
    // the recolored copies under /seat-live/; the preserved
    // matted originals stand byte-untouched on their paths.
    // THE OWNER'S OWN HEAD (owner order, voice call
    // 2026-12-15): the live set is now the owner-head set
    // under /seat-live-v3/; the recolored set stands whole
    // on disk as the road back.
    expect(html).toContain("/seat-live-v3/idle.webp");
    expect(html).not.toContain("/maat-presence");
    expect(html).not.toContain("maat-animated");
    expect(html).not.toContain("Truth, Balance, Order");
  });

  it("his bar is his: the field and the send key name Osiris", () => {
    const html = renderSeat();
    expect(html).toContain('placeholder="Message the Seat"');
    expect(html).toContain('aria-label="Message the Seat"');
    expect(html).not.toContain("Message Ma'at");
  });

  it("his face tap turns the chat to him — his version's labels", () => {
    const html = renderSeat();
    // The labels name THE SEAT (the seat's presented name
    // is K30, owner order 2026-12-14 ~19:07 EST — never
    // "Osiris" as the seat's name).
    expect(html).toContain('aria-label="Talk to the Seat — turn the chat to the Seat"');
    expect(html).toContain('title="The Seat — tap to turn the chat to the Seat"');
  });

  it("his menu's Speak up switch names HIS suggestions — label, aria, and title in one voice (2026-12-10)", () => {
    // The Ma'at-era copy read "her suggestions" on the
    // visible label while its own aria-label already read
    // "his" — the seat-relative label follows the seat
    // holder, as the voice cluster's does.
    const html = renderToStaticMarkup(
      <OsirisSeatMedallion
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
        toolsOpen
        onToggleInitiative={() => undefined}
      />,
    );
    expect(html).toContain("Speak up — his suggestions");
    expect(html).toContain("He may speak up with a suggestion");
    expect(html).not.toContain("her suggestions");
    expect(html).not.toContain("She may speak up");
  });

  it("no plate stands in his seat, and no bubble either — the voice-first law carried over", () => {
    const html = renderSeat();
    expect(html).not.toContain("__plate");
    expect(html).not.toContain("osiris-medallion__speech");
    const seatSource = readFileSync(
      path.join(process.cwd(), "src/avatar/OsirisSeatMedallion.tsx"),
      "utf8",
    );
    expect(seatSource).not.toContain("line?: string");
    expect(seatSource).toContain("<AugiePresence");
    expect(seatSource).not.toContain("<MaatPresence");
  });

  it("the seat's layout stands in the fix sheet under his root class (§69)", () => {
    const fixSheet = readFileSync(
      path.join(process.cwd(), "src/avatar/stage-fix-round.css"),
      "utf8",
    );
    expect(fixSheet).toContain(".avatar-stage .stage-osiris-center .osiris-seat-medallion");
  });
});

describe("the seat's audio road — his voice, his id, the standing voice law", () => {
  it("his Voice Lab assignment stands: danny-low at 0.95, a man's voice", () => {
    const spec = godVoiceSpec("osiris");
    expect(spec).not.toBeNull();
    expect(spec?.voiceId).toBe("danny-low");
    expect(spec?.pitchFactor).toBe(0.95);
    expect(spec?.gender).toBe("male");
    expect(spec?.note).toContain("the still voice of the core");
  });

  it("the say path passes a non-default god id to the voice untouched — his id reaches his voice", () => {
    // ollamaAI.speak: the god of the line rides voice.speak
    // whenever it is not the say path's own default (anubis).
    expect(ollamaSource).toContain(
      'if (god && god !== "anubis") void voice.speak(dressed, then, god);',
    );
  });

  it("the stage's speaker-god seam resolves the seat's id for unaddressed lines", () => {
    expect(stageSource).toContain(
      'addresseeExplicitRef.current ? addresseeRef.current : "osiris"',
    );
  });

  it("his entry greeting rides the same seam — spoken with no explicit god, it takes the seat's id", () => {
    expect(stageSource).toContain(
      "ai.speak(OSIRIS_ENTRY_GREETING, undefined, { greeting: true })",
    );
  });

  it("the voice law his lines ride is the shared provider's — verified start, deferral, SOUND WAITING", () => {
    // The law itself is pinned end-to-end in voice.test.ts
    // (the gesture gate, the silent acceptance, the unproven
    // engine). These pins hold that the seat's provider IS
    // that provider: the brain speaks through createVoiceProvider
    // and the bridge carries the SOUND WAITING mark.
    const voiceSource = readFileSync(
      path.join(process.cwd(), "src/avatar/voice.ts"),
      "utf8",
    );
    expect(voiceSource).toContain("enginePrimed");
    expect(voiceSource).toContain("setSoundWaiting");
    expect(ollamaSource).toContain("createVoiceProvider");
  });
});
