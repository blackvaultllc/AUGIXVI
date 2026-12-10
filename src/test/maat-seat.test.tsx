import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MaatPresence, MAAT_ACTIONS } from "@/avatar/MaatPresence";
import { MaatAnimatedFigure } from "@/avatar/MaatAnimatedFigure";
import { MaatMedallion } from "@/avatar/MaatMedallion";
import { CalledGodPopUp } from "@/avatar/CalledGodPopUp";

/**
 * THE LIVE SWAP (owner order, voice call 2026-12-08) seated
 * Ma'at in the medallion seat — her figure, her clips, her
 * plate, her bar — and stood Osiris ON CALL. THE
 * RESTORATION (owner ruling, voice call 2026-12-09 ~21:15
 * CST) retired her from the seat: Osiris holds it again
 * (osiris-seat.test.tsx carries the seat's pins), and her
 * figure, her animated rendition, her medallion, and her
 * records stand in the codebase whole — the describes below
 * keep pinning HER components exactly as they stand, and
 * her daughter's side, which never changed.
 */

const stageSource = readFileSync(
  path.join(process.cwd(), "src/avatar/AvatarStage.tsx"),
  "utf8",
);
const learnerSource = readFileSync(
  path.join(process.cwd(), "src/avatar/learner/LearnerHome.tsx"),
  "utf8",
);

