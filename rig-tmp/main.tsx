import React from "react";
import { createRoot } from "react-dom/client";
import "../src/styles.css";
import "../src/avatar/stage-fix-round.css";
import "../src/avatar/office-command-deck.css";
import "../src/avatar/command-deck-stage.css";
import "../src/avatar/phone-fix-pass.css";
import { OfficeCommandDeck } from "../src/avatar/OfficeCommandDeck";
import { OsirisSeatMedallion } from "../src/avatar/OsirisSeatMedallion";
import { VoiceStatusCluster } from "../src/avatar/VoiceStatusCluster";
import { AvatarBridge } from "../src/avatar/AvatarBridge";
import { FloatingWindow } from "../src/avatar/windows/FloatingWindow";
import { DnaAreaPanel } from "../src/avatar/DnaAreaWindow";
import { GridCommandWall } from "../src/avatar/grid/GridCommandWall";

const noop = () => undefined;
const bridge = new AvatarBridge();
// Rig drive: ?state=SPEAKING&level=0.85 stands the seat in
// its speaking form, as the stage's own state road stands
// it in the real app.
const rigParams = new URLSearchParams(location.search);
const rigState = (rigParams.get("state") ?? "IDLE") as "IDLE" | "SPEAKING";
const rigLevel = Number(rigParams.get("level") ?? "0");
if (rigLevel > 0) bridge.setSpeechLevel(rigLevel);
(window as unknown as { __rigBridge: AvatarBridge }).__rigBridge = bridge;

// Modification-batch rig (2026-12-14 evening): the DNA
// window stands inside the stage exactly as the real app
// composes it — DnaAreaWindow's own composition (a
// FloatingWindow carrying DnaAreaPanel), with the mark
// unread (the rig never touches the owner's core store).
function RigRoot() {
  const [dnaOpen, setDnaOpen] = React.useState(rigParams.get("win") === "dna");
  const [gridOpen] = React.useState(rigParams.get("win") === "grid");
  // MORNING-REORDER RIG (2026-12-15): the seat's tools are
  // driven by a REAL .stage-top-bar__tools button in the
  // stub top bar — the same class and road the real stage
  // carries — so the tools menu's seat can be measured
  // against the button that opened it, before and after.
  const [toolsOpen, setToolsOpen] = React.useState(false);
  (window as unknown as { __openDna: () => void }).__openDna = () => setDnaOpen(true);
  (window as unknown as { __closeDna: () => void }).__closeDna = () => setDnaOpen(false);
  const stage = (
    <div className="avatar-stage" style={{ position: "absolute", inset: 0 }}>
      <div className="stage-top-bar">
        <button
          type="button"
          className="stage-top-bar__button stage-top-bar__tools"
          aria-expanded={toolsOpen}
          aria-label="The Seat's tools — its keys, message tools, abilities, and Ledger"
          onClick={() => setToolsOpen((open) => !open)}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="4" y1="6" x2="20" y2="6" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="18" x2="20" y2="18" /></svg>
        </button>
      </div>
      <VoiceStatusCluster
        ear={null}
        speaking={false}
        heardLive=""
        visible
        onToggleVisible={noop}
      />
      <div className="maat-sent-pop">SENT</div>
      <div className="stage-osiris-center">
        <OsirisSeatMedallion
          ready
          avatarState={rigState}
          voiceListening={false}
          acting={false}
          speaking={rigState === "SPEAKING"}
          anchored={false}
          bridge={bridge}
          onToggleAnchor={noop}
          onResetWindow={noop}
          onOpenMenu={noop}
          onMinimizeWindow={noop}
          onSelectFace={noop}
          onDirectMessage={noop}
          toolsOpen={toolsOpen}
          onToolsOpenChange={setToolsOpen}
        />
      </div>
      {gridOpen && <GridCommandWall onClose={noop} />}
      {dnaOpen && (
        <FloatingWindow
          id="dna-area"
          title="The DNA Area — the Record of the Blood"
          onClose={() => setDnaOpen(false)}
          initialWidth={680}
          initialHeight={620}
        >
          <DnaAreaPanel mark={null} />
        </FloatingWindow>
      )}
    </div>
  );
  return (
    <OfficeCommandDeck
      status="AT HIS SEAT"
      coreLabel="CONNECTED"
      coreStatus="connected"
      phoneBrainLabel="PHONE BRAIN LIVE"
      phoneBrainLive
      intensity="CALM"
      stance="seat"
      fps={60}
      particles={120}
      level={0.4}
      sensors={{ camera: true, mic: true, hands: true }}
      warnings={[]}
      aiOffline={false}
      brainAddress=""
      eyesState="live"
      earsState="live"
      camPerm="granted"
      micPerm="granted"
      onOpenDevice={noop}
      onOpenAgamoss={noop}
      onOpenRoster={noop}
      onOpenSentinel={noop}
      onOpenEventLog={noop}
      onOpenSettings={noop}
      onOpenNotifications={noop}
      onOpenDnaArea={() => setDnaOpen(true)}
      kingAvatarState="IDLE"
      kingVoiceListening={false}
      kingSpeaking={false}
      kingMode="normal"
      kingBridge={bridge}
      locked={false}
    >
      {stage}
    </OfficeCommandDeck>
  );
}

createRoot(document.getElementById("root")!).render(<RigRoot />);

// Containment reporter: after first paint, flag any element
// whose VISIBLE box escapes the viewport — the element's own
// box clipped by every overflow-clipping ancestor (a panel
// that scrolls inside itself clips its content legitimately;
// what is flagged is what would actually show outside).
requestAnimationFrame(() => {
  setTimeout(() => {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const bad: string[] = [];
    document.querySelectorAll<HTMLElement>("body *").forEach((el) => {
      let r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      let left = r.left, top = r.top, right = r.right, bottom = r.bottom;
      let anc = el.parentElement;
      while (anc && anc !== document.body) {
        const cs = getComputedStyle(anc);
        if (/(hidden|auto|scroll|clip)/.test(cs.overflowX + cs.overflowY)) {
          const a = anc.getBoundingClientRect();
          left = Math.max(left, a.left);
          right = Math.min(right, a.right);
          top = Math.max(top, a.top);
          bottom = Math.min(bottom, a.bottom);
        }
        anc = anc.parentElement;
      }
      if (right <= left || bottom <= top) return; // fully clipped away
      if (right > W + 1 || bottom > H + 1 || left < -1 || top < -1) {
        bad.push(
          `${el.tagName.toLowerCase()}.${typeof el.className === "string" ? el.className.split(" ").join(".") : "svg"} visible right=${Math.round(right)} bottom=${Math.round(bottom)} left=${Math.round(left)} top=${Math.round(top)}`,
        );
      }
    });
    const el = document.createElement("div");
    el.id = "rig-report";
    el.style.display = "none";
    el.textContent = bad.length ? bad.slice(0, 40).join("\n") : "CONTAINED";
    document.body.appendChild(el);
  }, 600);
});
