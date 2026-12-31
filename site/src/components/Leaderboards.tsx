import { useRef, useState, type RefObject } from "react";
import type { BenchData, Checker, Model, PassCell, Workers } from "../types";
import {
  biggestModel,
  comparableTime,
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
import { useInView } from "../lib/hooks";
import { glide } from "../lib/priority";
import { PriorityList } from "./PriorityList";
import { RaceReplay } from "./RaceReplay";
import { MoreToggle, Pill, SectionHead } from "./ui";

interface Metric {
  id: string;
  label: string;
  head: string;
  unit: string;
  higher: boolean;
  /** Speed metrics that leave out a compiled checker's build step. */
  checkOnly: boolean;
  get: (c: Checker) => number | null;
  /** The value to rank by, when it differs from the one shown. */
  compare?: (c: Checker) => number | null;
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
      compare: (c) => comparableTime(d, w, c, m),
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
  const [ref, seen] = useSeen();
  const all = metrics(d, w);
  const [picked, setPicked] = useState<string[]>(["all1", "all8"]);
  const [showAll, setShowAll] = useState(false);
  const active = picked.flatMap((id) => all.find((m) => m.id === id) ?? []);
  // Of n metrics, the first counts n times as much as the last.
  const weight = (i: number) => (active.length - i) / ((active.length * (active.length + 1)) / 2);
  const grid = useRef<HTMLDivElement>(null);
  const total = d.meta.model_count;

  // Rows have no box of their own (display: contents), so each cell slides.
  const cells = () =>
    [...(grid.current?.querySelectorAll<HTMLElement>("[data-cell]") ?? [])].map((el) => ({ key: el.dataset.cell ?? "", el }));
  const rank = (next: string[]) => glide(cells, () => setPicked(next));
  const toggle = (id: string) => {
    if (!picked.includes(id)) rank([...picked, id]);
    else if (picked.length > 1) rank(picked.filter((x) => x !== id));
  };

  const ranked = rows.filter((c) => active.every((m) => m.get(c) !== null));
  const unranked = rows.filter((c) => !ranked.includes(c));
  const value = (m: Metric, c: Checker) => (m.compare ?? m.get)(c);
  const best = new Map(
    active.map((m) => {
      const vs = ranked.map((c) => value(m, c) ?? 0);
      return [m.id, m.higher ? Math.max(...vs) : Math.min(...vs)];
    }),
  );
  const score = (c: Checker) =>
    active.reduce((acc, m, i) => {
      const v = value(m, c) ?? 0;
      const b = best.get(m.id) ?? 1;
      return acc + weight(i) * (m.higher ? (b > 0 ? v / b : 0) : v > 0 ? b / v : 0);
    }, 0);
  const order = [...ranked].sort((a, b) => score(b) - score(a));
  const winnerId = order.find((c) => isFull(d, c, w))?.id;
  const visible = showAll ? order : order.slice(0, TOP);
  const gridCols = `minmax(9rem, 12rem) minmax(6rem, 1fr) repeat(${active.length}, minmax(4.6rem, auto))`;

  return (
    <div ref={ref} className={`card board${seen}`}>
      <h3 className="card-title">Leaderboard</h3>
      <p className="card-note">
        Pick the metrics that matter to you, then drag them into order. The first counts most. The bar is the weighted average of how close each
        checker gets to the best on each picked metric, so a full bar means best on all of them.
      </p>
      <div className="metric-pills" role="group" aria-label="Metrics">
        {all.map((m) => (
          <Pill key={m.id} mono active={picked.includes(m.id)} onClick={() => toggle(m.id)}>
            {m.label}
          </Pill>
        ))}
      </div>

      <PriorityList items={active.map((m, i) => ({ id: m.id, label: m.label, weight: weight(i) }))} onChange={rank} />

      <div className="scroll">
        <div ref={grid} className="board-grid" style={{ gridTemplateColumns: gridCols }} role="table" aria-label="Leaderboard">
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
            const full = isFull(d, c, w);
            return (
              <div className={`board-row${barClass(full, c.id === winnerId)}`} role="row" key={c.id}>
                <span role="cell" className="board-name" data-cell={`${c.id} name`}>
                  {c.name}
                </span>
                <span role="cell" className="board-bar" data-cell={`${c.id} score`}>
                  <RankBar share={score(c)} />
                </span>
                {active.map((m) => {
                  const v = m.get(c);
                  const isBest = v !== null && value(m, c) === best.get(m.id);
                  return (
                    <span role="cell" className={`num${full ? "" : " is-muted"}${isBest ? " strong" : ""}`} key={m.id} data-cell={`${c.id} ${m.id}`}>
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
        Blue is the best checker that passes all {total} models. Pale bars are checkers that failed at least one. * check time only.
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
        Bars show the {runsPhrase(d)} at {workersLabel(w)}, and shorter is faster. Point at a row, or tap it, for its fastest and slowest run. * check
        time only.{d.checkers.some((c) => c.timed_later) && " † timed later, on other machines: its place and bar use its time scaled to the main run's machines."}
      </p>
      <MoreToggle open={allModels} onToggle={() => setAllModels((s) => !s)} label={`Show all ${d.meta.model_count} models`} />
    </div>
  );
}

/** Adds "is-seen" once the card has been on screen, which lets its bars grow in. */
function useSeen(): [RefObject<HTMLDivElement | null>, string] {
  const [ref, inView] = useInView<HTMLDivElement>();
  const [seen, setSeen] = useState(false);
  if (inView && !seen) setSeen(true);
  return [ref, seen ? " is-seen" : ""];
}

/** Row classes for a ranked bar: the winner is blue, a checker that failed a model is pale. */
function barClass(full: boolean, winner: boolean): string {
  return winner ? " is-winner" : full ? "" : " is-partial";
}

function RankBar({ share }: { share: number }) {
  return (
    <span className="rank-track">
      <span className="rank-fill" style={{ width: `${share * 100}%` }} />
    </span>
  );
}

function ModelCard({ d, w, rows, m }: { d: BenchData; w: Workers; rows: Checker[]; m: Model }) {
  const [ref, seen] = useSeen();
  const [open, setOpen] = useState(false);
  const items = rows
    .flatMap((c) => {
      const p = passCell(d, w, c.id, m.id);
      return p ? [{ c, p, t: comparableTime(d, w, c, m) ?? p.wall[0] }] : [];
    })
    .sort((a, b) => a.t - b.t);
  const allFull = items.filter((x) => isFull(d, x.c, w));
  const allPartial = items.filter((x) => !isFull(d, x.c, w));
  const winner = allFull[0];
  const full = open ? allFull : allFull.slice(0, 5);
  // A closed card names only the partial checkers that are faster than its slowest row.
  const cutoff = full.at(-1)?.t ?? Infinity;
  const partial = open ? allPartial : allPartial.filter((x) => x.t < cutoff).slice(0, winner ? 3 : 5);
  const max = Math.max(...[...full, ...partial].map((x) => x.t), 0.000001);
  const states = m.distinct !== null ? `${fmtStates(m.distinct)} states` : `finds ${m.expect}`;
  const row = ({ c, p, t }: { c: Checker; p: PassCell; t: number }) => (
    <TimeRow key={c.id} c={c} p={p} share={t / max} open={open} className={barClass(isFull(d, c, w), c === winner?.c)} />
  );

  return (
    <div ref={ref} className={`card multiple${seen}`}>
      <div className="multiple-head">
        <div>
          <h4>{m.id}</h4>
          <p>
            {states}, {workersLabel(w)}
          </p>
        </div>
        {winner && (
          <div className="multiple-win">
            <strong>
              {fmtS(winner.p.wall[0])}
              <small>s</small>
            </strong>
            <p>
              {winner.c.name}
              {winner.c.id !== "tlc" && `, ${fmtX(winner.p.vs_tlc)} TLC`}
            </p>
          </div>
        )}
      </div>
      {items.length === 0 && <p className="card-note">No checker in this view has a timed result.</p>}
      {full.map(row)}
      {partial.length > 0 && (
        <>
          <p className={`multiple-split${winner ? "" : " is-first"}`}>{open || !winner ? "Failed other models" : "Fast here, but failed other models"}</p>
          {partial.map(row)}
        </>
      )}
      {(open || items.length > full.length + partial.length) && (
        <MoreToggle open={open} onToggle={() => setOpen((s) => !s)} label={`Show all ${items.length}`} />
      )}
    </div>
  );
}

function TimeRow({ c, p, share, open, className }: { c: Checker; p: PassCell; share: number; open: boolean; className: string }) {
  const [med, lo, hi] = p.wall;
  return (
    <div className={`multiple-row${className}`} tabIndex={0}>
      <span className="board-name" title={c.name}>
        {c.name}
      </span>
      <RankBar share={share} />
      <span className="num">
        {fmtS(med)} s{c.has_prepare_time && <span className="check-only">*</span>}
        {c.timed_later && (
          <span className="check-only" title="Timed later, on other machines">
            †
          </span>
        )}
      </span>
      <span className={`run-range${open ? " is-open" : ""}`}>
        {fmtS(lo)} to {fmtS(hi)} s
      </span>
    </div>
  );
}