describe("Ma'at's presence — the animated figure, the standing state mapping", () => {
  it("on open she wakes: the animated figure stands in the waking pose first", () => {
    // THE ANIMATED RULING (owner, voice call 2026-12-09
    // ~20:35 CST — "Not working let's do animated"): his
    // seat's figure is the drawn animated rendition now —
    // one SVG, poses by transition, no clip under her.
    const html = renderToStaticMarkup(
      <MaatPresence ready avatarState="IDLE" voiceListening={false} acting={false} captioned={false} />,
    );
    expect(html).toContain('data-figure="maat-animated"');
    expect(html).toContain('data-pose="waking"');
    expect(html).toContain('data-presence="waking"');
    expect(html).toContain("Ma&#x27;at — Truth, Balance, Order");
    expect(html).not.toContain("<img");
    expect(html).not.toContain("/maat-presence/");
  });

  it("the working state is her working pose — the headphones she wears herself", () => {
    const html = renderToStaticMarkup(
      <MaatPresence ready avatarState="THINKING" voiceListening={false} acting={false} captioned={false} />,
    );
    expect(html).toContain('data-pose="working"');
    expect(html).toContain('data-presence="working"');
    // Her headphones stand in the figure, drawn on her.
    expect(html).toContain('data-part="headphones"');
    expect(html).toContain('data-part="laptop"');
    expect(html).not.toContain("/maat-presence/");
  });

  it("the speaking pose carries the moving mouth — and the seat maps SPEAKING to it", () => {
    // On open the wake stands first for every state but
    // work (the seat's standing law), so the speaking pose
    // is pinned at the figure herself, and the seat's
    // mapping at its source: the kind passes straight
    // through to the pose.
    const html = renderToStaticMarkup(<MaatAnimatedFigure pose="speaking" />);
    expect(html).toContain('data-pose="speaking"');
    expect(html).toContain("maf-mouth--open");
    const presenceSource = readFileSync(
      path.join(process.cwd(), "src/avatar/MaatPresence.tsx"),
      "utf8",
    );
    expect(presenceSource).toContain("const pose: MaatAnimatedPose = waking");
    expect(presenceSource).toContain(": kind;");
  });

  it("the waiting pose is the stenographer — headphones on, hands over the laptop", () => {
    // Typing follows his voice (owner order 2026-12-09
    // ~13:05 CST): the waiting kind — LISTENING with the
    // ear open — is this pose; with the ear shut the seat's
    // gate settles the same bridge state to her idle (the
    // verbatim gate is pinned in the medallion describe
    // below). The pose itself stands here at the figure.
    const html = renderToStaticMarkup(<MaatAnimatedFigure pose="waiting" />);
    expect(html).toContain('data-pose="waiting"');
    expect(html).toContain('data-part="headphones"');
    expect(html).toContain('data-part="laptop"');
    const figureCss = readFileSync(
      path.join(process.cwd(), "src/avatar/maat-animated.css"),
      "utf8",
    );
    expect(figureCss).toContain('[data-pose="waiting"] .maf-phones');
    expect(figureCss).toContain('[data-pose="working"] .maf-phones');
  });

  it("the making state is her making pose — the orb between her hands", () => {
    const html = renderToStaticMarkup(
      <MaatPresence ready avatarState="IDLE" voiceListening={false} acting captioned={false} />,
    );
    expect(html).toContain('data-pose="making"');
    expect(html).toContain('data-part="orb"');
  });

  it("working plays and settles in his seat — the gesture's beat, then the calm measure", () => {
    // Owner field report 2026-12-09: the headphones-on
    // gesture must not run at its fresh pace forever; after
    // its beat the settled measure carries her. The settle
    // timer and its hand-off to the figure stand in the
    // source; the clip loop it once named is gone.
    const presenceSource = readFileSync(
      path.join(process.cwd(), "src/avatar/MaatPresence.tsx"),
      "utf8",
    );
    expect(presenceSource).toContain("MAAT_WORKING_INTRO_MS");
    expect(presenceSource).toContain("settled={workKind && workSettled && !waking}");
    expect(presenceSource).not.toContain("MAAT_WORKING_LOOP");
    expect(presenceSource).not.toContain("/maat-presence/working-loop.webp");
    const figureSource = readFileSync(
      path.join(process.cwd(), "src/avatar/MaatAnimatedFigure.tsx"),
      "utf8",
    );
    expect(figureSource).toContain('data-settled={settled || undefined}');
  });

  it("his seat carries no clip dependency at all — her prepared set stands in the repo, unrendered", () => {
    // The realistic clips stay on disk untouched (the ruling
    // keeps them); her seat's source names none of them.
    // Her still is named only by her poster export.
    const presenceSource = readFileSync(
      path.join(process.cwd(), "src/avatar/MaatPresence.tsx"),
      "utf8",
    );
    for (const clip of ["idle", "waking", "working", "making", "milestone"]) {
      expect(presenceSource).not.toContain(`/maat-presence/${clip}.webp`);
    }
    expect(presenceSource).not.toContain("/maat-presence/action-");
    expect(presenceSource).toContain("/maat-presence/poster.png");
    // Her daughter's set stands in the same source, whole.
    for (const clip of ["idle", "waking", "working", "making", "milestone"]) {
      expect(presenceSource).toContain(`/maat-presence-first/${clip}.webp`);
    }
  });

  it("her seated actions are exactly the lab's WORKS set — wave, thumbs up, orb play", () => {
    // Read back from the Animation Lab's judgments 2026-12-08:
    // those three carry his WORKS verdict; the rest of the
    // lab's set stands unjudged and is not seated. The
    // animated figure performs them herself now — the set
    // carries no clip, only each performance's measure.
    expect(MAAT_ACTIONS.map((action) => action.id)).toEqual(["wave", "thumbs-up", "orb-play"]);
    for (const action of MAAT_ACTIONS) {
      expect(action.ms).toBeGreaterThan(0);
      expect(action).not.toHaveProperty("src");
    }
  });

  it("the first figure stands only where figure='first' asks for her — Khadija's seat", () => {
    const html = renderToStaticMarkup(
      <MaatPresence
        ready
        figure="first"
        avatarState="IDLE"
        voiceListening={false}
        acting={false}
        captioned={false}
      />,
    );
    expect(html).toContain("/maat-presence-first/waking.webp");
    expect(html).not.toContain("/maat-presence/action-");
    expect(html).not.toContain("maat-animated");
  });
});

