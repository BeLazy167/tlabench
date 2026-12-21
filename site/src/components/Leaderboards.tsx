import { useState } from "react";
import type { BenchData, Checker, Model, Workers } from "../types";
import {
  biggestModel,
  fmtMB,
  fmtS,
  fmtStates,
  fmtX,
  isFull,
  joinList,
  largeModels,
  passCell,
  runsPhrase,
  workersLabel,
  wr,
} from "../lib/data";
import { RaceReplay } from "./RaceReplay";
import { MoreToggle, Pill, SectionHead, StarIcon, Swatch } from "./ui";

interface Metric {
  id: string;
  label: string;
  head: string;
  unit: string;
  higher: boolean;
  /** Speed metrics that leave out a compiled checker's build step. */
  checkOnly: boolean;
  get: (c: Checker) => number | null;
  fmt: (v: number) => string;
}

const TOP = 7;

function metrics(d: BenchData, w: Workers): Metric[] {
  const total = d.meta.model_count;
  const [paxos, p7] = [largeModels(d)[0], biggestModel(d)];
  const wl = workersLabel(w);
  const list: Metric[] = [
    {
      id: "all1",
      label: "All models, 1 worker",
      head: "1 worker",
      unit: "x TLC ↑",
      higher: true,
      checkOnly: true,
      get: (c) => wr(c, 1).speedup_vs_tlc,
      fmt: fmtX,
    },
    {
      id: "all8",
      label: "All models, 8 workers",
      head: "8 workers",
      unit: "x TLC ↑",
      higher: true,
      checkOnly: true,
      get: (c) => (wr(c, 8).ran ? wr(c, 8).speedup_vs_tlc : null),
      fmt: fmtX,
    },
    ...d.scenarios.map(
      (s): Metric => ({
        id: `s:${s.id}`,
        label: s.label,
        head: s.label,
        unit: `x TLC ↑ · ${w}w`,
        higher: true,
        checkOnly: true,
        get: (c) => {
          const r = wr(c, w).scenarios[s.id];
          return r && r.passed > 0 ? r.speedup : null;
        },
        fmt: fmtX,
      }),
    ),
  ];
  for (const m of [p7, paxos]) {
    if (!m) continue;
    list.push({
      id: `m:${m.id}`,
      label: `${m.id} (s)`,
      head: m.id,
      unit: `s ↓ · ${w}w`,
      higher: false,
      checkOnly: true,
      get: (c) => passCell(d, w, c.id, m.id)?.wall[0] ?? null,
      fmt: fmtS,
    });
  }
  list.push(
    {
      id: "mem",
      label: "Peak memory (MB)",
      head: "Memory",
      unit: `median MB ↓ · ${w}w`,
      higher: false,
      checkOnly: false,
      get: (c) => wr(c, w).median_rss_mb,
      fmt: fmtMB,
    },
    {
      id: "scaling",
      label: "Scaling, 1 to 8 workers",
      head: "Scaling",
      unit: "1 to 8w ↑",
      higher: true,
      checkOnly: false,
      get: (c) => c.scaling_1_to_8?.geomean ?? null,
      fmt: fmtX,
    },
    {
      id: "passed",
      label: "Models passed",
      head: "Passed",
      unit: wl,
      higher: true,
      checkOnly: false,
      get: (c) => (wr(c, w).ran ? wr(c, w).passed : null),
      fmt: (v) => `${v}/${total}`,
    },
  );
  return list;
}

export function Leaderboards({ d, w, rows }: { d: BenchData; w: Workers; rows: Checker[] }) {
  return (
    <section id="leaderboards" className="section" aria-labelledby="leaderboards-title">
      <SectionHead id="leaderboards" title="Leaderboards" lede="Each metric ranked from best to worst, or combine the ones you care about." />
      <WeightedBoard d={d} w={w} rows={rows} />
      <RaceReplay d={d} w={w} rows={rows} />
      <SmallMultiples d={d} w={w} rows={rows} />
    </section>
  );
}

