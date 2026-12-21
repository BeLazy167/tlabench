import { useEffect, useMemo, useState } from "react";
import type { BenchData } from "../types";
import { check, dieHard, type Found } from "../lib/modelcheck";
import { useInView, useReducedMotion } from "../lib/hooks";

const W = 480;
const H = 186;
const PAD_X = 22;
const PAD_Y = 20;
const STEP_MS = 95;
const TRACE_MS = 170;

/** Where each state sits: one column per search depth, in the order the search found them. */
function layout(found: Found[], depths: number): Map<string, { x: number; y: number }> {
  const columns = new Map<number, Found[]>();
  for (const f of found) columns.set(f.depth, [...(columns.get(f.depth) ?? []), f]);
  const at = new Map<string, { x: number; y: number }>();
  for (const [depth, column] of columns) {
    column.forEach((f, i) => {
      at.set(f.key, {
        x: PAD_X + (depth * (W - 2 * PAD_X)) / (depths - 1),
        y: PAD_Y + ((i + 0.5) * (H - 2 * PAD_Y)) / column.length,
      });
    });
  }
  return at;
}

/**
 * The page checks a real TLA+ model while the visitor watches.
 *
 * It runs a breadth-first search of DieHard, draws each state as the search finds it, and stops
 * where TLC stops: at the first state that breaks the invariant. Then it draws the trace back to
 * the initial state. The counters are the search's own, in the words TLC prints.
 *
 * @param d The site data. Its DieHard entry holds the trace length Java TLC reported in the benchmark.
 */
export function HeroCheck({ d }: { d: BenchData }) {
  const search = useMemo(() => check(dieHard), []);
  const at = useMemo(() => layout(search.found, search.depths), [search]);
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>();
  const total = search.found.length;
  const [run, setRun] = useState(0);
  const [found, setFound] = useState(reduced ? total : 0);
  const [traced, setTraced] = useState(reduced ? search.trace.length : 0);
  const started = inView || found > 0;

  useEffect(() => {
    if (reduced) {
      setFound(total);
      setTraced(search.trace.length);
      return;
    }
    if (!started) return;
    // One timer at a time, and the cleanup stops it, so a replay or an unmount leaves nothing running.
    let timer = 0;
    let f = 0;
    let t = 0;
    const tick = () => {
      if (f < total) {
        f++;
        setFound(f);
        timer = window.setTimeout(tick, f === total ? 520 : STEP_MS);
      } else if (t < search.trace.length) {
        t++;
        setTraced(t);
        timer = window.setTimeout(tick, TRACE_MS);
      }
    };
    setFound(0);
    setTraced(0);
    timer = window.setTimeout(tick, 380);
    return () => window.clearTimeout(timer);
  }, [run, reduced, started, total, search]);

  const last = search.found[Math.max(found, 1) - 1] as Found;
  const violated = found === total && search.trace.length > 0;
  const done = violated && traced === search.trace.length;
  const traceKeys = search.trace.slice(0, traced).map((s) => s.key);
  const model = d.models.find((m) => m.id === "DieHard");
  const tlcAgrees = model?.trace === search.trace.length;

  return (
    <div className="mc" ref={ref}>
      <pre className="mc-spec" aria-label="The DieHard specification">
        <span className="tla-def">Init</span>
        {"      == small = 0 /\\ big = 0\n"}
        <span className="tla-def">Next</span>
        {"      == FillSmallJug \\/ FillBigJug \\/ EmptySmallJug\n             \\/ EmptyBigJug \\/ SmallToBig \\/ BigToSmall\n"}
        <span className="tla-def">NotSolved</span>
        {" == big # 4"}
      </pre>

      <svg
        className="mc-graph"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`State graph of DieHard. A breadth-first search finds ${total} distinct states and a ${search.trace.length}-state trace to a state where the big jug holds 4, which breaks the invariant NotSolved.`}
      >
        {search.found.map((s, i) => {
          if (s.parent === null) return null;
          const a = at.get(s.parent);
          const b = at.get(s.key);
          if (!a || !b) return null;
          const onTrace = traceKeys.includes(s.key) && traceKeys.includes(s.parent);
          return (
            <line
              key={s.key}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              className={`mc-edge${i < found ? " is-on" : ""}${onTrace ? " is-trace" : ""}`}
            />
          );
        })}
        {search.found.map((s, i) => {
          const p = at.get(s.key);
          if (!p) return null;
          const breaks = search.trace.at(-1)?.key === s.key;
          const cls = `mc-node${i < found ? " is-on" : ""}${i === found - 1 && !done ? " is-new" : ""}${traceKeys.includes(s.key) ? " is-trace" : ""}${breaks ? " is-bad" : ""}`;
          return (
            <g key={s.key} className={cls} transform={`translate(${p.x} ${p.y})`}>
              <circle r={14} />
              <text y={4} textAnchor="middle">
                {s.key}
              </text>
            </g>
          );
        })}
      </svg>

      <p className="mc-status" role="status">
        {violated ? <span className="mc-error">Error: Invariant NotSolved is violated.</span> : <span>Checking DieHard, breadth-first…</span>}{" "}
        {found > 0 && (
          <span>
            {last.generated} states generated, {found} distinct states found, {last.queued} states left on queue.
          </span>
        )}
      </p>
      <p className={`mc-trace${done ? " is-on" : ""}`}>
        {search.trace.map((s, i) => (
          <span key={s.key} className={i < traced ? "is-on" : undefined}>
            {i > 0 && <span aria-hidden="true"> → </span>}
            {s.action ?? "Init"}
          </span>
        ))}
      </p>
      <p className="mc-foot">
        Checked in your browser:{" "}
        {model?.source_url ? (
          <a href={model.source_url} target="_blank" rel="noreferrer">
            DieHard.tla
          </a>
        ) : (
          "DieHard.tla"
        )}
        . Each state is (small jug, big jug).
        {tlcAgrees && ` Java TLC finds the same ${search.trace.length}-state trace.`}{" "}
        <button type="button" className="mc-replay" onClick={() => setRun((n) => n + 1)} disabled={reduced}>
          Replay
        </button>
      </p>
    </div>
  );
}