describe("Ma'at's medallion — the seat's furniture in her name", () => {
  function renderSeat() {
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
      />,
    );
  }

  it("her name plate stands OFF her (owner order 2026-12-09): not in her seat — and since the restoration no stage plate stands at all; the §65 dress stands for her daughter's seat", () => {
    const html = renderSeat();
    expect(html).not.toContain("maat-medallion__plate");
    const stageSource = readFileSync(
      path.join(process.cwd(), "src/avatar/AvatarStage.tsx"),
      "utf8",
    );
    // His version's seat carries no plate: the stage mount of
    // her tenure stands down with her seat.
    expect(stageSource).not.toContain("maat-stage-plate");
    const styles = readFileSync(
      path.join(process.cwd(), "src/styles.css"),
      "utf8",
    );
    // The shared plate dress stands — Khadija's seat wears it.
    expect(styles).toContain(".maat-medallion__plate");
  });

  it("her bar is hers: the field and the send key name Ma'at", () => {
    const html = renderSeat();
    expect(html).toContain('placeholder="Message Ma&#x27;at"');
    expect(html).toContain('aria-label="Message Ma&#x27;at"');
    expect(html).not.toContain("Message Osiris");
  });

  it("no bubble stands on her stage (owner order 2026-12-09 ~13:05 CST — the voice-first law): her words are spoken, their record is History", () => {
    const html = renderSeat();
    expect(html).not.toContain("osiris-medallion__speech");
    // The seat takes no line at all any more — there is no
    // prop left to display her words with.
    const medallionSource = readFileSync(
      path.join(process.cwd(), "src/avatar/MaatMedallion.tsx"),
      "utf8",
    );
    expect(medallionSource).not.toContain("osiris-medallion__speech");
    expect(medallionSource).not.toContain("line?: string");
  });

  it("the milestone flash always falls: its clear timer stands in a ref, never in the state effect's cleanup", () => {
    // Owner field report 2026-12-09 ~13:15 CST (the glance,
    // second report): a fast THINKING → SPEAKING → LISTENING
    // sequence used to cancel the flash's pending clear, and
    // the milestone face — a closer framing than the idle's —
    // stood frozen until a later state change snapped her
    // back. The timer now stands in a ref, armed once.
    const presenceSource = readFileSync(
      path.join(process.cwd(), "src/avatar/MaatPresence.tsx"),
      "utf8",
    );
    expect(presenceSource).toContain("milestoneTimer.current = window.setTimeout(");
    expect(presenceSource).toContain("THE FLASH MUST ALWAYS END");
    const effectAt = presenceSource.indexOf("A thinking cycle just completed");
    const effectEnd = presenceSource.indexOf("}, [avatarState]);", effectAt);
    const effect = presenceSource.slice(effectAt, effectEnd);
    expect(effect).not.toContain("return () => window.clearTimeout");
  });

  it("her typing follows his voice: at rest with the ear closed she stands attentive, not typing", () => {
    // LISTENING is the bridge's rest state; with the ear shut
    // it must read as her idle — the typing loop stands only
    // while he speaks or she composes (owner order 2026-12-09
    // ~13:05 CST). The gate stands in her presence alone:
    // the shared presenceKindFor (Osiris's and Augie's law)
    // is untouched, and Khadija's first figure never takes
    // the gate (figure !== "wave").
    const presenceSource = readFileSync(
      path.join(process.cwd(), "src/avatar/MaatPresence.tsx"),
      "utf8",
    );
    expect(presenceSource).toContain(
      'figure === "wave" && rawKind === "waiting" && !voiceListening ? "idle" : rawKind',
    );
  });
});

