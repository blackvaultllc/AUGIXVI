import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * THE RAIN COVERS THE WHOLE STAGE (owner order 2026-12-01, his
 * second eye-check): no dead black field anywhere in the rain —
 * the stage's rain takes full cover, and the corner/ring dress
 * of the same round stands in the sheet.
 *
 * THE STAGE'S RAIN IS THE SANDBOX MATRIX (owner order
 * 2026-12-07 13:17 CST): the component standing at that spot
 * is the sandbox rain now, not the 3D wall.
 */
const stageSource = readFileSync(
  resolve(process.cwd(), "src/avatar/AvatarStage.tsx"),
  "utf8",
);
const fixCss = readFileSync(
  resolve(process.cwd(), "src/avatar/stage-fix-round.css"),
  "utf8",
);

describe("the second eye-check round — stage wiring", () => {
  it("the stage's rain takes full cover — no dead zone anywhere", () => {
    expect(stageSource).toContain('<SandboxRain surface="inside" variant="stage" />');
  });

  it("the stage mounts NO Anubis anywhere — he is off the screen entirely (owner order 2026-12-01 ~07:31 EST)", () => {
    // Both mounts (the called presence and the corner seat)
    // are removed; the component is not even imported. Anubis
    // works in the back end only — his engagement state is
    // still tracked in the stage's machinery, nothing renders.
    expect(stageSource).not.toContain("<AnubisPresence");
    expect(stageSource).not.toContain('from "./AnubisPresence"');
    expect(stageSource).not.toContain("cornerSeat");
    expect(stageSource).toContain("anubisEngaged");
  });

  it("the corner seat carries no transform and Osiris's face anchors his ring", () => {
    expect(fixCss).toContain(".anubis-presence.anubis-presence--corner");
    expect(fixCss).toContain(".avatar-stage .osiris-medallion__face");
  });

  it("the entry greeting is wired — Osiris opens his own stage, once per session", () => {
    expect(stageSource).toContain("OSIRIS_ENTRY_GREETING");
    expect(stageSource).toContain("entryGreetingSpent()");
    expect(stageSource).toContain("ai.speak(OSIRIS_ENTRY_GREETING, undefined, { greeting: true })");
    expect(stageSource).not.toContain("MAAT_ENTRY_GREETING");
  });
});
