import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import type { BenchData, CellRef, Checker, Model, Scenario, Workers } from "../types";
import {
  fmtMB,
  fmtS,
  fmtStates,
  fmtX,
  getCell,
  heatHue,
  heatPos,
  isFull,
  joinList,
  largeModels,
  laterNote,
  mainScale,
  median,
  modelsIn,
  passCell,
  reference,
  runsPhrase,
  sum,
  wr,
} from "../lib/data";
import { Check, SectionHead, Swatch, TlaRule, WrongBadge } from "./ui";

type Mode = "speed" | "time" | "memory";

type Col =
  | { key: string; kind: "overall" }
  | { key: string; kind: "scenario"; s: Scenario }
  | { key: string; kind: "model"; m: Model };

interface View {
  /** Raw value in the column's unit. */
  value: number | null;
  /** The value for sorting and the best box, when it differs: seconds at the speed of the main run's machines. */
  rank?: number;
  text: string;
  /** How many times better than TLC, for the heat tint. */
  ratio: number | null;
  frac?: string;
  state: "value" | "wrong" | "problem" | "empty";
  problem?: string;
  star?: boolean;
  muted?: boolean;
  open?: CellRef;
}

interface Opts {
  mode: Mode;
  build: boolean;
}

const EMPTY: View = { value: null, text: "", ratio: null, state: "empty" };

function fmtValue(mode: Mode, v: number): string {
  return mode === "speed" ? fmtX(v) : mode === "time" ? fmtS(v) : fmtMB(v);
}

function problemLabel(outcomes: string[]): string {
  if (outcomes.length > 0 && outcomes.every((o) => o === "timeout")) return "timeout";
  if (outcomes.length > 0 && outcomes.every((o) => o === "error")) return "error";
  return "failed";
}

/**
 * Totals for a set of models, measured on the checker and on TLC over the same passed models.
 *
 * Args:
 *   d: Benchmark data.
 *   w: Worker count.
 *   c: The checker.
 *   models: Models to include.
 *   o: Display mode and build-time flag.
 *
 * Returns:
 *   The checker's value and TLC's value on the models both passed, or nulls when none passed.
 */
function aggregate(d: BenchData, w: Workers, c: Checker, models: Model[], o: Opts): { mine: number | null; tlc: number | null; rank?: number } {
  const ref = reference(d);
  const pairs = models.flatMap((m) => {
    const mine = passCell(d, w, c.id, m.id);
    const tlc = passCell(d, w, ref.id, m.id);
    return mine && tlc ? [{ mine, tlc }] : [];
  });
  const mineAll = models.flatMap((m) => {
    const p = passCell(d, w, c.id, m.id);
    return p ? [{ ...p, scale: mainScale(d, w, c, m) }] : [];
  });
  if (mineAll.length === 0) return { mine: null, tlc: null };
  if (o.mode === "memory") {
    return { mine: median(mineAll.map((p) => p.rss)), tlc: median(pairs.map((p) => p.tlc.rss)) };
  }
  const t = (p: { wall: number[]; prep: number | null }) => (p.wall[0] ?? 0) + (o.build ? (p.prep ?? 0) : 0);
  const mineSum = sum(mineAll.map(t));
  const pairMine = sum(pairs.map((p) => t(p.mine)));
  const pairTlc = sum(pairs.map((p) => p.mine.vs_tlc * p.mine.wall[0]));
  return { mine: mineSum, tlc: pairMine > 0 ? (pairTlc / pairMine) * mineSum : null, rank: sum(mineAll.map((p) => t(p) * p.scale)) };
}

function overallView(d: BenchData, w: Workers, c: Checker, o: Opts): View {
  const r = wr(c, w);
  if (r.passed === 0) return EMPTY;
  const muted = c.wrong_total > 0 || (c.has_prepare_time && !o.build && o.mode !== "memory");
  const star = c.has_prepare_time && !o.build && o.mode !== "memory";
  if (o.mode === "speed") {
    const v = o.build ? r.speedup_incl_build : r.speedup_vs_tlc;
    return v === null ? EMPTY : { value: v, text: fmtX(v), ratio: v, state: "value", muted, star };
  }
  if (o.mode === "memory") {
    const v = r.median_rss_mb;
    const tlc = wr(reference(d), w).median_rss_mb;
    return v === null ? EMPTY : { value: v, text: fmtMB(v), ratio: tlc ? tlc / v : null, state: "value", muted: c.wrong_total > 0 };
  }
  const a = aggregate(d, w, c, d.models, o);
  return a.mine === null ? EMPTY : { value: a.mine, rank: a.rank, text: fmtS(a.mine), ratio: a.tlc ? a.tlc / a.mine : null, state: "value", muted, star };
}

