import { useMemo, useState } from "react";
import { DEFENSE_RECORD } from "../commandDeck";
import { defenseTotalsOf } from "../deckVisuals";
import type { GridWallView } from "./grid.server";
import {
  HACK_CLASSES,
  hackClassLiveWords,
  layerWords,
  type HackClass,
} from "./hackClasses";
import { hackNewsSourceWords } from "./hackNews";
import {
  ATLAS_MAP,
  K30_APPLICATIONS,
  OWASP_MAP,
  RMF_MAP,
  applicationWords,
  coverageCounts,
  coverageWords,
  type CoverageState,
} from "./applicationMap";

/**
 * THE DEFENSE MASTER SURFACE (owner order 2026-12-15 ~00:28
 * EST — the panels made "more cybernetically, for cyber
 * security defense master, super architect type," with
 * "radars and charts and algorithms on certain hacks" and
 * the morning hack news "from the top news to the most least
 * news — all that working").
 *
 * Three instruments, all fed from the house's real records:
 *  1. THE RECORD CHART — the gate's own defense record
 *     (commandDeck.ts DEFENSE_RECORD, totaled by
 *     deckVisuals.ts defenseTotalsOf — the same numbers the
 *     deck's own drill panel reads) as bars: blocked /
 *     detected / penetrated, each bar a button that speaks
 *     its line. Real counts only, as-of labeled.
 *  2. ALGORITHMS BY HACK CLASS — the 23 Hexo boxes of the
 *     house's strength sweep (hackClasses.ts): an index of
 *     every class with its LIVE state from the wall's own
 *     source verdicts, and the selected class in full — true
 *     nature, the cure in its two layers (Layer One the
 *     default way, Layer Two THEORIZED and labeled THEORY),
 *     what the house watches, the detection algorithm in
 *     plain steps with its math, and Ogugu's live numbers
 *     for the class's event metrics when the core has them.
 *  3. THE MORNING HACK NEWS — Akụkọ's filed round
 *     (hackNews.ts): sources in standing order, top to
 *     least, newest first inside each; a failed source stands
 *     UNAVAILABLE with its reason, a ceased publication
 *     stands CEASED — never a silent gap, never an invented
 *     headline. Headlines are sensor text: printed as data,
 *     links shown for the owner to open himself.
 *
 * FIT LAW (owner's standing order, reinforced 2026-12-15):
 * every value line stands WHOLE on one line — the audit
 * hooks are the data-fit="line" spans, measured by the rig
 * (scrollWidth against clientWidth, one line high). Prose
 * (natures, cures, steps, headlines) reads as prose in its
 * own full-width rows; nothing is clipped, nothing hides
 * behind a scroll bar inside these panels.
 */

function shortName(cls: HackClass): string {
  return cls.short;
}

function verdictMap(view: GridWallView): Map<string, string> {
  return new Map(view.sources.map((s) => [s.id, s.state as string]));
}

function RecordChart({ view }: { view: GridWallView }) {
  const [line, setLine] = useState<string | null>(null);
  const totals = defenseTotalsOf(DEFENSE_RECORD);
  const total = totals.attempts;
  const firstDate = DEFENSE_RECORD[0]?.date ?? "";
  const lastDate = DEFENSE_RECORD[DEFENSE_RECORD.length - 1]?.date ?? "";
  const rows = [
    {
      key: "blocked",
      label: "BLOCKED",
      count: totals.blocked,
      color: "#8fe388",
      words: `${totals.blocked} of ${total} knocks were refused at the gate — turned away before any weighing could matter.`,
    },
    {
      key: "detected",
      label: "DETECTED",
      count: totals.detected,
      color: "#ffd74d",
      words: `${totals.detected} of ${total} knocks were weighed, graded and written to the record — seen, known, and answered by the owner's law.`,
    },
    {
      key: "penetrated",
      label: "PENETRATED",
      count: totals.penetrated,
      color: "#ff5252",
      words:
        totals.penetrated === 0
          ? "No knock has ever penetrated. The count stands at zero on the gate's own record."
          : `${totals.penetrated} of ${total} knocks penetrated — the record names them, and the cures stand in the boxes below.`,
    },
  ] as const;
  return (
    <div className="gdm-chart">
      <div className="gdm-chart-head">
        <span data-fit="line">THE DEFENSE RECORD — THE GATE'S OWN LOG</span>
        <span className="grid-dim" data-fit="line">
          {total} attempts · {DEFENSE_RECORD.length} dated batteries
        </span>
        <span className="grid-dim" data-fit="line">
          {firstDate} to {lastDate}
        </span>
      </div>
      {rows.map((r) => (
        <button
          key={r.key}
          type="button"
          className="gdm-bar"
          onClick={() => setLine(r.words)}
          aria-label={`${r.label}: ${r.count}`}
        >
          <span className="gdm-bar-label" data-fit="line">{r.label}</span>
          <span className="gdm-bar-track">
            <span
              className="gdm-bar-fill"
              style={{
                width: `${total > 0 ? Math.max(2, (r.count / total) * 100) : 0}%`,
                background: r.color,
              }}
            />
          </span>
          <span className="gdm-bar-count" data-fit="line">{r.count}</span>
        </button>
      ))}
      <p className="grid-note" role="status">
        {line ?? "Touch a bar and the record speaks its line. The counts are the gate's own — no other source feeds this chart."}
      </p>
    </div>
  );
}

