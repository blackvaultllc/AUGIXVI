import React from "react";
import { createRoot } from "react-dom/client";
import { ApplicationPanel } from "../src/avatar/grid/GridDefenseMaster";
import "../src/avatar/grid/grid-wall.css";

/**
 * APPLICATION LAYER RIG (2026-12-15): the new panel alone on
 * the wall's ground, so the fit audit and the screenshots judge
 * exactly what this build added — every [data-fit="line"] span
 * measured for wrap/clip, every panel for horizontal overflow,
 * desktop + phone.
 */
createRoot(document.getElementById("root")!).render(
  <div className="grid-wall" style={{ maxHeight: "none" }}>
    <ApplicationPanel />
  </div>,
);
