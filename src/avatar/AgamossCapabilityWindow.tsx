/**
 * AGAMOSS — THE CAPABILITY MAP WINDOW (owner order 2026-12-04).
 *
 * The mapping of the whole camera fleet, inside his command:
 * what Agamoss can say, what it can do, and — at the end —
 * what it cannot do. Operator surface only: it renders inside
 * the signed-in stage, next to the Cameras door.
 *
 * His layout law stands on this page: NO scroll bars, NO empty
 * gap space. The three sections are switchable views, each one
 * laid out to fit the window whole — nothing scrolls, nothing
 * trails off. Black, gold, and red only; type sized for his
 * bifocals.
 *
 * The content is the standing record in
 * cameras/agamossCapabilityMap.ts — statuses honest as of the
 * last check (LIVE / IN BUILD / BLOCKED with its reason), the
 * negatives plain at the end.
 */
import { useState } from "react";
import { FloatingWindow } from "./windows/FloatingWindow";
import {
  AGAMOSS_CAN_DO,
  AGAMOSS_CAN_SAY,
  AGAMOSS_CANNOT_DO,
  AGAMOSS_MAP_SECTIONS,
  AGAMOSS_MAP_SUBTITLE,
  type AgamossMapSectionId,
  type CapabilityRow,
  type NegativeRow,
} from "./cameras/agamossCapabilityMap";

function StatusChip({ row }: { row: CapabilityRow }) {
  return (
    <span className={`agamoss-map__chip agamoss-map__chip--${row.status === "LIVE" ? "live" : row.status === "IN BUILD" ? "build" : "blocked"}`}>
      {row.status}
    </span>
  );
}

function CapabilityRows({ rows }: { rows: CapabilityRow[] }) {
  return (
    <div className="agamoss-map__grid">
      {rows.map((row) => (
        <div key={row.name} className="agamoss-map__row">
          <div className="agamoss-map__row-head">
            <span className="agamoss-map__name">{row.name}</span>
            <StatusChip row={row} />
          </div>
          <p className="agamoss-map__detail">{row.detail}</p>
          {row.status === "BLOCKED" && row.reason && (
            <p className="agamoss-map__reason">{row.reason}</p>
          )}
        </div>
      ))}
    </div>
  );
}

function NegativeRows({ rows }: { rows: NegativeRow[] }) {
  return (
    <div className="agamoss-map__grid">
      {rows.map((row) => (
        <div key={row.name} className="agamoss-map__row agamoss-map__row--negative">
          <div className="agamoss-map__row-head">
            <span className="agamoss-map__name">{row.name}</span>
            <span className="agamoss-map__chip agamoss-map__chip--negative">{row.tag}</span>
          </div>
          <p className="agamoss-map__detail">{row.detail}</p>
        </div>
      ))}
    </div>
  );
}

export function AgamossCapabilityWindow({ onClose }: { onClose: () => void }) {
  const [section, setSection] = useState<AgamossMapSectionId>("say");
  return (
    <FloatingWindow fitContentHeight
      id="agamoss-capability-map"
      title="Agamoss — Capability Map"
      onClose={onClose}
      initialWidth={940}
      initialHeight={620}
      accent="#d4af37"
    >
      <div className="agamoss-map">
        <p className="agamoss-map__subtitle">{AGAMOSS_MAP_SUBTITLE}</p>
        <div className="agamoss-map__tabs" role="tablist" aria-label="Agamoss capability map sections">
          {AGAMOSS_MAP_SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={section === s.id}
              className={`agamoss-map__tab${section === s.id ? " agamoss-map__tab--active" : ""}`}
              onClick={() => setSection(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="agamoss-map__panel">
          {section === "say" && <CapabilityRows rows={AGAMOSS_CAN_SAY} />}
          {section === "do" && <CapabilityRows rows={AGAMOSS_CAN_DO} />}
          {section === "cannot" && <NegativeRows rows={AGAMOSS_CANNOT_DO} />}
        </div>
      </div>
    </FloatingWindow>
  );
}