describe("the stage wiring — the restoration: Osiris seated, no call stands for him", () => {
  it("Osiris holds the center seat; Ma'at's medallion is not mounted there", () => {
    expect(stageSource).toContain("<OsirisSeatMedallion");
    expect(stageSource).not.toContain("<MaatMedallion");
  });

  it("his on-call machinery stands down whole: no call state, no pop-up, no raise or end", () => {
    expect(stageSource).not.toContain("usePopUpPresence(osirisCalled || osirisCallBowing)");
    expect(stageSource).not.toContain("osirisCallPop.shown");
    expect(stageSource).not.toContain("raiseOsirisCallRef");
    expect(stageSource).not.toContain("endOsirisCallRef");
    expect(stageSource).not.toContain("osirisCalledRef");
  });

  it("the seat hides for his own council and helper standings — never twice on stage", () => {
    expect(stageSource).toContain("!councilOsirisPop.shown");
    expect(stageSource).toContain('helperGod !== "osiris"');
  });

  it("a call form naming him turns the conversation to him; his greeting is his recorded one", () => {
    expect(stageSource).toContain("HELPER_GREETINGS.osiris");
    expect(stageSource).toContain('applyAddressee("osiris")');
  });

  it("his bar's direct line sets the addressee to him — the core answering from its own seat", () => {
    const seatBlock = stageSource.slice(stageSource.indexOf("<OsirisSeatMedallion"));
    const dm = seatBlock.slice(seatBlock.indexOf("onDirectMessage"));
    expect(dm.slice(0, 200)).toContain('applyAddressee("osiris")');
    expect(dm.slice(0, 200)).not.toContain("raiseOsirisCall");
  });

  it("his face tapped turns the conversation to him — the seat's own address", () => {
    const seatBlock = stageSource.slice(stageSource.indexOf("<OsirisSeatMedallion"));
    const face = seatBlock.slice(seatBlock.indexOf("onSelectFace"));
    expect(face.slice(0, 400)).toContain('applyAddressee("osiris")');
  });
});

describe("Osiris's post — keeper of the record, on call", () => {
  it("his call card names his historical office in plain words", () => {
    const html = renderToStaticMarkup(
      <CalledGodPopUp god="osiris" speaking={false} scale="presence" onSelect={() => undefined} />,
    );
    expect(html).toContain("Osiris");
    expect(html).toContain("keeper of the record — what is done and gone, weighed and kept");
    expect(html).toContain("On the call");
    // His face is his own still, in the one circle format.
    expect(html).toContain("/augie-presence/still.webp");
  });

  it("his roster entry and his domain carry the same post", () => {
    const deitiesSource = readFileSync(
      path.join(process.cwd(), "src/avatar/deities.ts"),
      "utf8",
    );
    expect(deitiesSource).toContain("Keeper of the record");
    expect(deitiesSource).toContain("OSIRIS remains the Captain's gate key");
    const presenceSource = readFileSync(
      path.join(process.cwd(), "src/avatar/godPresence.ts"),
      "utf8",
    );
    expect(presenceSource).toContain("the record of what is done and gone");
  });
});

describe("Khadija's seat — the same Ma'at, her side only", () => {
  it("her home seats Ma'at at its head, in her own seat component", () => {
    // The seat stands in its own component (owner order, voice
    // call 2026-12-08: her figure gains her dances, her young
    // voice, and her record-and-send ear — the seat is no longer
    // presentation-only, by his direct word).
    expect(learnerSource).toContain("<LearnerMaatSeat");
    const seatSource = readFileSync(
      path.join(process.cwd(), "src/avatar/learner/LearnerMaatSeat.tsx"),
      "utf8",
    );
    expect(seatSource).toContain("learner-maat-seat");
    expect(seatSource).toContain("<MaatPresence");
    expect(seatSource).toContain("maat-medallion__plate");
    // Her roads are learner roads only: her own doorways, never
    // the operator's.
    expect(seatSource).toContain("/api/learner/maat-say");
    expect(seatSource).not.toContain("/api/transcribe");
    expect(seatSource).not.toContain("/api/say");
    // Her privacy boundary stands at the figure herself:
    // MaatPresence is a pure presentation component (no data,
    // no core roads).
    const presenceSource = readFileSync(
      path.join(process.cwd(), "src/avatar/MaatPresence.tsx"),
      "utf8",
    );
    expect(presenceSource).not.toContain("fetch(");
    expect(presenceSource).not.toContain("/api/");
  });
});