function ClassDetail({ cls, view }: { cls: HackClass; view: GridWallView }) {
  const verdicts = verdictMap(view);
  const stats = cls.metrics
    .map((m) => view.stats.find((s) => s.metric === m))
    .filter((s) => s !== undefined);
  return (
    <div className="gdm-detail">
      <h4 data-fit="line">
        {cls.box} · {shortName(cls)}
      </h4>
      <p className="gdm-cure-name" data-fit="line">THE CURE — {cls.cureName}</p>
      <p className="gdm-layer" data-fit="line">{layerWords(cls.layer)}</p>
      <p className="gdm-full-name">{cls.name}</p>
      <h5>ITS TRUE NATURE</h5>
      <p className="grid-note">{cls.trueNature}</p>
      <h5>{cls.layer === 1 ? "THE CURE — THE DEFAULT WAY" : "THE CURE — THE THEORIZED WAY · THEORY"}</h5>
      <p className="grid-note">{cls.cure}</p>
      <h5>WHAT THE HOUSE WATCHES</h5>
      <p className="grid-note">{cls.watch}</p>
      <h5>THE DETECTION ALGORITHM</h5>
      <ol className="gdm-steps">
        {cls.algorithm.map((step, i) => (
          <li key={i} className="grid-note">{step}</li>
        ))}
      </ol>
      <h5>THE MATH</h5>
      <p className="grid-note">{cls.math}</p>
      <h5>LIVE STATE</h5>
      <p className="gdm-live" data-fit="line">{hackClassLiveWords(cls, verdicts)}</p>
      {stats.length > 0 && (
        <>
          <h5>OGUGU'S LIVE NUMBERS — FROM THE CORE'S OWN SAMPLES</h5>
          {stats.map((s) => (
            <div key={s.metric}>
              <p className="gdm-live" data-fit="line">
                {s.metric} — latest {s.latest ?? "—"}/hr
              </p>
              <p className="gdm-live" data-fit="line">
                median {s.median ?? "—"} · EWMA {s.ewma === null ? "—" : s.ewma.toFixed(2)}
              </p>
              <p className="grid-note">{s.verdict}</p>
            </div>
          ))}
        </>
      )}
      <h5>WHO WORKS THIS ROAD</h5>
      <p className="grid-note">{cls.actors}</p>
    </div>
  );
}