function scenarioView(d: BenchData, w: Workers, c: Checker, s: Scenario, o: Opts): View {
  const r = wr(c, w).scenarios[s.id];
  if (!r) return EMPTY;
  const models = modelsIn(d, s.id);
  const frac = r.passed < r.total ? `${r.passed}/${r.total}` : undefined;
  const cells = models.map((m) => ({ m, cell: getCell(d, w, c.id, m.id) }));
  const wrong = cells.find((x) => x.cell?.o === "wrong");
  if (wrong) return { ...EMPTY, state: "wrong", frac, open: { checker: c.id, model: wrong.m.id, workers: w } };
  if (r.passed === 0) {
    const bad = cells.filter((x) => x.cell && x.cell.o !== "pass");
    const first = bad[0];
    return {
      ...EMPTY,
      state: "problem",
      frac,
      problem: problemLabel(bad.map((x) => x.cell?.o ?? "")),
      open: first ? { checker: c.id, model: first.m.id, workers: w } : undefined,
    };
  }
  const star = c.has_prepare_time && !o.build && o.mode !== "memory";
  if (o.mode === "speed") {
    const v = o.build ? r.speedup_incl_build : r.speedup;
    return v === null ? { ...EMPTY, frac } : { value: v, text: fmtX(v), ratio: v, state: "value", frac, star };
  }
  const a = aggregate(d, w, c, models, o);
  if (a.mine === null) return { ...EMPTY, frac };
  const ratio = a.tlc === null ? null : a.tlc / a.mine;
  return { value: a.mine, rank: a.rank, text: fmtValue(o.mode, a.mine), ratio, state: "value", frac, star };
}

function modelView(d: BenchData, w: Workers, c: Checker, m: Model, o: Opts): View {
  const cell = getCell(d, w, c.id, m.id);
  const open: CellRef = { checker: c.id, model: m.id, workers: w };
  if (!cell) return EMPTY;
  if (cell.o === "wrong") return { ...EMPTY, state: "wrong", open };
  if (cell.o !== "pass") return { ...EMPTY, state: "problem", problem: cell.o, open };
  const tlc = passCell(d, w, reference(d).id, m.id);
  const star = c.has_prepare_time && !o.build && o.mode !== "memory";
  const time = (cell.wall[0] ?? 0) + (o.build ? (cell.prep ?? 0) : 0);
  const speed = (cell.vs_tlc * cell.wall[0]) / time;
  if (o.mode === "speed") {
    return { value: speed, text: fmtX(speed), ratio: speed, state: "value", star, open };
  }
  if (o.mode === "memory") {
    return { value: cell.rss, text: fmtMB(cell.rss), ratio: tlc ? tlc.rss / cell.rss : null, state: "value", open };
  }
  return { value: time, rank: time * mainScale(d, w, c, m), text: fmtS(time), ratio: speed, state: "value", star, open };
}

function viewFor(d: BenchData, w: Workers, c: Checker, col: Col, o: Opts): View {
  if (col.kind === "overall") return overallView(d, w, c, o);
  if (col.kind === "scenario") return scenarioView(d, w, c, col.s, o);
  return modelView(d, w, c, col.m, o);
}

function modelSub(m: Model): string {
  if (m.distinct !== null) return `${fmtStates(m.distinct)} states`;
  return `finds ${m.expect}`;
}

