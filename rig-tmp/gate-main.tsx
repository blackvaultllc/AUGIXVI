import React from "react";
import { createRoot } from "react-dom/client";
import "../src/styles.css";
import "../src/avatar/phone-fix-pass.css";
import { OperatorGate } from "../src/avatar/OperatorGate";

// The gate rig: the real OperatorGate, rendered whole, with
// its server roads stubbed to a fresh arrival (see
// gate-server-stub.ts). What is measured is the real dress:
// the rain, his emblem, the gate's word, Khadija's door.
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <OperatorGate />
  </React.StrictMode>,
);
