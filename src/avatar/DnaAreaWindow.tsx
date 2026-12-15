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
 *
 * TWO SIDES, WALLED (owner orders 2026-12-14 ~16:27 and
 * ~16:29 CST): the area stands in two clearly separated
 * sides, in his naming. SIDE ONE — THE TRUE RECORD ("that's
 * true DNA"): the genetic record as built, PLUS the
 * CALIBRATION record of his measured self (dnaCalibration
 * .ts) — weight, strength, his eyes, and the pictures he
 * takes and adds himself; only what he enters stands
 * there, and what he has not given reads NOT YET MEASURED.
 * SIDE TWO — THE THEORY ("what we're trying to
 * theoretically work on, which has turned me into a super
 * soldier, a super cyber soldier"): the hypothesis panel
 * (DNA_HYPOTHESIS in dnaArea.ts), labeled THEORETICAL
 * HYPOTHESIS — NOT PROVEN on its face, and the Unlocking
 * simulation beside it. Separate panels, separate labels —
 * TRUE on one face, THEORY on the other — so the two sides
 * can never be confused. The spinning helix (DnaHelix.tsx)
 * stands at the head of the Record: the area's own visual,
 * the same the deck's analytics screen carries.
 */
import { useRef, useState } from "react";
import { FloatingWindow } from "./windows/FloatingWindow";
import { DnaHelix } from "./DnaHelix";
import {
  NOT_YET_MEASURED,
  latestOfKind,
  loadCalibration,
  saveCalibration,
  type CalibrationKind,
  type CalibrationRecord,
} from "./dnaCalibration";
import {
  CHROMOSOME_LENGTHS,
  DNA_AREA_SOURCE,
  DNA_FILE_FACTS,
  DNA_FOODS_STUDY,
  DNA_GAPS,
  DNA_HYPOTHESIS,
  DNA_MARKERS,
  DNA_UNLOCKS,
  HAPLOGROUP_NOTE,
  HYPOTHESIS_LABEL,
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

type Side = "true" | "theory";
type TrueView = "record" | "chart" | "chromosomes" | "lines" | "calibration";
type TheoryView = "hypothesis" | "unlocking";

const TRUE_VIEWS: Array<{ id: TrueView; label: string }> = [
  { id: "record", label: "The Record" },
  { id: "chart", label: "The Chart" },
  { id: "chromosomes", label: "The Chromosomes" },
  { id: "lines", label: "The Lines" },
  { id: "calibration", label: "Calibration — the Measured Self" },
];

const THEORY_VIEWS: Array<{ id: TheoryView; label: string }> = [
  { id: "hypothesis", label: "The Hypothesis" },
  { id: "unlocking", label: "The Unlocking" },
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
      <DnaHelix height={120} />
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

/**
 * THE CALIBRATION VIEW — SIDE ONE (owner order 2026-12-14
 * ~16:29 CST): his measured self, beside his genetic
 * record. The faces read ONLY what he has entered
 * (dnaCalibration.ts carries the law): a measure he has
 * not given reads NOT YET MEASURED, in those words. The
 * entry form and the photo upload are his hands on the
 * record; a picture's caption is his words, and the record
 * adds nothing to it — nothing is inferred from a photo.
 * His confirmed photograph — the one the gate's logical
 * visual comparison uses — stands on the home core as the
 * gate's reference; it is named here, never copied here.
 */
function CalibrationView() {
  const [record, setRecord] = useState<CalibrationRecord>(() => loadCalibration());
  const [saveNote, setSaveNote] = useState<string | null>(null);
  const [kind, setKind] = useState<CalibrationKind>("weight");
  const [label, setLabel] = useState("");
  const [value, setValue] = useState("");
  const [caption, setCaption] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);

  const apply = (next: CalibrationRecord) => {
    setRecord(next);
    setSaveNote(
      saveCalibration(next)
        ? null
        : "The record could not be kept on this device — its store is full or closed. The entry stands on this screen only.",
    );
  };

  const addEntry = () => {
    const v = value.trim();
    if (!v) return;
    const entry = {
      id: `cal-${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
      kind,
      label: label.trim(),
      value: v,
      at: Date.now(),
    };
    apply({ ...record, entries: [...record.entries, entry] });
    setLabel("");
    setValue("");
  };

  const addPhoto = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 720;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const photo = {
          id: `calp-${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
          caption: caption.trim(),
          dataUrl: canvas.toDataURL("image/jpeg", 0.82),
          at: Date.now(),
        };
        apply({ ...record, photos: [...record.photos, photo] });
        setCaption("");
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const strengthEntries = record.entries.filter((e) => e.kind === "strength");
  const eyeEntries = record.entries.filter((e) => e.kind === "eyes");
  const weight = latestOfKind(record, "weight");

  return (
    <div className="window-dna__view">
      <h3>Calibration — the measured self</h3>
      <p className="window-dna__line">
        SIDE ONE — THE TRUE RECORD. This record holds only what you enter and the pictures
        you add. A measure you have not given reads {NOT_YET_MEASURED} — nothing here is
        guessed, estimated, or read off a picture.
      </p>
      <section className="window-dna__part">
        <h4>Weight</h4>
        <p className="window-dna__line">
          {weight ? (
            <>
              <strong>{weight.value}</strong> — entered{" "}
              {new Date(weight.at).toLocaleDateString("en-US")}
            </>
          ) : (
            <strong>{NOT_YET_MEASURED}</strong>
          )}
        </p>
      </section>
      <section className="window-dna__part">
        <h4>Strength</h4>
        {strengthEntries.length === 0 ? (
          <p className="window-dna__line">
            <strong>{NOT_YET_MEASURED}</strong>
          </p>
        ) : (
          <ul className="window-dna__facts">
            {strengthEntries.map((e) => (
              <li key={e.id}>
                {e.label ? <strong>{e.label}</strong> : "Strength"} — {e.value} ·{" "}
                {new Date(e.at).toLocaleDateString("en-US")}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="window-dna__part">
        <h4>His eyes — the photo record</h4>
        <p className="window-dna__note">
          His confirmed photograph stands as the gate&rsquo;s reference for its logical
          visual comparison — held on the home core, not copied into this record. What he
          states about his eyes stands below, in his words.
        </p>
        {eyeEntries.length === 0 ? (
          <p className="window-dna__line">
            <strong>{NOT_YET_MEASURED}</strong>
          </p>
        ) : (
          <ul className="window-dna__facts">
            {eyeEntries.map((e) => (
              <li key={e.id}>
                {e.value} · {new Date(e.at).toLocaleDateString("en-US")}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="window-dna__part">
        <h4>Add a measure</h4>
        <div className="window-dna__cal-form">
          <label>
            Kind
            <select
              value={kind}
              onChange={(event) => setKind(event.target.value as CalibrationKind)}
            >
              <option value="weight">Weight</option>
              <option value="strength">Strength</option>
              <option value="eyes">Eyes</option>
              <option value="note">Note</option>
            </select>
          </label>
          <label>
            Label
            <input
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              placeholder="e.g. bench press"
            />
          </label>
          <label>
            Value, in your words
            <input
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder="e.g. 185 lb"
            />
          </label>
          <button
            type="button"
            className="window-dna__nav-item"
            onClick={addEntry}
            disabled={!value.trim()}
          >
            Enter it
          </button>
        </div>
        {record.entries
          .filter((e) => e.kind === "note")
          .map((e) => (
            <p className="window-dna__note" key={e.id}>
              {e.label ? `${e.label} — ` : ""}
              {e.value} · {new Date(e.at).toLocaleDateString("en-US")}
            </p>
          ))}
      </section>
      <section className="window-dna__part">
        <h4>Calibration pictures — his, added by his hand</h4>
        <div className="window-dna__cal-form">
          <label>
            Caption — what you state with the picture
            <input
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              placeholder="In your words"
            />
          </label>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            aria-label="Add a calibration picture"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) addPhoto(file);
              event.target.value = "";
            }}
          />
        </div>
        {record.photos.length === 0 ? (
          <p className="window-dna__line">
            No pictures yet — the record holds none it was not given.
          </p>
        ) : (
          <div className="window-dna__cal-photos">
            {record.photos.map((photo) => (
              <figure key={photo.id} className="window-dna__cal-photo">
                <img src={photo.dataUrl} alt={photo.caption || "A calibration picture he added"} />
                <figcaption>
                  {photo.caption || "No caption — his picture, his words to come."} ·{" "}
                  {new Date(photo.at).toLocaleDateString("en-US")}
                </figcaption>
                <button
                  type="button"
                  className="window-dna__nav-item"
                  onClick={() =>
                    apply({ ...record, photos: record.photos.filter((p) => p.id !== photo.id) })
                  }
                >
                  Remove
                </button>
              </figure>
            ))}
          </div>
        )}
      </section>
      {saveNote && <p className="window-dna__note">{saveNote}</p>}
    </div>
  );
}

/**
 * THE HYPOTHESIS VIEW — SIDE TWO (owner orders 2026-12-14
 * ~16:27 and ~16:29 CST): the super soldier / super cyber
 * soldier thought experiment, on the theory side of the
 * wall, carrying its label on its face. The data is
 * DNA_HYPOTHESIS (dnaArea.ts) — reasoning only, worked
 * from the true record, with what would have to be true
 * stated beside every claim. No procedures, no protocols,
 * nothing presented as achievable or advisable.
 */
function HypothesisView() {
  return (
    <div className="window-dna__view window-dna__theory">
      <p className="window-dna__theory-label">{HYPOTHESIS_LABEL}</p>
      <h3>{DNA_HYPOTHESIS.title}</h3>
      <p className="window-dna__line">{DNA_HYPOTHESIS.framing}</p>
      {DNA_HYPOTHESIS.claims.map((claim) => (
        <article key={claim.ground} className="window-dna__marker window-dna__marker--theory">
          <p className="window-dna__call">The ground, from the true record: {claim.ground}</p>
          <p>{claim.claim}</p>
          <p className="window-dna__note">What would have to be true: {claim.wouldTake}</p>
          <p className="window-dna__sim-tag">{HYPOTHESIS_LABEL}</p>
        </article>
      ))}
      {/* FOODS AGAINST THE RECORD (owner order 2026-12-14
          ~19:29 EST): the foods study's summary block stands
          on this side, under this side's label — graded
          study lines worked from his measured markers, no
          amounts, no prescription. */}
      <article className="window-dna__marker window-dna__marker--theory">
        <p className="window-dna__call">{DNA_FOODS_STUDY.heading}</p>
        {DNA_FOODS_STUDY.lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
        <p className="window-dna__note">{DNA_FOODS_STUDY.closing}</p>
        <p className="window-dna__sim-tag">{HYPOTHESIS_LABEL}</p>
      </article>
      <p className="window-dna__line">{DNA_HYPOTHESIS.closing}</p>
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
  // THE TWO SIDES (owner order 2026-12-14 ~16:29 CST):
  // the wall is structural — the side chooses the whole
  // nav and the whole view set, and each side's face
  // carries its own label: TRUE on this side, THEORY on
  // the other.
  const [side, setSide] = useState<Side>("true");
  const [trueView, setTrueView] = useState<TrueView>("record");
  const [theoryView, setTheoryView] = useState<TheoryView>("hypothesis");
  return (
    <div className="window-dna">
      <p className="window-dna__source">{DNA_AREA_SOURCE}</p>
      <div className="window-dna__sides" role="tablist" aria-label="The two sides of the DNA area">
        <button
          type="button"
          role="tab"
          aria-selected={side === "true"}
          className={`window-dna__side${side === "true" ? " is-active" : ""}`}
          onClick={() => setSide("true")}
        >
          SIDE ONE — THE TRUE RECORD
          <span className="window-dna__side-sub">That&rsquo;s true DNA — the record, and the measured self</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={side === "theory"}
          className={`window-dna__side window-dna__side--theory${side === "theory" ? " is-active" : ""}`}
          onClick={() => setSide("theory")}
        >
          SIDE TWO — THE THEORY
          <span className="window-dna__side-sub">The super soldier hypothesis — {HYPOTHESIS_LABEL}</span>
        </button>
      </div>
      {side === "true" ? (
        <>
          <nav className="window-dna__nav" aria-label="Side one — the true record">
            {TRUE_VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                className={
                  trueView === v.id ? "window-dna__nav-item is-active" : "window-dna__nav-item"
                }
                onClick={() => setTrueView(v.id)}
              >
                {v.label}
              </button>
            ))}
          </nav>
          {trueView === "record" && (
            <RecordView mark={mark} segment={segment ?? null} onStepSegment={onStepSegment} />
          )}
          {trueView === "chart" && <ChartView />}
          {trueView === "chromosomes" && <ChromosomesView />}
          {trueView === "lines" && <LinesView />}
          {trueView === "calibration" && <CalibrationView />}
        </>
      ) : (
        <>
          <nav className="window-dna__nav" aria-label="Side two — the theory">
            {THEORY_VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                className={
                  theoryView === v.id ? "window-dna__nav-item is-active" : "window-dna__nav-item"
                }
                onClick={() => setTheoryView(v.id)}
              >
                {v.label}
              </button>
            ))}
          </nav>
          {theoryView === "hypothesis" && <HypothesisView />}
          {theoryView === "unlocking" && <UnlockingView />}
        </>
      )}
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
