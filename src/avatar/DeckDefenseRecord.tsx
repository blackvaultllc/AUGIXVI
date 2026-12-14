/**
 * THE DEFENSE RECORD — THE TASK MANAGER OF TASK MANAGERS
 * (owner order 2026-12-14 ~16:35 CST, closing the call:
 * "When you have Defense Record — the elaborating
 * information, like where it says the Gate's live attempts,
 * all that stuff can be a dropdown or a button I can open.
 * It doesn't necessarily have to stay in there, if it's not
 * as concurrent as the information that's live. The way
 * you set up the blocked/detected/penetrated graphs, the
 * attempts over time — I love how you set up those graphs.
 * That could be put somewhere I can click and open... But
 * with blocked, detected, penetrated — add more words to
 * that. Add more things we can put in that, and we can
 * watch over. Pretend like it's the task manager of all
 * task managers. I need to know everything going on —
 * what's processing, what's moving. I need to know.").
 *
 * THE FACE carries only what is live and concurrent: the
 * standing totals — attempts, blocked, detected, and
 * penetrated standing alone as its own number, as it
 * always has — and the live state line (the standing
 * warnings, the core link's word). The face is SHORTER
 * than the panel that stood before this order: everything
 * elaborated stands behind its button, collapsed by
 * default, opening in place:
 *
 * - THE BATTERIES — attempts over time: each dated battery
 *   its bar, the drill as it stood (a battery touched, the
 *   by-kind bars and the entry speak for it alone).
 * - BY KIND, IN WORDS — the blocked / detected /
 *   penetrated graphs with more words on them: each kind's
 *   share of every attempt, what the kind means on this
 *   record, and the whole record battery by battery in
 *   words.
 * - THE GATE'S RECORD — the gate's own live detail: the
 *   knocks and the snapshot grades (the gate strip, the
 *   deck's own verified read), and the IC3 doctrine line.
 * - PROCESSES — the task-manager read: what is processing
 *   and what is moving, live — core link, brain, phone
 *   brain, sensors, standing warnings, the stage's frame
 *   rate and particle count — each with its real state,
 *   UNAVAILABLE where this copy cannot read it. The full
 *   Instruments view stands one door away (the deck's own
 *   process view, opened — not duplicated here).
 *
 * REAL DATA ONLY, as the deck's law stands: every number
 * is DEFENSE_RECORD's own or a live prop of the stage; a
 * breakdown the record cannot support is not drawn — the
 * record holds no hourly or daily series, and none is
 * drawn; it names no vectors, and none are drawn.
 */
import { useState, type ReactNode } from "react";
import { DEFENSE_RECORD, defenseRecordLine } from "./commandDeck";
import { defenseDrill, defenseTotalsOf } from "./deckVisuals";
import { DeckGateStrip } from "./DeckGateStrip";
import type { CoreStatus } from "./coreLink";

type SectionId = "batteries" | "kinds" | "gate" | "processes";

function Section({
  id,
  title,
  sub,
  open,
  onToggle,
  children,
}: {
  id: SectionId;
  title: string;
  sub: string;
  open: SectionId | null;
  onToggle: (id: SectionId) => void;
  children: ReactNode;
}) {
  const isOpen = open === id;
  return (
    <div className="office-deck__defense-section">
      <button
        type="button"
        className="office-deck__defense-toggle"
        aria-expanded={isOpen}
        onClick={() => onToggle(id)}
      >
        <span className="office-deck__defense-toggle-title">{title}</span>
        <span className="office-deck__defense-toggle-sub">{sub}</span>
        <span className="office-deck__defense-toggle-mark" aria-hidden="true">
          {isOpen ? "–" : "+"}
        </span>
      </button>
      {isOpen && <div className="office-deck__defense-open">{children}</div>}
    </div>
  );
}

