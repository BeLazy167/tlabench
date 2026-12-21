import { useEffect, useMemo, useState } from "react";
import type { BenchData } from "../types";
import { check, dieHard, type Found } from "../lib/modelcheck";
import { useInView, useReducedMotion } from "../lib/hooks";

const W = 480;
const H = 186;
const PAD_X = 22;
const PAD_Y = 20;
const STEP_MS = 95;
const TRACE_MS = 600;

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
  // The jugs show the state the trace replay has reached. Before the replay they are empty, as in Init.
  const step = traced > 0 ? search.trace[traced - 1] : undefined;
  const [small, big] = (step?.key ?? "0,0").split(",").map(Number) as [number, number];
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
              pathLength={1}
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
          const cls = `mc-node${i < found ? " is-on" : ""}${i === found - 1 && !violated ? " is-new" : ""}${traceKeys.includes(s.key) ? " is-trace" : ""}${breaks && violated ? " is-bad" : ""}`;
          return (
            <g key={s.key} className={cls} transform={`translate(${p.x} ${p.y})`}>
              {breaks && violated && <circle key={run} className="mc-ring" r={14} />}
              <g className="mc-pop">
                <circle r={14} />
                <text y={4} textAnchor="middle">
                  {s.key}
                </text>
              </g>
            </g>
          );
        })}
      </svg>

      <div className="mc-lower">
        <Jugs small={small} big={big} action={step?.action ?? null} stepKey={`${run}:${traced}`} solved={done} />
        <div className="mc-words">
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
        </div>
      </div>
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

const GALLON = 20;

/**
 * The two jugs of the puzzle, filled to the state the trace replay has reached.
 *
 * The counterexample TLC prints is a list of states. Drawn as water, the same list is the solution:
 * fill the big jug, pour into the small one, empty it, and so on until the big jug holds 4.
 *
 * @param small Gallons in the 3 gallon jug.
 * @param big Gallons in the 5 gallon jug.
 * @param action The action that led to this state, which decides where the water moves.
 * @param stepKey Changes on every step, so the pour line draws again.
 * @param solved True when the replay has reached the state that breaks the invariant.
 */
function Jugs({ small, big, action, stepKey, solved }: { small: number; big: number; action: string | null; stepKey: string; solved: boolean }) {
  const flow =
    action === "BigToSmall" ? "M99 10 C78 -8 48 8 33 46"
    : action === "SmallToBig" ? "M33 50 C48 6 78 -8 99 10"
    : action === "FillBigJug" ? "M99 -6 V12"
    : action === "FillSmallJug" ? "M33 34 V52"
    : null;
  return (
    <div className="mc-jugs" role="img" aria-label={`Small jug: ${small} of 3 gallons. Big jug: ${big} of 5 gallons.`}>
      <div className="mc-jug" style={{ height: 3 * GALLON }}>
        <span className={`mc-water${small === 0 ? " is-empty" : ""}`} style={{ height: small * GALLON }} />
      </div>
      <div className={`mc-jug${solved ? " is-solved" : ""}`} style={{ height: 5 * GALLON }}>
        <span className={`mc-water${big === 0 ? " is-empty" : ""}`} style={{ height: big * GALLON }} />
      </div>
      <span className="mc-jug-label">small = {small}</span>
      <span className={`mc-jug-label${solved ? " is-solved" : ""}`}>big = {big}</span>
      {flow && (
        <svg className="mc-flow" viewBox="0 -10 132 120" aria-hidden="true">
          <path key={stepKey} d={flow} pathLength={1} />
        </svg>
      )}
    </div>
  );
}
