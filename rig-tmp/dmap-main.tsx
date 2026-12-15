import React from "react";
import { createRoot } from "react-dom/client";
import "../src/styles.css";
import "../src/avatar/stage-fix-round.css";
import "../src/avatar/office-command-deck.css";
import "../src/avatar/command-deck-stage.css";
import { DefenseMapWindow } from "../src/avatar/DefenseMapWindow";

// Rig entry (Security Defense Map pass): the window stands
// alone on a plain stage, with a seeded operator session in
// localStorage — the shape a signed-in browser holds — so the
// window's own load road runs end to end and the map can be
// measured against the live tile roads.
const session = {
  access_token: "rig-access-token",
  refresh_token: "rig-refresh-token",
  token_type: "bearer",
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  user: { id: "rig-operator", email: "rig@invalid" },
};
try {
  localStorage.setItem("sb-rig-auth-token", JSON.stringify(session));
} catch {
  // the rig still renders the window's honest state
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <div className="avatar-stage" style={{ position: "absolute", inset: 0 }}>
      <DefenseMapWindow onClose={() => undefined} />
    </div>
  </React.StrictMode>,
);