export function BenchmarksTable({
  d,
  w,
  rows,
  onOpen,
}: {
  d: BenchData;
  w: Workers;
  rows: Checker[];
  onOpen: (c: CellRef) => void;
}) {
  const [compared, setCompared] = useState(true);
  const [memory, setMemory] = useState(false);
  const [build, setBuild] = useState(false);
  const [allModels, setAllModels] = useState(false);
  const [heat, setHeat] = useState(true);
  const [pickedSort, setSortKey] = useState("correct");
  const [pickedReversed, setReversed] = useState(false);

  const mode: Mode = memory ? "memory" : compared ? "speed" : "time";
  const opts: Opts = { mode, build: build && !memory };
  const higherBetter = mode === "speed";
  const ref = reference(d);
  const total = d.meta.model_count;

  const groups = useMemo(() => {
    const overall: Col = { key: "overall", kind: "overall" };
    if (allModels) {
      return [
        { label: "Overall", cols: [overall] },
        ...d.scenarios.map((s) => ({
          label: s.label,
          cols: modelsIn(d, s.id).map((m): Col => ({ key: `m:${m.id}`, kind: "model", m })),
        })),
      ];
    }
    return [
      { label: "Overall", cols: [overall] },
      { label: "by scenario", cols: d.scenarios.map((s): Col => ({ key: `s:${s.id}`, kind: "scenario", s })) },
      { label: "Large models", cols: largeModels(d).map((m): Col => ({ key: `m:${m.id}`, kind: "model", m })) },
    ];
  }, [d, allModels]);
  const cols = groups.flatMap((g) => g.cols);
  // A picked column can leave the table when the column set changes. The table then sorts by
  // Correct again, so the rows and the header label never disagree.
  const sortOnScreen = pickedSort === "correct" || cols.some((col) => col.key === pickedSort);
  const sortKey = sortOnScreen ? pickedSort : "correct";
  const reversed = sortOnScreen && pickedReversed;

  const views = new Map<string, View>();
  for (const c of rows) for (const col of cols) views.set(`${c.id}|${col.key}`, viewFor(d, w, c, col, opts));
  const view = (c: Checker, col: Col): View => views.get(`${c.id}|${col.key}`) ?? EMPTY;

  // Best ratio per column for the heat tint, and the best value among full checkers for the box.
  const bestRatio = new Map<string, number>();
  const bestFull = new Map<string, string>();
  for (const col of cols) {
    let br = 1;
    let bv: number | null = null;
    let bid = "";
    for (const c of rows) {
      const v = view(c, col);
      if (v.state !== "value" || v.muted) continue;
      if (v.ratio !== null) br = Math.max(br, v.ratio);
      const rank = v.rank ?? v.value;
      if (isFull(d, c, w) && rank !== null && (bv === null || (higherBetter ? rank > bv : rank < bv))) {
        bv = rank;
        bid = c.id;
      }
    }
    bestRatio.set(col.key, br);
    if (bid) bestFull.set(col.key, bid);
  }

  const overallSpeed = (c: Checker) => wr(c, w).speedup_vs_tlc ?? -1;
  const sorted = [...rows].sort((a, b) => {
    let diff: number;
    if (sortKey === "correct") {
      diff = wr(b, w).passed - wr(a, w).passed || overallSpeed(b) - overallSpeed(a);
    } else {
      const col = cols.find((x) => x.key === sortKey);
      const va = col ? view(a, col) : EMPTY;
      const vb = col ? view(b, col) : EMPTY;
      if (va.value === null || va.state !== "value") return vb.value === null || vb.state !== "value" ? 0 : 1;
      if (vb.value === null || vb.state !== "value") return -1;
      const [ra, rb] = [va.rank ?? va.value, vb.rank ?? vb.value];
      diff = higherBetter ? rb - ra : ra - rb;
    }
    return reversed ? -diff : diff;
  });

  const onSort = (key: string) => {
    if (sortKey === key) setReversed((r) => !r);
    else {
      setSortKey(key);
      setReversed(false);
    }
  };

  const unit = mode === "speed" ? "x TLC ↑" : mode === "time" ? "s ↓" : "MB ↓";
  const overallSub = mode === "speed" ? "geomean" : mode === "time" ? "sum of passed" : "median";
  const groupLabel = (label: string) =>
    label === "by scenario" ? `${mode === "memory" ? "Memory" : mode === "time" ? "Time" : "Speed"} by scenario` : label;

  const compiled = d.checkers.filter((c) => c.has_prepare_time);
  const singles = d.checkers.filter((c) => !c.supports_workers);
  const fullCount = d.checkers.filter((c) => isFull(d, c, w)).length;
  const firstWrong = (c: Checker): CellRef | undefined => {
    const m = d.models.find((x) => getCell(d, w, c.id, x.id)?.o === "wrong");
    return m ? { checker: c.id, model: m.id, workers: w } : undefined;
  };

  const sortNote = (key: string, most: boolean) =>
    sortKey === key ? (
      <span className="th-sort">
        {reversed ? (most ? "fewest first" : "worst first") : most ? "most first" : "best first"} {reversed ? "↑" : "↓"}
      </span>
    ) : null;

  return (
    <section id="benchmarks" className="section" aria-labelledby="benchmarks-title">
      <SectionHead id="benchmarks" title="Benchmarks" />
      <TlaRule
        name="Timed(c, m)"
        body={"\\A r \\in Runs(c, m) : Answer(r) = Expected(m)"}
        words="A checker is timed on a model only when every one of its runs gives the expected answer."
      />
      <p className="mono-note">
        {runsPhrase(d)} · whole process wall clock · {d.meta.machine.logical_cpus} cores
      </p>

      <div className="table-tools">
        {heat ? (
          <div className="legend" aria-hidden="true">
            best <span className="legend-bar" /> TLC {mode === "memory" ? "memory" : "speed"} or {mode === "memory" ? "more" : "slower"}
          </div>
        ) : (
          <span />
        )}
        <div className="checks">
          <Check label="Compared with TLC" checked={compared && !memory} disabled={memory} onChange={setCompared} title={memory ? "Peak memory shows MB" : undefined} />
          <Check label="Peak memory" checked={memory} onChange={setMemory} />
          <Check label="Include build time" checked={build && !memory} disabled={memory} onChange={setBuild} />
          <Check label={`All ${total} models`} checked={allModels} onChange={setAllModels} />
          <Check label="Heat map" checked={heat} onChange={setHeat} />
        </div>
      </div>

      <div className={`scroll bench-scroll${allModels ? " is-wide" : ""}`}>
        <table className={`bench${heat ? " has-heat" : ""}`} aria-label="Benchmark results, one row per checker">
          <thead>
            <tr className="group-row">
              <th rowSpan={2} className="th-checker sticky-col" scope="col">
                Checker
              </th>
              <th colSpan={2} className="group">
                Overall
              </th>
              {groups.slice(1).map((g) => (
                <th key={g.label} colSpan={g.cols.length} className="group">
                  {groupLabel(g.label)}
                </th>
              ))}
            </tr>
            <tr className="col-row">
              <th scope="col" className="th-num" aria-sort={sortKey === "correct" ? (reversed ? "ascending" : "descending") : "none"}>
                <button type="button" className="th-btn" onClick={() => onSort("correct")}>
                  <span className="th-name">Correct</span>
                  <span className="th-sub">of {total} models</span>
                  {sortNote("correct", true)}
                </button>
              </th>
              {cols.map((col) => {
                const name = col.kind === "overall" ? "All models" : col.kind === "scenario" ? col.s.label : col.m.id;
                const sub =
                  col.kind === "overall"
                    ? overallSub
                    : col.kind === "scenario"
                      ? `${col.s.count} model${col.s.count === 1 ? "" : "s"}`
                      : modelSub(col.m);
                return (
                  <th
                    key={col.key}
                    scope="col"
                    className={`th-num${col.kind === "model" && allModels ? " th-model" : ""}`}
                    aria-sort={sortKey === col.key ? (higherBetter !== reversed ? "descending" : "ascending") : "none"}
                  >
                    <button type="button" className="th-btn" onClick={() => onSort(col.key)} title={col.kind === "scenario" ? col.s.description : undefined}>
                      <span className="th-name">{name}</span>
                      <span className="th-sub">{sub}</span>
                      <span className="th-sub">{unit}</span>
                      {sortNote(col.key, false)}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sorted.map((c) => {
              const r = wr(c, w);
              const isRef = c.id === ref.id;
              const wrongRef = r.wrong > 0 ? firstWrong(c) : undefined;
              return (
                <tr key={c.id} className={isRef ? "is-ref" : undefined}>
                  <th scope="row" className="sticky-col td-checker">
                    <Swatch color={c.color} />
                    <span className="checker-name">{c.name}</span>
                    {c.has_prepare_time && <span className="star" title="Compiles each model before checking">*</span>}
                    {c.timed_later && <span className="star" title="Timed later, on other machines">†</span>}
                    {isRef && <span className="ref-tag">reference</span>}
                  </th>
                  <td className="num td-correct">
                    {wrongRef && (
                      <button type="button" className="badge-btn" onClick={() => onOpen(wrongRef)} aria-label={`${c.name}: ${r.wrong} wrong, open details`}>
                        <WrongBadge n={r.wrong} />
                      </button>
                    )}
                    <span className={r.passed === total ? "strong" : undefined}>
                      {r.passed}/{total}
                    </span>
                  </td>
                  {cols.map((col) => (
                    <BenchCell
                      key={col.key}
                      v={view(c, col)}
                      isRef={isRef}
                      heat={heat}
                      best={bestRatio.get(col.key) ?? 1}
                      boxed={bestFull.get(col.key) === c.id}
                      label={`${c.name}, ${col.kind === "model" ? col.m.id : col.kind === "scenario" ? col.s.label : "all models"}`}
                      onOpen={onOpen}
                    />
                  ))}
                </tr>
              );
            })}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={cols.length + 2} className="empty-row">
                  No checker matches this filter at this worker count.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="footnotes">
        {compiled.length > 0 && (
          <p>
            * {joinList(compiled.map((c) => c.name))} compile each model before checking. The table times the check alone unless Include build time is
            on. Median build time is{" "}
            {joinList(compiled.map((c) => `${c.prepare_median_s === null ? "unknown" : `${c.prepare_median_s.toFixed(2)}s`} for ${c.name}`))}.
          </p>
        )}
        {d.checkers.map((c) => {
          const note = laterNote(d, c);
          return note && <p key={c.id}>† {note}</p>;
        })}
        <p>The owner of this benchmark also owns blood-tla, and it was built and tuned on these {total} models.</p>
        <p>
          A box and bold text mark the best value among the {fullCount} checkers that pass {total}/{total}. A fraction such as 4/5 counts the models
          passed in that scenario.
          {d.checkers.some((c) => c.timed_later) &&
            " Seconds are the measured ones. The order and the box count the seconds of a checker marked † at the speed of the main run's machines."}
        </p>
        <p>
          WRONG means the checker reported a result that differs from the expected one. Click any WRONG mark or model cell for its runs and log.
          {singles.length > 0 && ` ${joinList(singles.map((c) => c.name))} accept only 1 worker.`}
        </p>
      </div>
    </section>
  );
}

function BenchCell({
  v,
  isRef,
  heat,
  best,
  boxed,
  label,
  onOpen,
}: {
  v: View;
  isRef: boolean;
  heat: boolean;
  best: number;
  boxed: boolean;
  label: string;
  onOpen: (c: CellRef) => void;
}) {
  const frac = v.frac ? <span className="frac">{v.frac}</span> : null;
  let cls = "";
  let body: ReactNode = null;
  let say = "";
  let style: CSSProperties | undefined;
  if (v.state === "wrong") {
    cls = "cell-wrong";
    body = <span className="wrong-mark">WRONG</span>;
    say = "wrong answer";
  } else if (v.state === "problem") {
    cls = "cell-problem";
    body = <span>{v.problem}</span>;
    say = v.problem ?? "failed";
  } else if (v.state === "empty") {
    cls = "cell-empty";
  } else {
    const tinted = heat && !isRef && !v.muted && v.ratio !== null;
    cls = [tinted ? "heat" : "", isRef ? "cell-ref" : "", v.muted ? "cell-muted" : "", boxed ? "cell-best" : ""].filter(Boolean).join(" ");
    if (tinted && v.ratio !== null) style = { "--h": heatHue(heatPos(v.ratio, best)).toFixed(0) };
    body = (
      <span className="val">
        {v.text}
        {v.star && <span className="star">*</span>}
      </span>
    );
    say = v.text;
  }
  const open = v.open;
  return (
    <td className={`num cell ${cls}${open ? " has-btn" : ""}`} style={style}>
      {open ? (
        <button type="button" className="cell-btn" onClick={() => onOpen(open)} aria-label={`${label}: ${say}, open details`}>
          {frac}
          {body}
        </button>
      ) : (
        <span className="cell-inner">
          {frac}
          {body}
        </span>
      )}
    </td>
  );
}