function WeightedBoard({ d, w, rows }: { d: BenchData; w: Workers; rows: Checker[] }) {
  const all = metrics(d, w);
  const [picked, setPicked] = useState<string[]>(["all1", "all8"]);
  const [showAll, setShowAll] = useState(false);
  const active = all.filter((m) => picked.includes(m.id));
  const total = d.meta.model_count;

  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? (p.length > 1 ? p.filter((x) => x !== id) : p) : [...p, id]));

  const ranked = rows.filter((c) => active.every((m) => m.get(c) !== null));
  const unranked = rows.filter((c) => !ranked.includes(c));
  const best = new Map(
    active.map((m) => {
      const vs = ranked.map((c) => m.get(c) ?? 0);
      return [m.id, m.higher ? Math.max(...vs) : Math.min(...vs)];
    }),
  );
  const score = (c: Checker) =>
    active.reduce((acc, m) => {
      const v = m.get(c) ?? 0;
      const b = best.get(m.id) ?? 1;
      return acc + (m.higher ? (b > 0 ? v / b : 0) : v > 0 ? b / v : 0);
    }, 0) / active.length;
  const order = [...ranked].sort((a, b) => score(b) - score(a));
  const starId = order.find((c) => isFull(d, c, w))?.id;
  const visible = showAll ? order : order.slice(0, TOP);
  const gridCols = `minmax(9rem, 12rem) minmax(6rem, 1fr) repeat(${active.length}, minmax(4.6rem, auto))`;

  return (
    <div className="card board">
      <h3 className="card-title">Leaderboard</h3>
      <p className="card-note">
        Pick the metrics that matter to you. The bar is the average of how close each checker gets to the best on each picked metric, so a full bar
        means best on all of them.
      </p>
      <div className="metric-pills" role="group" aria-label="Metrics">
        {all.map((m) => (
          <Pill key={m.id} mono active={picked.includes(m.id)} onClick={() => toggle(m.id)}>
            {m.label}
          </Pill>
        ))}
      </div>

      <div className="scroll">
        <div className="board-grid" style={{ gridTemplateColumns: gridCols }} role="table" aria-label="Leaderboard">
          <div className="board-head" role="row">
            <span role="columnheader">Checker</span>
            <span role="columnheader">Score</span>
            {active.map((m) => (
              <span role="columnheader" className="num" key={m.id}>
                {m.head}
                <small>{m.unit}</small>
              </span>
            ))}
          </div>
          {visible.map((c) => {
            const full = wr(c, w).passed === total;
            return (
              <div className="board-row" role="row" key={c.id}>
                <span role="cell" className="board-name">
                  <Swatch color={c.color} />
                  {c.name}
                </span>
                <span role="cell" className="board-bar">
                  <span className="bar-track">
                    <span className={`bar-fill${full ? "" : " is-pale"}`} style={{ width: `${score(c) * 100}%`, background: c.color }} />
                  </span>
                  {c.id === starId && (
                    <span className="gold-star" role="img" title={`Best checker that passes ${total}/${total}`} aria-label="best full checker">
                      <StarIcon />
                    </span>
                  )}
                </span>
                {active.map((m) => {
                  const v = m.get(c);
                  const isBest = v !== null && v === best.get(m.id);
                  return (
                    <span role="cell" className={`num${full ? "" : " is-muted"}${isBest ? " strong" : ""}`} key={m.id}>
                      {v === null ? "" : m.fmt(v)}
                      {m.checkOnly && c.has_prepare_time && "*"}
                    </span>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
      <p className="card-foot">
        Pale bars are checkers that do not pass {total}/{total}. The star marks the best checker that does. * check time only.
        {unranked.length > 0 && (
          <>
            <br />
            Not ranked, missing a picked metric: {joinList(unranked.map((c) => c.name))}.
          </>
        )}
      </p>
      {order.length > TOP && <MoreToggle open={showAll} onToggle={() => setShowAll((s) => !s)} label={`Show all ${order.length}`} />}
    </div>
  );
}

function SmallMultiples({ d, w, rows }: { d: BenchData; w: Workers; rows: Checker[] }) {
  const [allModels, setAllModels] = useState(false);
  const models = allModels ? d.models : [...largeModels(d)].reverse();
  return (
    <div className="multiples">
      <h3 className="sub-title">{allModels ? `All ${d.meta.model_count} models` : "Large models"}</h3>
      <div className="multiples-grid">
        {models.map((m) => (
          <ModelCard key={m.id} d={d} w={w} rows={rows} m={m} />
        ))}
      </div>
      <p className="caption">
        Bars show the {runsPhrase(d)} at {workersLabel(w)}. The whisker spans the fastest and slowest run, and spread is that gap divided by the
        median. Pale bars are checkers that do not pass {d.meta.model_count}/{d.meta.model_count}. The star marks the fastest checker that does. * check time only.
      </p>
      <MoreToggle open={allModels} onToggle={() => setAllModels((s) => !s)} label={`Show all ${d.meta.model_count} models`} />
    </div>
  );
}

function ModelCard({ d, w, rows, m }: { d: BenchData; w: Workers; rows: Checker[]; m: Model }) {
  const [open, setOpen] = useState(false);
  const total = d.meta.model_count;
  const items = rows
    .flatMap((c) => {
      const p = passCell(d, w, c.id, m.id);
      return p ? [{ c, p }] : [];
    })
    .sort((a, b) => a.p.wall[0] - b.p.wall[0]);
  const shown = open ? items : items.slice(0, 5);
  const max = Math.max(...shown.map((x) => x.p.wall[2]), 0.000001);
  const starId = items.find((x) => isFull(d, x.c, w))?.c.id;
  const states = m.distinct !== null ? `${fmtStates(m.distinct)} states` : `finds ${m.expect}`;

  return (
    <div className="card multiple">
      <div className="multiple-head">
        <h4>
          {m.id}, {states} (s) ↓
        </h4>
        <span className="num">median</span>
        <span className="num">spread</span>
      </div>
      {items.length === 0 && <p className="card-note">No checker in this view has a timed result.</p>}
      {shown.map(({ c, p }) => {
        const [med, lo, hi] = p.wall;
        const full = wr(c, w).passed === total;
        return (
          <div className="multiple-row" key={c.id}>
            <span className="board-name">
              <Swatch color={c.color} />
              {c.name}
            </span>
            <span className="board-bar">
              <span className="bar-track">
                <span className={`bar-fill${full ? "" : " is-pale"}`} style={{ width: `${(med / max) * 100}%`, background: c.color }} />
                <span className="whisker" style={{ left: `${(lo / max) * 100}%`, width: `${((hi - lo) / max) * 100}%` }} />
              </span>
              {c.id === starId && (
                <span className="gold-star" role="img" aria-label="fastest full checker">
                  <StarIcon />
                </span>
              )}
            </span>
            <span className={`num${full ? "" : " is-muted"}${c.id === starId ? " strong" : ""}`}>
              {fmtS(med)}
              {c.has_prepare_time && "*"}
            </span>
            <span className="num is-muted">{p.spread}%</span>
          </div>
        );
      })}
      {items.length > 5 && <MoreToggle open={open} onToggle={() => setOpen((s) => !s)} label={`Show all ${items.length}`} />}
    </div>
  );
}
