import { readFileSync } from "node:fs";
import path from "node:path";
import { act, fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { VoiceStatusCluster, seatVoicePossessive } from "@/avatar/VoiceStatusCluster";
import { noteSayRoadPick, noteSpeechVoicePick } from "@/avatar/speechVoice";
import { MaatMedallion } from "@/avatar/MaatMedallion";
import type { EarSource } from "@/avatar/VoiceIndicator";
import type { HearingSnapshot } from "@/avatar/localEar";
import { deriveEarMark, levelSegments } from "@/avatar/voiceHearing";

/**
 * THE VOICE STATUS CLUSTER (owner order, voice call 2026-12-09):
 * "when I hit the voice to record I need to see some type of
 * indicator that is actually recording or not... indicators
 * that give me the analytics if she's actually listening, is
 * my voice being heard." The pins: the cluster stands at the
 * top-left; its ear mark is the ear's REAL state (lit only
 * while truly listening, the failure in words when failed,
 * dark when off — never a false light); its meter is bound to
 * the ear's measured level feed (the analyser on the
 * recorder's own stream), so a fed level lights segments and
 * silence lights none; her voice mark follows the seat's
 * speaking state; his heard words stand in the readout while
 * he records; and the hide/show choice is his — the corner
 * keys, the menu switch in her three-lines menu, and the
 * persisted stage state all carry the one choice.
 */

const stageSource = readFileSync(path.join(process.cwd(), "src/avatar/AvatarStage.tsx"), "utf8");
const medallionSource = readFileSync(
  path.join(process.cwd(), "src/avatar/MaatMedallion.tsx"),
  "utf8",
);

function fakeEar(snapshot: HearingSnapshot) {
  let levelCb: ((level: number) => void) | null = null;
  const ear: EarSource = {
    subscribeLevel: (cb) => {
      levelCb = cb;
      return () => {
        levelCb = null;
      };
    },
    hearingSnapshot: () => snapshot,
  };
  return {
    ear,
    feedLevel: (level: number) => {
      act(() => {
        levelCb?.(level);
      });
    },
    get subscribed() {
      return levelCb !== null;
    },
  };
}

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

describe("the ear mark — the ear's real state, never a false light", () => {
  it("stands lit as LISTENING only while the ear is truly listening", () => {
    const { ear } = fakeEar({ state: "listening", supported: true, lastError: null });
    const { container } = renderCluster({ ear });
    const row = container.querySelector(".voice-cluster__ear");
    expect(row?.classList.contains("is-live")).toBe(true);
    expect(row?.textContent).toContain("LISTENING");
  });

  it("stands dark as EAR OFF while the mic is off", () => {
    const { ear } = fakeEar({ state: "idle", supported: true, lastError: null });
    const { container } = renderCluster({ ear });
    const row = container.querySelector(".voice-cluster__ear");
    expect(row?.classList.contains("is-off")).toBe(true);
    expect(row?.classList.contains("is-live")).toBe(false);
    expect(row?.textContent).toContain("EAR OFF");
  });

  it("shows the failure in words when the ear fails — EAR FAILED, never lit", () => {
    const { ear } = fakeEar({
      state: "error",
      supported: true,
      lastError: "Microphone unavailable: permission was denied.",
    });
    const { container } = renderCluster({ ear });
    const row = container.querySelector(".voice-cluster__ear");
    expect(row?.classList.contains("is-failed")).toBe(true);
    expect(row?.classList.contains("is-live")).toBe(false);
    expect(container.textContent).toContain("EAR FAILED");
    expect(container.textContent).toContain("permission was denied");
  });

  it("with no ear yet it tells the truth: EAR OFF", () => {
    const { container } = renderCluster({ ear: null });
    expect(container.querySelector(".voice-cluster__ear")?.textContent).toContain("EAR OFF");
  });
});

describe("the level meter — bound to the ear's measured level feed", () => {
  it("subscribes to the ear's level feed (the analyser on the recorder's stream)", () => {
    const fake = fakeEar({ state: "listening", supported: true, lastError: null });
    renderCluster({ ear: fake.ear });
    expect(fake.subscribed).toBe(true);
  });

  it("lights segments on a measured level and none on silence", () => {
    const fake = fakeEar({ state: "listening", supported: true, lastError: null });
    const { container } = renderCluster({ ear: fake.ear });
    const lit = () => container.querySelectorAll(".voice-cluster__seg.is-lit").length;
    expect(lit()).toBe(0);
    fake.feedLevel(0.2);
    expect(lit()).toBe(levelSegments(0.2));
    expect(lit()).toBeGreaterThan(0);
    fake.feedLevel(0);
    expect(lit()).toBe(0);
  });

  it("the segment law: silence lights nothing, speech lands mid-meter", () => {
    expect(levelSegments(0)).toBe(0);
    expect(levelSegments(-1)).toBe(0);
    expect(levelSegments(0.2)).toBe(6);
    expect(levelSegments(1)).toBe(12);
    expect(levelSegments(5)).toBe(12);
  });
});

describe("her voice mark and his heard words", () => {
  it("stands lit as SPEAKING while she speaks, QUIET when she does not", () => {
    const { container, rerender } = renderCluster({ speaking: true });
    const row = container.querySelector(".voice-cluster__voice");
    expect(row?.classList.contains("is-live")).toBe(true);
    expect(row?.textContent).toContain("SPEAKING");
    rerender(
      <VoiceStatusCluster
        ear={null}
        speaking={false}
        heardLive=""
        visible
        onToggleVisible={() => undefined}
      />,
    );
    const quiet = container.querySelector(".voice-cluster__voice");
    expect(quiet?.classList.contains("is-live")).toBe(false);
    expect(quiet?.textContent).toContain("QUIET");
  });

  it("reads SOUND WAITING while a line stands held in the gesture gate — warm, never the live light", () => {
    const { container } = renderCluster({ soundWaiting: true });
    const row = container.querySelector(".voice-cluster__voice");
    expect(row?.classList.contains("is-warm")).toBe(true);
    expect(row?.classList.contains("is-live")).toBe(false);
    expect(row?.textContent).toContain("SOUND WAITING");
  });

  it("speaking outranks waiting: SPEAKING stands while she speaks", () => {
    const { container } = renderCluster({ speaking: true, soundWaiting: true });
    const row = container.querySelector(".voice-cluster__voice");
    expect(row?.classList.contains("is-live")).toBe(true);
    expect(row?.textContent).toContain("SPEAKING");
  });

  it("the stage feeds the cluster the bridge's sound-waiting mark", () => {
    expect(stageSource).toContain("soundWaiting={soundWaiting}");
    expect(stageSource).toContain("bridge.onSoundWaitingChange(setSoundWaiting)");
  });

  it("the soundscape stands wired: the stage owns it off-by-default, the menu carries the Sound key", () => {
    // Owner order 2026-12-09: the ambient loop is the app's
    // own asset, started only from his toggle, persisted,
    // and only "on" ever turns it on (default off).
    expect(stageSource).toContain("augi.focus-sound.v1");
    expect(stageSource).toContain('=== "on"');
    expect(stageSource).toContain("/sound/focus-loop.mp3");
    expect(stageSource).toContain("onToggleFocusSound={toggleFocusSound}");
    expect(medallionSource).toContain("Focus sound — ambient loop");
    expect(medallionSource).toContain("onToggleFocusSound");
  });

  it("the bar slimmed by padding only — the keys keep their 2.5rem tap targets (§66)", () => {
    const css = readFileSync(
      path.join(process.cwd(), "src/avatar/stage-fix-round.css"),
      "utf8",
    );
    const slim = css.slice(css.indexOf("66) THE BAR SLIMS"));
    expect(slim).toContain(".osiris-medallion__bar {");
    expect(slim).toContain("padding: 0.25rem 0.5rem;");
    // The slim section touches no key's height: the mic and
    // send keys keep their standing 2.5rem (40px) targets.
    expect(slim).not.toContain("bar-mic {");
    expect(slim).not.toContain("bar-send {");
    expect(css).toContain(".osiris-medallion__bar-mic {\n  flex: none;");
    expect(css).toContain("height: 2.5rem;");
  });

  it("stands his heard words in the readout while he records", () => {
    const { ear } = fakeEar({ state: "listening", supported: true, lastError: null });
    const { container } = renderCluster({ ear, heardLive: "osiris open the office" });
    expect(container.querySelector(".voice-cluster__readout")?.textContent).toBe(
      "osiris open the office",
    );
  });

  it("stands no readout at all while idle — no placeholder, ever", () => {
    const { ear } = fakeEar({ state: "idle", supported: true, lastError: null });
    const { container } = renderCluster({ ear, heardLive: "" });
    expect(container.querySelector(".voice-cluster__readout")).toBeNull();
  });
});

describe("hide / show at his word", () => {
  it("hidden, only the small ear key stands in the corner; both keys drive the one toggle", () => {
    const onToggleVisible = vi.fn();
    const { container } = renderCluster({ visible: false, onToggleVisible });
    expect(container.querySelector(".voice-cluster")).toBeNull();
    const show = container.querySelector(".voice-cluster__show");
    expect(show).not.toBeNull();
    fireEvent.click(show as Element);
    expect(onToggleVisible).toHaveBeenCalledTimes(1);
  });

  it("the cluster's own hide key drives the same toggle", () => {
    const onToggleVisible = vi.fn();
    const { container } = renderCluster({ onToggleVisible });
    fireEvent.click(container.querySelector(".voice-cluster__hide") as Element);
    expect(onToggleVisible).toHaveBeenCalledTimes(1);
  });

  it("the stage keeps the voice status in its window — no standing box, no persisted corner (owner order, voice call 2026-12-15)", () => {
    // The standing cluster and its persisted show/hide
    // choice are retired: the indicators live in a window
    // the seat's menu opens, held in plain session state.
    expect(stageSource).not.toContain("augi.voice-cluster.v1");
    expect(stageSource).not.toContain("toggleVoiceCluster");
    expect(stageSource).toContain("voiceStatusOpen");
    expect(stageSource).toContain("toggleVoiceStatusWindow");
  });
});

describe("the stage mount — in its window since 2026-12-15, the real feeds", () => {
  it("mounts the cluster with the stage's ear, her speaking state, and his heard words", () => {
    expect(stageSource).toContain("<VoiceStatusCluster");
    expect(stageSource).toContain("ear={earRef.current}");
    expect(stageSource).toContain("heardLive={heardLive}");
    // The mount stands inside its own window now (owner
    // order, voice call 2026-12-15 — the box out of the
    // seat's container): the window renders only while
    // open, and inside it the cluster stands visible, its
    // hide key closing the window through the same toggle
    // the seat's menu item drives.
    expect(stageSource).toContain('id="augie-voice-status"');
    expect(stageSource).toContain("visible");
    expect(stageSource).toContain("onToggleVisible={effectiveToggleCluster}");
    expect(stageSource).toContain(
      "const effectiveClusterVisible = voiceStatusOpen",
    );
    expect(stageSource).toContain(
      "const effectiveToggleCluster = toggleVoiceStatusWindow",
    );
  });

  it("hands the menu switch down to her medallion", () => {
    expect(stageSource).toContain("voiceClusterVisible={effectiveClusterVisible}");
    expect(stageSource).toContain("onToggleVoiceCluster={effectiveToggleCluster}");
    expect(medallionSource).toContain("Voice indicators — top-left");
  });

  it("the menu switch renders in her three-lines menu, beside her ability switches", () => {
    const html = renderToStaticMarkup(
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
        toolsOpen
        voiceClusterVisible
        onToggleVoiceCluster={() => undefined}
      />,
    );
    expect(html).toContain("Voice indicators — top-left");
    expect(html).toContain("Shown");
  });
});

describe("the readout rows — the device facts (fourth voice pass, owner field report 2026-12-09 ~23:08)", () => {
  it("the voice pick row names the picked voice and its tier", () => {
    noteSpeechVoicePick({
      name: "Daniel",
      voiceURI: "com.apple.voice.enhanced.en-GB.Daniel",
      tier: 2,
      offered: 184,
    });
    try {
      const { container } = renderCluster();
      const row = container.querySelector(".voice-cluster__voicepick");
      expect(row).not.toBeNull();
      expect(row?.textContent).toContain("Daniel");
      expect(row?.textContent).toContain("enhanced");
      expect(row?.classList.contains("is-live")).toBe(true);
    } finally {
      noteSpeechVoicePick(null);
    }
  });

  it("the voice pick row names the SAY road when the neural voice carried the line (owner order 2026-12-10)", () => {
    // The row names the road actually taken: a line served by
    // /api/say's neural voice reads as the say road and its
    // voice — never as an engine pick — and an engine pick
    // afterward takes the row back, because the record follows
    // the last line's road, whichever spoke.
    noteSayRoadPick("en-GB-RyanNeural");
    try {
      const { container } = renderCluster();
      const row = container.querySelector(".voice-cluster__voicepick");
      expect(row).not.toBeNull();
      expect(row?.textContent).toContain("Say road · The Seat (neural)");
      expect(row?.classList.contains("is-live")).toBe(true);
    } finally {
      noteSpeechVoicePick(null);
    }
    noteSpeechVoicePick({
      name: "Daniel",
      voiceURI: "com.apple.voice.compact.en-GB.Daniel",
      tier: 0,
      offered: 184,
    });
    try {
      const { container } = renderCluster();
      const row = container.querySelector(".voice-cluster__voicepick");
      expect(row?.textContent).toContain("Phone engine · Daniel · compact");
    } finally {
      noteSpeechVoicePick(null);
    }
  });

  it("the default road reads as the engine default with the offered count", () => {
    noteSpeechVoicePick({ name: null, voiceURI: null, tier: null, offered: 0 });
    try {
      const { container } = renderCluster();
      const row = container.querySelector(".voice-cluster__voicepick");
      expect(row).not.toBeNull();
      expect(row?.textContent).toContain("engine default · 0 offered");
      expect(row?.classList.contains("is-off")).toBe(true);
    } finally {
      noteSpeechVoicePick(null);
    }
  });

  it("no pick on the record — no pick row stands", () => {
    noteSpeechVoicePick(null);
    const { container } = renderCluster();
    expect(container.querySelector(".voice-cluster__voicepick")).toBeNull();
  });

  it("the face row names the seat face's standing kind, read from its own element", () => {
    const face = document.createElement("div");
    face.className = "augie-presence";
    face.setAttribute("data-presence", "milestone");
    document.body.appendChild(face);
    try {
      const { container } = renderCluster();
      const row = container.querySelector(".voice-cluster__face");
      expect(row).not.toBeNull();
      expect(row?.textContent).toContain("MILESTONE");
    } finally {
      face.remove();
    }
  });

  it("no face on the page — no face row stands", () => {
    const { container } = renderCluster();
    expect(container.querySelector(".voice-cluster__face")).toBeNull();
  });
});

describe("the voice label follows the seat holder (owner field report 2026-12-10 ~06:41 CST)", () => {
  it("Osiris seated, the row reads HIS VOICE — a bare render stands with the seat's holder", () => {
    const { container } = renderCluster();
    const row = container.querySelector(".voice-cluster__voice");
    expect(row?.textContent).toContain("His voice");
    expect(row?.textContent).not.toContain("Her voice");
  });

  it("the stage's seat holder named outright: Osiris reads HIS VOICE", () => {
    const { container } = renderCluster({ speakerGodId: "osiris" });
    const row = container.querySelector(".voice-cluster__voice");
    expect(row?.textContent).toContain("His voice");
    expect(row?.textContent).not.toContain("Her voice");
  });

  it("Ma'at the one speaking/holding, the row reads HER VOICE", () => {
    const { container } = renderCluster({ speakerGodId: "maat", speaking: true });
    const row = container.querySelector(".voice-cluster__voice");
    expect(row?.classList.contains("is-live")).toBe(true);
    expect(row?.textContent).toContain("Her voice");
    expect(row?.textContent).toContain("SPEAKING");
    expect(row?.textContent).not.toContain("His voice");
  });

  it("the possessive is taken from the speaker's own record — gods his, goddesses and Ma'at hers", () => {
    expect(seatVoicePossessive("osiris")).toBe("His");
    expect(seatVoicePossessive("montu")).toBe("His");
    expect(seatVoicePossessive("anubis")).toBe("His");
    expect(seatVoicePossessive("maat")).toBe("Her");
    expect(seatVoicePossessive("naunet")).toBe("Her");
    expect(seatVoicePossessive("amunet")).toBe("Her");
    expect(seatVoicePossessive(undefined)).toBe("His");
    expect(seatVoicePossessive(null)).toBe("His");
  });

  it("the cluster's aria lines follow the same holder — his ear with Osiris, hers with Ma'at", () => {
    const his = renderCluster({ visible: false });
    expect(
      his.container.querySelector(".voice-cluster__show")?.getAttribute("aria-label"),
    ).toContain("his ear, the level, his voice");
    his.unmount();
    const hers = renderCluster({ visible: false, speakerGodId: "maat" });
    expect(
      hers.container.querySelector(".voice-cluster__show")?.getAttribute("aria-label"),
    ).toContain("her ear, the level, her voice");
    hers.unmount();
    const listening = { state: "listening", supported: true, lastError: null } as const;
    const hersLive = renderCluster({ ear: fakeEar(listening).ear, speakerGodId: "maat" });
    expect(
      hersLive.container.querySelector(".voice-cluster")?.getAttribute("aria-label"),
    ).toBe("Voice indicators: she is listening");
    expect(
      hersLive.container
        .querySelector(".voice-cluster__meter")
        ?.getAttribute("aria-label"),
    ).toContain("measured from her ear");
    hersLive.unmount();
    const hisLive = renderCluster({ ear: fakeEar(listening).ear, speakerGodId: "osiris" });
    expect(
      hisLive.container.querySelector(".voice-cluster")?.getAttribute("aria-label"),
    ).toBe("Voice indicators: he is listening");
    expect(
      hisLive.container
        .querySelector(".voice-cluster__meter")
        ?.getAttribute("aria-label"),
    ).toContain("measured from his ear");
  });

  it("the stage names the speaker of record for the cluster — the addressed god, else the seat's Osiris", () => {
    expect(stageSource).toContain(
      'speakerGodId={addressee === DEFAULT_ADDRESSEE ? "osiris" : addressee}',
    );
  });

  it("the box stands placed, not jammed in the corner — a clear left margin, the cap reserving it (§64)", () => {
    const css = readFileSync(
      path.join(process.cwd(), "src/avatar/stage-fix-round.css"),
      "utf8",
    );
    const block = css.slice(css.indexOf(".avatar-stage .voice-cluster {"));
    const rule = block.slice(0, block.indexOf("}"));
    expect(rule).toContain("top: 1rem;");
    expect(rule).toContain("left: 1.25rem;");
    // The reserve carries the wider margin at every width:
    // §64's rule and the phone block speak the same cap, and
    // the old narrower reserve stands nowhere.
    expect(css.split("calc(100vw - 13.25rem)").length - 1).toBe(2);
    expect(css).not.toContain("100vw - 12.75rem");
    const show = css.slice(css.indexOf(".avatar-stage .voice-cluster__show {"));
    expect(show.slice(0, show.indexOf("}"))).toContain("left: 1.25rem;");
    // The voice row's word stands on its own line at phone
    // widths (§64's whole-word law): the capped rows box
    // cannot hold "His voice" and SPEAKING — let alone SOUND
    // WAITING — on one line, and the word reads whole.
    const phoneBlock = css.slice(css.indexOf("THE TOP-BAR CAP HOLDS AT PHONE WIDTHS TOO"));
    expect(phoneBlock).toContain(".avatar-stage .voice-cluster__voice {");
    expect(phoneBlock).toContain(".avatar-stage .voice-cluster__voice .voice-cluster__word {");
  });
});

describe("the ear mark derivation", () => {
  it("maps every ear state to its honest word and tone", () => {
    const base = { supported: true, lastError: null };
    expect(deriveEarMark({ ...base, state: "listening" })).toEqual({
      word: "LISTENING",
      tone: "live",
    });
    expect(deriveEarMark({ ...base, state: "starting" }).tone).toBe("warm");
    expect(deriveEarMark({ ...base, state: "transcribing" })).toEqual({
      word: "SENDING",
      tone: "warm",
    });
    expect(deriveEarMark({ ...base, state: "error", lastError: "x" })).toEqual({
      word: "EAR FAILED",
      tone: "failed",
    });
    expect(deriveEarMark({ ...base, state: "idle" })).toEqual({ word: "EAR OFF", tone: "off" });
    expect(
      deriveEarMark({ state: "listening", supported: false, lastError: null }).word,
    ).toBe("NO MIC");
  });
});
