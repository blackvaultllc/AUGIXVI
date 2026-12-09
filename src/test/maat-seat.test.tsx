import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MaatPresence, MAAT_ACTIONS } from "@/avatar/MaatPresence";
import { MaatMedallion } from "@/avatar/MaatMedallion";
import { CalledGodPopUp } from "@/avatar/CalledGodPopUp";

/**
 * THE LIVE SWAP (owner order, voice call 2026-12-08, on the
 * approved proof of the Ma'at Exact Avatar — Stage Sandbox):
 * Ma'at takes the medallion seat in the same value Osiris
 * held it — her figure, her clips, her plate, her bubble,
 * her bar — on the Captain's stage AND on Khadija's home.
 * Osiris is NOT removed: he stands ON CALL, raised by an
 * explicit address or a call form, in the standing
 * CalledGodPopUp at presence scale.
 */

const stageSource = readFileSync(
  path.join(process.cwd(), "src/avatar/AvatarStage.tsx"),
  "utf8",
);
const learnerSource = readFileSync(
  path.join(process.cwd(), "src/avatar/learner/LearnerHome.tsx"),
  "utf8",
);

describe("Ma'at's presence — her own clips, the sandbox's mapping", () => {
  it("on open she wakes: the waking clip stands first", () => {
    const html = renderToStaticMarkup(
      <MaatPresence ready avatarState="IDLE" voiceListening={false} acting={false} captioned={false} />,
    );
    expect(html).toContain("/maat-presence/waking.webp");
    expect(html).toContain('data-presence="waking"');
    expect(html).toContain("Ma&#x27;at — Truth, Balance, Order");
  });

  it("the working state is her working clip — the headphones she wears herself", () => {
    const html = renderToStaticMarkup(
      <MaatPresence ready avatarState="THINKING" voiceListening={false} acting={false} captioned={false} />,
    );
    expect(html).toContain("/maat-presence/working.webp");
    expect(html).toContain('data-presence="working"');
  });

  it("working plays and settles in his seat — the gesture once, then the calm loop", () => {
    // Owner field report 2026-12-09: the headphones-on
    // gesture must not loop forever; after it plays, the
    // settled typing loop carries her. The first render of
    // the working state is the gesture clip itself (the pin
    // above), and the loop asset stands ready in the source.
    const presenceSource = readFileSync(
      path.join(process.cwd(), "src/avatar/MaatPresence.tsx"),
      "utf8",
    );
    expect(presenceSource).toContain("/maat-presence/working-loop.webp");
    expect(presenceSource).toContain("MAAT_WORKING_INTRO_MS");
  });

  it("her clips are her prepared set, byte-carried from the approved assets", () => {
    const presenceSource = readFileSync(
      path.join(process.cwd(), "src/avatar/MaatPresence.tsx"),
      "utf8",
    );
    for (const clip of ["idle", "waking", "working", "making", "milestone"]) {
      expect(presenceSource).toContain(`/maat-presence/${clip}.webp`);
    }
    expect(presenceSource).toContain("/maat-presence/poster.png");
  });

  it("her seated actions are exactly the lab's WORKS set — wave, thumbs up, orb play", () => {
    // Read back from the Animation Lab's judgments 2026-12-08:
    // those three carry his WORKS verdict; the rest of the
    // lab's set stands unjudged and is not seated.
    expect(MAAT_ACTIONS.map((action) => action.id)).toEqual(["wave", "thumbs-up", "orb-play"]);
    for (const action of MAAT_ACTIONS) {
      expect(action.src).toBe(`/maat-presence/action-${action.id}.webp`);
      expect(action.ms).toBeGreaterThan(0);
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

  it("her name plate stands OFF her (owner order 2026-12-09): not in her seat — the stage stands it centered by her bar, transparent, words unchanged", () => {
    const html = renderSeat();
    expect(html).not.toContain("maat-medallion__plate");
    const stageSource = readFileSync(
      path.join(process.cwd(), "src/avatar/AvatarStage.tsx"),
      "utf8",
    );
    expect(stageSource).toContain("maat-medallion__plate maat-stage-plate");
    expect(stageSource).toContain("Truth · Balance · Order");
    const fixSheet = readFileSync(
      path.join(process.cwd(), "src/avatar/stage-fix-round.css"),
      "utf8",
    );
    expect(fixSheet).toContain(".avatar-stage .maat-stage-plate");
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

describe("the stage wiring — the swap and Osiris on call", () => {
  it("Ma'at holds the center seat; Osiris's medallion is not mounted there", () => {
    expect(stageSource).toContain("<MaatMedallion");
    expect(stageSource).not.toContain("<OsirisMedallion");
  });

  it("Osiris's on-call pop-up is wired: his call state, presence scale, his own face tap", () => {
    expect(stageSource).toContain("usePopUpPresence(osirisCalled || osirisCallBowing)");
    expect(stageSource).toContain("osirisCallPop.shown");
    expect(stageSource).toContain('god="osiris"');
    expect(stageSource).toContain("raiseOsirisCallRef.current()");
    expect(stageSource).toContain("endOsirisCallRef.current(false)");
    expect(stageSource).toContain("endOsirisCallRef.current(true)");
  });

  it("an explicit address calls him; a call form calls him; his greeting is his recorded one", () => {
    expect(stageSource).toContain('if (addressedGod === "osiris") raiseOsirisCallRef.current();');
    expect(stageSource).toContain("HELPER_GREETINGS.osiris");
  });

  it("her bar's direct line does NOT raise his call — it sets the addressee only", () => {
    // The medallion's onDirectMessage in the stage turns the
    // addressee to Osiris (the core answering through her
    // seat); the raise rides detectAddressee and the call
    // forms alone, never the bar's own wiring.
    const seatBlock = stageSource.slice(stageSource.indexOf("<MaatMedallion"));
    const dm = seatBlock.slice(seatBlock.indexOf("onDirectMessage"));
    expect(dm.slice(0, 200)).toContain('applyAddressee("osiris")');
    expect(dm.slice(0, 200)).not.toContain("raiseOsirisCall");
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
