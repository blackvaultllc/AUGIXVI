/**
 * THE DNA AREA WINDOW (owner order 2026-12-14, live voice
 * call).
 *
 * His DNA area, in his office beside the dossier — owner-
 * only, opened from the same roads the dossier is: the
 * Records & safety menu, the command rail, and his word
 * ("open the dna area"). Five rooms in one window:
 *
 *   THE RECORD — his file itself: the counts, the quality
 *     of the read, and the binary mark — its shape (length,
 *     hash, method) and bounded windows of the code, read
 *     live from the home core by dnaMark.server.ts. The
 *     mark's only home is the core; this window shows what
 *     the read hands it and says so when the store does
 *     not answer from this copy.
 *   THE CHART — the named markers, each with his genotype
 *     and what it means in plain words, and below them the
 *     gaps, dressed as gaps: UNTESTED, never cleared.
 *   THE CHROMOSOMES — the map: every chromosome with its
 *     counted marks, and his named marks pinned at their
 *     true positions along the chromosome.
 *   THE UNLOCKING — the simulation layer, separated and
 *     labeled SIMULATION on its face, in the science-lab
 *     manner of the Body Repair Library: a way of looking
 *     at the record, never a fact about his body.
 *   THE LINES — his ancestry on both instruments that
 *     have read him, each named, neither edited to match
 *     the other, and the haplogroup note stated exactly.
 *
 * All content is the pure data of dnaArea.ts plus the
 * mark read — nothing is invented at render time.
 */
import { useState } from "react";
import { FloatingWindow } from "./windows/FloatingWindow";
import {
  CHROMOSOME_LENGTHS,
  DNA_AREA_SOURCE,
  DNA_FILE_FACTS,
  DNA_GAPS,
  DNA_MARKERS,
  DNA_UNLOCKS,
  HAPLOGROUP_NOTE,
  MARK_SEGMENT_BITS,
  MTA_CLOSEST,
  MTA_LINES,
  MTA_SOURCE,
  MTA_TRACES,
  MYHERITAGE_LINES,
  UNLOCK_LAYER_LABEL,
  chromosomeRows,
  markerOffsetPct,
  type DnaMarker,
} from "./dnaArea";
import type { DnaMarkSummary } from "./dnaMark.server";

type View = "record" | "chart" | "chromosomes" | "unlocking" | "lines";

const VIEWS: Array<{ id: View; label: string }> = [
  { id: "record", label: "The Record" },
  { id: "chart", label: "The Chart" },
  { id: "chromosomes", label: "The Chromosomes" },
  { id: "unlocking", label: "The Unlocking" },
  { id: "lines", label: "The Lines" },
];

function fmt(n: number): string {
  return n.toLocaleString("en-US");
}

export interface DnaSegmentView {
  offset: number;
  bits: string;
}