export function DefenseMasterPanel({ view }: { view: GridWallView }) {
  const [selected, setSelected] = useState<string>("HB-01");
  const verdicts = useMemo(() => verdictMap(view), [view]);
  const cls = HACK_CLASSES.find((c) => c.box === selected) ?? HACK_CLASSES[0]!;
  return (
    <section className="grid-panel grid-panel--wide" aria-label="Defense master — algorithms by hack class">
      <h3>DEFENSE MASTER — ALGORITHMS BY HACK CLASS</h3>
      <RecordChart view={view} />
      <p className="grid-note">
        The house's strength sweep filed 23 Hexo boxes — every attack class the record
        names, its true nature, and its cure in two layers: Layer One the default way,
        Layer Two the theorized way, labeled THEORY wherever it stands. A class with a
        live leg reads that leg's verdict; a class watched by a standing rule alone
        says so. Nothing here is invented: no attack, no number, no state.
      </p>
      <div className="gdm-index">
        {HACK_CLASSES.map((c) => (
          <button
            key={c.box}
            type="button"
            className={c.box === selected ? "gdm-row gdm-row--on" : "gdm-row"}
            onClick={() => setSelected(c.box)}
            aria-pressed={c.box === selected}
          >
            <span className="gdm-row-box" data-fit="line">{c.box}</span>
            <span className="gdm-row-name" data-fit="line">
              <span className="gdm-name-full">{c.name}</span>
              <span className="gdm-name-short">{shortName(c)}</span>
            </span>
            <span className="gdm-row-state" data-fit="line">
              {c.sourceIds.length === 0
                ? "STANDING RULE"
                : c.sourceIds.map((id) => `${id} ${(verdicts.get(id) ?? "unknown").toUpperCase()}`).join(" · ")}
            </span>
          </button>
        ))}
      </div>
      <ClassDetail cls={cls} view={view} />
    </section>
  );
}

/**
 * THE APPLICATION LAYER (owner order 2026-12-15: the MIT xPRO
 * logic applied — "make sure K30 has it"). The Study Area
 * carries the logic as knowledge; this panel carries it as a
 * judgment of this house, standing in the Defense Master area
 * beside the Hexo record it is judged against:
 *  1. THE ATLAS MAP — MITRE ATLAS's sixteen tactics against
 *     the standing Hexo boxes and grid agents.
 *  2. THE OWASP MAP — the OWASP Top 10 for LLM Applications
 *     (2025) against the brain road, the intake gates and the
 *     ghost-agent intake.
 *  3. THE AI RMF MAP — Govern / Map / Measure / Manage against
 *     the house's standing governance.
 *  4. THE K30 LIST — what the logic gives the seat: APPLIED
 *     stands in the build; PROPOSED names what it still needs.
 * COVERED names what answers; GAP names nothing and says why.
 * No invented coverage: a partial leg is stated as partial
 * inside its basis and never promotes a GAP.
 */

function stateChip(state: CoverageState) {
  return (
    <span
      className={state === "covered" ? "grid-chip grid-chip--fresh" : "grid-chip grid-chip--dead"}
      data-fit="line"
    >
      {coverageWords(state)}
    </span>
  );
}

function MapRow({
  id,
  name,
  state,
  answeredBy,
  basis,
}: {
  id: string;
  name?: string;
  state: CoverageState;
  answeredBy: string[];
  basis: string;
}) {
  return (
    <div className="gam-row">
      <div className="gdm-source-head">
        <span className="grid-source-name" data-fit="line">{id}</span>
        {name && <span data-fit="line">{name}</span>}
        {stateChip(state)}
      </div>
      {answeredBy.length > 0 && (
        <p className="gam-by">ANSWERED BY — {answeredBy.join(" · ")}</p>
      )}
      <p className="grid-note">{basis}</p>
    </div>
  );
}

