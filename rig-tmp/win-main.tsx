import React from "react";
import { createRoot } from "react-dom/client";
import "../src/styles.css";
import "../src/avatar/stage-fix-round.css";
import "../src/avatar/office-command-deck.css";
import "../src/avatar/command-deck-stage.css";
import "../src/avatar/phone-fix-pass.css";
import { FloatingWindow } from "../src/avatar/windows/FloatingWindow";
import { GateLogWindow } from "../src/avatar/GateLogWindow";
import { OsirisSeatMedallion } from "../src/avatar/OsirisSeatMedallion";
import { AvatarBridge } from "../src/avatar/AvatarBridge";

const noop = () => undefined;
const bridge = new AvatarBridge();
(window as unknown as { __rigBridge: AvatarBridge }).__rigBridge = bridge;

function WinRig() {
  const [gateOpen, setGateOpen] = React.useState(true);
  const [fitOpen, setFitOpen] = React.useState(true);
  return (
    <div className="avatar-stage" style={{ position: "absolute", inset: 0 }}>
      <div className="stage-osiris-center">
        <OsirisSeatMedallion
          ready
          avatarState="IDLE"
          voiceListening={false}
          acting={false}
          speaking={false}
          anchored={false}
          bridge={bridge}
          onToggleAnchor={noop}
          onResetWindow={noop}
          onOpenMenu={noop}
          onMinimizeWindow={noop}
          onSelectFace={noop}
          onDirectMessage={noop}
        />
      </div>
      {gateOpen && <GateLogWindow onClose={() => setGateOpen(false)} />}
      {fitOpen && (
        <FloatingWindow
          id="rig-fit-window"
          title="Rig Fit Window"
          fitContentHeight
          initialWidth={520}
          onClose={() => setFitOpen(false)}
        >
          <div>
            {Array.from({ length: 14 }, (_, i) => (
              <p key={i}>Rig line {i + 1} — content that must scroll inside a smaller box.</p>
            ))}
          </div>
        </FloatingWindow>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<WinRig />);
