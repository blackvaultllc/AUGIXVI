/**
 * THE IDEAS BENCH — the panel (owner order, voice call
 * 2026-12-15): a section in his Office where his own ideas
 * toward the NASA OSDR data are kept and judged the way
 * NASA judges, so the system can compare at any time — his
 * ideas, the data NASA has, and the data that exists in the
 * whole published record — and form candidate solutions.
 *
 * Each idea stands as a card: his framing, its source file,
 * its grade on the challenge's five criteria at their
 * official weights, and the three comparisons — against
 * NASA's data, against the published record, and the gap
 * neither holds. The data is ideasBench.ts; the grades are
 * the source files' own, never invented here.
 *
 * THE INTAKE, STATED PLAINLY ON THE PANEL: ideas he speaks
 * are filed here and judged the same way — a standing
 * practice, done by hand when he speaks an idea. The bench
 * does not claim to listen on its own.
 */
import { IDEAS_BENCH, IDEAS_BENCH_STATE, NASA_JUDGING_CRITERIA } from "./ideasBench";

export function IdeasBenchPanel() {
  return (
    <div className="ideas-bench">
      <p className="ideas-bench__plate">The Ideas Bench</p>
      <p className="ideas-bench__intake">
        Ideas you speak are filed here and judged the same way. Filing is a
        standing practice, done by hand when you speak an idea — this bench
        does not listen on its own.
      </p>
      <p className="ideas-bench__weights">
        Judged the way NASA judges:{" "}
        {NASA_JUDGING_CRITERIA.map((criterion) => (
          <span key={criterion.name} className="ideas-bench__weight">
            {criterion.name} {criterion.weight}%
          </span>
        ))}
      </p>

      {IDEAS_BENCH.map((idea) => (
        <article key={idea.id} className="ideas-bench__card" aria-label={idea.title}>
          <h3 className="ideas-bench__title">{idea.title}</h3>
          <p className="ideas-bench__framing">{idea.framing}</p>
          <p className="ideas-bench__meta">
            <span className="ideas-bench__meta-item">Track: {idea.track}</span>
            <span className="ideas-bench__meta-item">Source: {idea.sourceFile}</span>
            <span className="ideas-bench__overall">Overall: {idea.overall}</span>
          </p>

          <div className="ideas-bench__criteria">
            {idea.criteria.map((criterion) => (
              <div key={criterion.name} className="ideas-bench__criterion">
                <p className="ideas-bench__criterion-head">
                  <span className="ideas-bench__criterion-name">
                    {criterion.name} — {criterion.weight}%
                  </span>
                  <span className="ideas-bench__grade">{criterion.grade}</span>
                </p>
                <p className="ideas-bench__basis">{criterion.basis}</p>
              </div>
            ))}
          </div>

          <div className="ideas-bench__compare">
            <div className="ideas-bench__column">
              <p className="ideas-bench__column-head">Against NASA&rsquo;s data</p>
              <p className="ideas-bench__column-body">{idea.againstNasaData}</p>
            </div>
            <div className="ideas-bench__column">
              <p className="ideas-bench__column-head">Against the published record</p>
              <p className="ideas-bench__column-body">{idea.againstPublished}</p>
            </div>
            <div className="ideas-bench__column ideas-bench__column--gap">
              <p className="ideas-bench__column-head">The gap</p>
              <p className="ideas-bench__column-body">{idea.theGap}</p>
            </div>
          </div>

          {idea.limits && (
            <div className="ideas-bench__limits">
              <p className="ideas-bench__limits-head">Standing limits filed with this idea</p>
              {idea.limits.map((limit) => (
                <p key={limit.slice(0, 32)} className="ideas-bench__limit">
                  {limit}
                </p>
              ))}
            </div>
          )}
        </article>
      ))}

      <p className="ideas-bench__state">{IDEAS_BENCH_STATE}</p>
    </div>
  );
}