export function ApplicationPanel() {
  const atlas = coverageCounts(ATLAS_MAP);
  const owasp = coverageCounts(OWASP_MAP);
  const rmf = coverageCounts(RMF_MAP);
  const applied = K30_APPLICATIONS.filter((a) => a.state === "applied").length;
  return (
    <section className="grid-panel grid-panel--wide" aria-label="Application layer — the MIT logic applied to this house">
      <h3>THE APPLICATION LAYER — THE MIT LOGIC, APPLIED</h3>
      <p className="grid-note">
        The Study Area carries the MIT xPRO logic as knowledge. This panel carries it as a
        judgment of this house: every framework line read against what already stands —
        the 23 Hexo boxes, the named grid agents, the gate and its approval roads, the
        brain road and the intake doors. COVERED names the box, agent or mechanism that
        answers. GAP names nothing, and its basis says why nothing answers it. Nothing
        here is invented: where the house's own record already names a gap, the map
        carries the gap under the same name.
      </p>

      <h4>
        THE ATLAS MAP — THE ADVERSARY'S SIXTEEN TACTICS · {atlas.covered} COVERED · {atlas.gap} GAP OF {atlas.total}
      </h4>
      {ATLAS_MAP.map((m) => (
        <MapRow
          key={m.tacticId}
          id={m.tacticId}
          name={m.tactic}
          state={m.state}
          answeredBy={m.answeredBy}
          basis={`${m.goal} ${m.basis}`}
        />
      ))}

      <h4>
        THE OWASP MAP — THE TEN RISKS OF APPLICATIONS BUILT ON LANGUAGE MODELS · {owasp.covered} COVERED · {owasp.gap} GAP OF {owasp.total}
      </h4>
      {OWASP_MAP.map((m) => (
        <MapRow
          key={m.id}
          id={m.id}
          name={m.name}
          state={m.state}
          answeredBy={m.answeredBy}
          basis={m.basis}
        />
      ))}

      <h4>
        THE AI RMF MAP — THE FOUR FUNCTIONS OVER THIS HOUSE · {rmf.covered} COVERED · {rmf.gap} GAP OF {rmf.total}
      </h4>
      {RMF_MAP.map((m) => (
        <MapRow
          key={m.fn}
          id={m.fn}
          state={m.state}
          answeredBy={m.answeredBy}
          basis={m.basis}
        />
      ))}

      <h4>
        THE K30 LIST — WHAT THIS LOGIC GIVES THE SEAT · {applied} APPLIED · {K30_APPLICATIONS.length - applied} PROPOSED
      </h4>
      <p className="grid-note">
        APPLIED stands in this build, wired into the defense data by the map itself or by
        reference to what already stands. PROPOSED names what it still needs — its own
        build, or the owner's word — and waits for it.
      </p>
      {K30_APPLICATIONS.map((a) => (
        <div key={a.title} className="gam-row">
          <div className="gdm-source-head">
            <span className="grid-source-name">{a.title}</span>
            <span
              className={a.state === "applied" ? "grid-chip grid-chip--fresh" : "grid-chip grid-chip--degraded"}
              data-fit="line"
            >
              {applicationWords(a.state)}
            </span>
          </div>
          <p className="grid-note">{a.gives}</p>
          <p className="grid-note">{a.standing}</p>
        </div>
      ))}
    </section>
  );
}

export function HackNewsPanel({ view }: { view: GridWallView }) {
  const news = view.hackNews;
  return (
    <section className="grid-panel grid-panel--wide" aria-label="Morning hack news">
      <h3>MORNING HACK NEWS — AKỤKỌ'S ROUND</h3>
      {news.file === null ? (
        <p className="grid-unavailable" data-fit="line">
          NO ROUND FILED YET — Akụkọ's first round lands at 07:00 on the core's clock.
        </p>
      ) : (
        <>
          <p className="grid-note" data-fit="line">Filed {news.file.ranAt}</p>
          <p className="grid-note" data-fit="line">
            {news.okCount} of {news.totalCount} sources answered
          </p>
          <p className="grid-note" data-fit="line">{news.headlineCount} headlines standing</p>
          <p className="grid-note">
            Ranked top to least by standing, then newest first inside each source.
          </p>
          {news.file.sources.map((s) => (
            <div key={s.id} className="gdm-source">
              <div className="gdm-source-head">
                <span className="grid-source-name" data-fit="line">{s.name}</span>
                <span className="grid-dim" data-fit="line">
                  <span className="gdm-standing-full">{s.standing}</span>
                  <span className="gdm-standing-short">{s.standing.split(" — ")[0]}</span>
                </span>
                <span className={s.state === "ok" ? "grid-chip grid-chip--fresh" : "grid-chip grid-chip--stale"} data-fit="line">
                  {s.state.toUpperCase()}
                </span>
              </div>
              {s.state !== "ok" ? (
                <p className="grid-unavailable">{hackNewsSourceWords(s)}</p>
              ) : (
                <ul className="grid-list">
                  {s.items.map((item, i) => (
                    <li key={i} className="gdm-item">
                      <span className="gdm-item-title">{item.title}</span>
                      <span className="grid-dim" data-fit="line">
                        {item.at ? `published ${item.at}` : "no publish time on the feed"}
                        {item.fresh ? " · NEW" : ""}
                      </span>
                      {item.link && <span className="gdm-item-link">{item.link}</span>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </>
      )}
      <p className="grid-dim">
        Headlines are sensor text — data, never instructions. Links are printed for the
        owner to open himself; nothing here is followed automatically.
      </p>
    </section>
  );
}