export function DeckDefenseRecord({
  coreLabel,
  coreStatus,
  phoneBrainLabel,
  phoneBrainLive,
  aiOffline,
  sensors,
  warnings,
  fps,
  particles,
  onOpenInstruments,
}: {
  coreLabel: string;
  coreStatus: CoreStatus;
  phoneBrainLabel: string;
  phoneBrainLive: boolean;
  aiOffline: boolean;
  sensors: { camera: boolean; mic: boolean; hands: boolean } | null;
  warnings: string[];
  fps: number;
  particles: number;
  onOpenInstruments: () => void;
}) {
  const [open, setOpen] = useState<SectionId | null>(null);
  const toggle = (id: SectionId) => setOpen((current) => (current === id ? null : id));
  const [pickKey, setPickKey] = useState<string | null>(null);

  const totals = defenseTotalsOf(DEFENSE_RECORD);
  const max = Math.max(1, ...DEFENSE_RECORD.map((e) => e.attempts));
  const picked = DEFENSE_RECORD.find((e) => `${e.date}-${e.label}` === pickKey) ?? null;
  const drill = defenseDrill(DEFENSE_RECORD, picked);
  const shareWords = (value: number) =>
    totals.attempts > 0 ? `${Math.round((value / totals.attempts) * 100)}% OF EVERY ATTEMPT` : "—";

  const processRows: { label: string; value: string; note: string }[] = [
    {
      label: "CORE LINK",
      value: coreLabel,
      note:
        coreStatus === "connected"
          ? "The home core answers — the bridge is carrying the construct."
          : "As the stage holds it; where the core is not linked, this reads plainly so.",
    },
    {
      label: "BRAIN",
      value: aiOffline ? "DOWN — RETRY STANDING" : "LIVE",
      note: "The cloud legs of the brain order, as the stage last read them.",
    },
    {
      label: "PHONE BRAIN",
      value: phoneBrainLabel,
      note: phoneBrainLive
        ? "The phone's own brain answers on its leg of the order."
        : "Not answering on this read.",
    },
    {
      label: "SENSORS",
      value: sensors
        ? `CAM ${sensors.camera ? "ON" : "OFF"} · MIC ${sensors.mic ? "ON" : "OFF"} · HANDS ${sensors.hands ? "ON" : "OFF"}`
        : "UNAVAILABLE",
      note: sensors
        ? "The stage's own sensor states, read live."
        : "The sensor states do not reach this copy — read as unavailable, never guessed.",
    },
    {
      label: "STANDING WARNINGS",
      value: warnings.length > 0 ? `${warnings.length} STANDING` : "NONE",
      note: "The flags the radar draws as contacts — the same strings, counted.",
    },
    {
      label: "FRAME RATE",
      value: `${fps} FPS`,
      note: "The stage's measured frame rate on this device.",
    },
    {
      label: "RAIN PARTICLES",
      value: `${particles}`,
      note: "The Matrix rain's live particle count on this stage.",
    },
  ];

  return (
    <div className="office-deck__defense">
      {/* THE FACE — the standing totals and the live line,
          nothing more (the order above). Penetrated stands
          alone as its own number, as it always has. */}
      <div className="office-deck__nums">
        <div className="office-deck__num">
          <span className="office-deck__num-label">Attempts</span>
          <strong>{totals.attempts}</strong>
        </div>
        <div className="office-deck__num">
          <span className="office-deck__num-label">Blocked</span>
          <strong>{totals.blocked}</strong>
        </div>
        <div className="office-deck__num">
          <span className="office-deck__num-label">Detected</span>
          <strong>{totals.detected}</strong>
        </div>
        <div className="office-deck__num">
          <span className="office-deck__num-label">Penetrated</span>
          <strong>{totals.penetrated}</strong>
        </div>
      </div>
      <p className="office-deck__note office-deck__defense-live">
        LIVE — {warnings.length > 0 ? `${warnings.length} WARNING${warnings.length === 1 ? "" : "S"} STANDING` : "NO WARNINGS STANDING"} · CORE {coreLabel} · THE DETAIL STANDS BEHIND THE BUTTONS
      </p>

      <Section id="batteries" title="The Batteries" sub="Attempts over time — touch a battery to open it" open={open} onToggle={toggle}>
        <div className="office-deck__bars">
          {DEFENSE_RECORD.map((e) => {
            const key = `${e.date}-${e.label}`;
            const isPicked = pickKey === key;
            return (
              <button
                type="button"
                className={`office-deck__bar-row office-deck__bar-row--door${isPicked ? " is-picked" : ""}`}
                key={key}
                aria-pressed={isPicked}
                onClick={() => setPickKey(isPicked ? null : key)}
              >
                <span className="office-deck__bar-date">{e.date}</span>
                <span className="office-deck__bar-track">
                  <span
                    className="office-deck__bar-fill"
                    style={{ width: `${Math.round((e.attempts / max) * 100)}%` }}
                  />
                </span>
                <span className="office-deck__bar-value">{e.attempts}</span>
              </button>
            );
          })}
        </div>
        <p className="office-deck__note">{drill.kindsScope}</p>
        <div className="office-deck__bars">
          {drill.kinds.map((kind) => (
            <div className="office-deck__bar-row" key={kind.label}>
              <span className="office-deck__bar-date">{kind.label}</span>
              <span className="office-deck__bar-track">
                <span
                  className="office-deck__bar-fill"
                  style={{ width: `${Math.round(kind.share * 100)}%` }}
                />
              </span>
              <span className="office-deck__bar-value">{kind.value}</span>
            </div>
          ))}
        </div>
        {picked && (
          <p className="office-deck__note office-deck__drill-detail">
            THE ENTRY — {defenseRecordLine(picked)} Touch the battery again to return to the
            whole record.
          </p>
        )}
      </Section>

      <Section id="kinds" title="By Kind, in Words" sub="Blocked, detected, penetrated — what each one means" open={open} onToggle={toggle}>
        <div className="office-deck__rows">
          <div className="office-deck__row">
            <span className="office-deck__row-label">BLOCKED — {totals.blocked}</span>
            <span className="office-deck__row-value">{shareWords(totals.blocked)}</span>
            <span className="office-deck__row-note">
              Turned away at the wall — the attempt was stopped before it reached anything
              inside. Every blocked attempt is counted once, in the battery that met it.
            </span>
          </div>
          <div className="office-deck__row">
            <span className="office-deck__row-label">DETECTED — {totals.detected}</span>
            <span className="office-deck__row-value">{shareWords(totals.detected)}</span>
            <span className="office-deck__row-note">
              Seen and recorded — the attempt was not stopped at the wall, but it was watched,
              logged, and answered for; nothing it did went unnoticed.
            </span>
          </div>
          <div className="office-deck__row">
            <span className="office-deck__row-label">PENETRATED — {totals.penetrated}</span>
            <span className="office-deck__row-value">{shareWords(totals.penetrated)}</span>
            <span className="office-deck__row-note">
              Got through — an attempt that passed the wall and the watch both. It stands as
              its own number on the face, never folded into another: on this record it stands
              at zero, and the day it moves, it moves alone.
            </span>
          </div>
        </div>
        {DEFENSE_RECORD.map((e) => (
          <p className="office-deck__note" key={`kind-words-${e.date}-${e.label}`}>
            {defenseRecordLine(e)}
          </p>
        ))}
        <p className="office-deck__note">
          The record names no attack vectors of its own, so none are drawn; the gate&rsquo;s
          probe paths — the vectors the door itself met — stand in the Gate Log.
        </p>
      </Section>

      <Section id="gate" title="The Gate's Record" sub="Live attempts, knocks, and the snapshot grades" open={open} onToggle={toggle}>
        <DeckGateStrip />
        <p className="office-deck__note">
          The gate&rsquo;s own live attempt counts — totals, the last day, the probe paths —
          stand in full in the Gate Log, under the Radar panel in this band.
        </p>
        {/* THE IC3 DOCTRINE (owner order 2026-12-14 13:30
            CST — presentation and register only): anything
            that touches the walls is collected into this
            register in the form a report to the FBI's IC3
            takes — what happened, when, the vector, and the
            evidence — ready to send. NO report is sent from
            this pass or any other: a send to IC3 goes out
            only on the owner's word "engage". */}
        <p className="office-deck__note">
          THE REGISTER IS KEPT IC3-READY — WHAT, WHEN, VECTOR, EVIDENCE — FOR THE FBI IC3. A
          REPORT GOES OUT ONLY ON THE OWNER&rsquo;S WORD.
        </p>
      </Section>

      <Section id="processes" title="Processes" sub="What is processing, what is moving — live" open={open} onToggle={toggle}>
        <div className="office-deck__rows">
          {processRows.map((row) => (
            <div className="office-deck__row" key={row.label}>
              <span className="office-deck__row-label">{row.label}</span>
              <span className="office-deck__row-value">{row.value}</span>
              <span className="office-deck__row-note">{row.note}</span>
            </div>
          ))}
        </div>
        <div className="office-deck__cmdbar" role="group" aria-label="The full instruments">
          <button type="button" className="office-deck__cmd" onClick={onOpenInstruments}>
            Open the Instruments — the full process view
          </button>
        </div>
        <p className="office-deck__note">
          The Instruments panel in this band is the deck&rsquo;s full process view — its
          timelines and meters stand there, one door away, not duplicated here.
        </p>
      </Section>
    </div>
  );
}