function RecordView({
  mark,
  segment,
  onStepSegment,
}: {
  mark: DnaMarkSummary | null;
  segment: DnaSegmentView | null;
  onStepSegment: ((direction: 1 | -1) => void) | undefined;
}) {
  const f = DNA_FILE_FACTS;
  const shown = segment ?? (mark?.head ? { offset: 0, bits: mark.head } : null);
  return (
    <div className="window-dna__view">
      <h3>The Record — the file itself</h3>
      <section className="window-dna__part">
        <h4>The read</h4>
        <ul className="window-dna__facts">
          <li>
            <strong>{fmt(f.rows)}</strong> SNP rows in the file
          </li>
          <li>
            <strong>{fmt(f.validCalls)}</strong> rows carry a called genotype
          </li>
          <li>
            <strong>{fmt(f.noCalls)}</strong> no-calls — a rate of {f.noCallRatePct}%, a clean read
          </li>
          <li>
            Autosomal heterozygosity <strong>{f.autosomalHeterozygosityPct}%</strong> — the
            normal range
          </li>
          <li>
            <strong>{fmt(f.xRows)}</strong> rows on the X, with {f.xHeterozygous} heterozygous
            calls — exactly male-normal
          </li>
          <li>
            <strong>{fmt(f.yRows)}</strong> marker rows along the one Y chromosome — test
            points on a single chromosome, not a count of chromosomes
          </li>
        </ul>
      </section>

      <section className="window-dna__part">
        <h4>The binary mark — his seal, written from the file</h4>
        {mark === null ? (
          <p className="window-dna__note">The mark is being read from the home core…</p>
        ) : !mark.read ? (
          <p className="window-dna__note">
            The mark did not answer from this copy — it stands only on the home core, and
            nothing is shown here rather than a guess. Its shape, on the record: 2,368,308
            bits from 592,077 valid calls, by his own document's method.
          </p>
        ) : (
          <>
            <ul className="window-dna__facts">
              <li>
                <strong>{fmt(mark.bits)}</strong> bits, from {fmt(mark.markers)} valid calls
              </li>
              <li>
                SHA-256 <strong className="window-dna__hash">{mark.sha256}</strong>
              </li>
              {mark.method && <li>{mark.method}</li>}
              {mark.provenance && <li>{mark.provenance}</li>}
            </ul>
            <p className="window-dna__note">
              The code is read live from the home core, in windows of {fmt(MARK_SEGMENT_BITS)}{" "}
              bits — it is never copied out of the core. You are looking at bits{" "}
              {shown ? fmt(shown.offset + 1) : "—"} to{" "}
              {shown ? fmt(shown.offset + shown.bits.length) : "—"} of {fmt(mark.bits)}.
            </p>
            {shown && (
              <p className="window-dna__code" data-testid="dna-mark-segment">
                {shown.bits}
              </p>
            )}
            {onStepSegment && (
              <div className="window-dna__pager">
                <button
                  type="button"
                  className="window-dna__nav-item"
                  onClick={() => onStepSegment(-1)}
                  disabled={!shown || shown.offset <= 0}
                >
                  ← Earlier bits
                </button>
                <button
                  type="button"
                  className="window-dna__nav-item"
                  onClick={() => onStepSegment(1)}
                  disabled={!shown || shown.offset + MARK_SEGMENT_BITS >= mark.bits}
                >
                  Later bits →
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

function MarkerCard({ marker }: { marker: DnaMarker }) {
  return (
    <article className="window-dna__marker">
      <h5>
        {marker.name} <span className="window-dna__rsid">{marker.rsid}</span>
      </h5>
      <p className="window-dna__call">
        Chromosome {marker.chromosome}, position {fmt(marker.position)} — his reading:{" "}
        <strong>{marker.genotype}</strong>
      </p>
      <p>{marker.what}</p>
      <p>{marker.meaning}</p>
    </article>
  );
}

function ChartView() {
  return (
    <div className="window-dna__view">
      <h3>The Chart — the named markers</h3>
      <p className="window-dna__line">
        Every marker below was read from his file itself, at its true position, with his
        genotype as the file carries it.
      </p>
      {DNA_MARKERS.map((marker) => (
        <MarkerCard key={marker.rsid} marker={marker} />
      ))}
      <section className="window-dna__gaps" aria-label="Untested — the chip does not carry these">
        <h4 className="window-dna__gaps-head">UNTESTED — NOT ON THE CHIP</h4>
        <p className="window-dna__note">
          These stand as gaps, exactly as the verified scan found them: the chip does not
          carry them, so this file cannot speak to them — not cleared, not guessed. The
          deeper instrument that reads them is whole-genome sequencing.
        </p>
        {DNA_GAPS.map((gap) => (
          <article key={gap.name} className="window-dna__marker window-dna__marker--gap">
            <h5>
              {gap.name}
              {gap.rsid ? <span className="window-dna__rsid"> {gap.rsid}</span> : null}
            </h5>
            <p>{gap.what}</p>
            <p className="window-dna__call">Standing: UNTESTED.</p>
          </article>
        ))}
      </section>
    </div>
  );
}

function ChromosomesView() {
  const rows = chromosomeRows();
  const maxLength = Math.max(...rows.map((r) => r.length), 1);
  const maxCount = Math.max(...rows.map((r) => r.count), 1);
  const pinned = rows.filter((r) => r.markers.length > 0);
  return (
    <div className="window-dna__view">
      <h3>The Chromosomes — his marks at their true positions</h3>
      <p className="window-dna__line">
        Each bar is a chromosome at its true length (build 37). The gold pins are his named
        markers, standing where the file places them.
      </p>
      {pinned.map((row) => (
        <section key={row.chromosome} className="window-dna__chrom">
          <h4>
            Chromosome {row.chromosome} — {fmt(row.count)} marks counted ·{" "}
            {fmt(row.length)} base pairs
          </h4>
          <div
            className="window-dna__track"
            role="img"
            aria-label={`Chromosome ${row.chromosome}: ${row.markers
              .map((m) => `${m.rsid} at position ${fmt(m.position)}`)
              .join("; ")}`}
          >
            <div
              className="window-dna__track-bar"
              style={{ width: `${Math.max(12, (row.length / maxLength) * 100)}%` }}
            >
              {row.markers.map((marker) => (
                <span
                  key={marker.rsid}
                  className="window-dna__pin"
                  style={{ left: `${markerOffsetPct(marker)}%` }}
                  title={`${marker.rsid} — ${marker.name}: ${marker.genotype}`}
                />
              ))}
            </div>
          </div>
          <ul className="window-dna__pin-list">
            {row.markers.map((marker) => (
              <li key={marker.rsid}>
                <strong>{marker.rsid}</strong> · {marker.name} · position{" "}
                {fmt(marker.position)} · his reading {marker.genotype}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section className="window-dna__part">
        <h4>Every chromosome — the counted marks</h4>
        <div className="window-dna__counts" role="img" aria-label="Counted SNP rows per chromosome">
          {rows.map((row) => (
            <span key={row.chromosome} className="window-dna__count-wrap">
              <span
                className="window-dna__count-bar"
                style={{
                  height: `${Math.max(3, Math.round((row.count / maxCount) * 100))}%`,
                }}
              />
              <span className="window-dna__count-label">{row.chromosome}</span>
              <span className="window-dna__count-value">{fmt(row.count)}</span>
            </span>
          ))}
        </div>
        <p className="window-dna__note">
          Lengths are the build 37 reference (chromosome 1: {fmt(CHROMOSOME_LENGTHS["1"] ?? 0)}{" "}
          base pairs). Counts are the rows of his file on each chromosome — they sum to{" "}
          {fmt(DNA_FILE_FACTS.rows)}.
        </p>
      </section>
    </div>
  );
}

function UnlockingView() {
  return (
    <div className="window-dna__view">
      <section className="window-dna__sim" aria-label="The unlocking — simulation, not fact">
        <h3 className="window-dna__sim-head">THE UNLOCKING — {UNLOCK_LAYER_LABEL}</h3>
        <p className="window-dna__note">
          His order: the chart of his record, and the things he is unlocking in it — in
          simulated value where the real value is not his to read yet. So this room is a
          simulation in the science-lab manner: a map of doors drawn over the verified
          record. Every door hangs on a real fact of his file, named as its basis. The
          reading is a way of looking — it is not a fact about his body, and the doors the
          file cannot read stand here shut and unmarked, exactly as they stand in the chart.
        </p>
        {DNA_UNLOCKS.map((unlock) => (
          <article key={unlock.title} className="window-dna__marker window-dna__marker--sim">
            <h5>{unlock.title}</h5>
            <p className="window-dna__call">Basis, from the file: {unlock.basis}</p>
            <p>{unlock.reading}</p>
            <p className="window-dna__sim-tag">SIMULATION</p>
          </article>
        ))}
      </section>
    </div>
  );
}

function LinesView() {
  return (
    <div className="window-dna__view">
      <h3>The Lines — two instruments, one blood</h3>
      <section className="window-dna__part">
        <h4>MyHeritage — the dossier's instrument</h4>
        <ul className="window-dna__facts">
          {MYHERITAGE_LINES.map((line) => (
            <li key={line.name}>
              <strong>{line.share}%</strong> {line.name}
            </li>
          ))}
        </ul>
        <p className="window-dna__note">The whole result; the six sum to 100%.</p>
      </section>
      <section className="window-dna__part">
        <h4>My True Ancestry — the second instrument</h4>
        <p className="window-dna__line">{MTA_SOURCE}</p>
        <ul className="window-dna__facts">
          {MTA_LINES.map((line) => (
            <li key={line.name}>
              <strong>{line.share}%</strong> {line.name}
            </li>
          ))}
        </ul>
        <p className="window-dna__note">{MTA_TRACES}</p>
        <p className="window-dna__note">{MTA_CLOSEST}</p>
      </section>
      <section className="window-dna__part">
        <h4>Haplogroups — stated exactly</h4>
        <p className="window-dna__note">{HAPLOGROUP_NOTE}</p>
      </section>
    </div>
  );
}

export function DnaAreaPanel({
  mark,
  segment,
  onStepSegment,
}: {
  /** The mark as read from the core store; null while the read stands. */
  mark: DnaMarkSummary | null;
  /** The code window on show; null until the first read lands. */
  segment?: DnaSegmentView | null;
  onStepSegment?: (direction: 1 | -1) => void;
}) {
  const [view, setView] = useState<View>("record");
  return (
    <div className="window-dna">
      <p className="window-dna__source">{DNA_AREA_SOURCE}</p>
      <nav className="window-dna__nav" aria-label="DNA area sections">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            className={
              view === v.id ? "window-dna__nav-item is-active" : "window-dna__nav-item"
            }
            onClick={() => setView(v.id)}
          >
            {v.label}
          </button>
        ))}
      </nav>
      {view === "record" && (
        <RecordView mark={mark} segment={segment ?? null} onStepSegment={onStepSegment} />
      )}
      {view === "chart" && <ChartView />}
      {view === "chromosomes" && <ChromosomesView />}
      {view === "unlocking" && <UnlockingView />}
      {view === "lines" && <LinesView />}
    </div>
  );
}

export function DnaAreaWindow({
  mark,
  onClose,
}: {
  mark: DnaMarkSummary | null;
  onClose: () => void;
}) {
  const [segment, setSegment] = useState<DnaSegmentView | null>(null);

  async function stepSegment(direction: 1 | -1) {
    if (!mark?.read) return;
    const current = segment?.offset ?? 0;
    const next = Math.min(
      Math.max(0, current + direction * MARK_SEGMENT_BITS),
      Math.max(0, mark.bits - 1),
    );
    if (next === current && segment) return;
    try {
      const { getDnaMarkSegment } = await import("./dnaMark.server");
      const result = await getDnaMarkSegment({ data: { offset: next } });
      if (result.read) setSegment({ offset: result.offset, bits: result.bits });
    } catch {
      // The core did not answer — the window on show stands as it was.
    }
  }

  return (
    <FloatingWindow
      id="dna-area"
      title="The DNA Area — the Record of the Blood"
      onClose={onClose}
      initialWidth={680}
      initialHeight={620}
    >
      <DnaAreaPanel mark={mark} segment={segment} onStepSegment={(d) => void stepSegment(d)} />
    </FloatingWindow>
  );
}
