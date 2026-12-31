import { useState } from "react";
import type { BenchData, CellRef, Checker, Workers } from "../types";
import { comparableTime, fmtMB, fmtS, fmtStates, fmtX, isFull, joinList, largeModels, passCell, workersLabel, wr } from "../lib/data";
import { fmtTick, makeScale, overlaps, textWidth, type Rect } from "../lib/chart";
import { useElementWidth } from "../lib/hooks";
import { Check, Pill, SectionHead } from "./ui";

interface Point {
  c: Checker;
  /** Seconds at the speed of the main run's machines, which place the dot. */
  t: number;
  measured: number;
  mb: number;
  vs: number;
  hollow: boolean;
  pareto: boolean;
  x: number;
  y: number;
}

interface Label {
  text: string;
  x: number;
  y: number;
  anchor: "start" | "end" | "middle";
  bold: boolean;
}

const M = { l: 58, r: 18, t: 18, b: 46 };
const DOT = 5;

/** Checkers that no other checker beats on both time and memory, fastest first. */
function frontier(pts: Point[]): Set<string> {
  const out = new Set<string>();
  let bestMb = Infinity;
  for (const p of [...pts].sort((a, b) => a.t - b.t || a.mb - b.mb)) {
    if (p.mb < bestMb) {
      out.add(p.c.id);
      bestMb = p.mb;
    }
  }
  return out;
}

/**
 * Places one label per point without overlapping other labels, dots or the plot edge.
 *
 * Args:
 *   pts: Points with pixel positions; frontier points are placed first.
 *   w: Plot right edge.
 *   h: Plot bottom edge.
 *
 * Returns:
 *   Labels for the points that have room; others rely on the hover tooltip.
 */
function placeLabels(pts: Point[], w: number, h: number): Map<string, Label> {
  const placed: Rect[] = pts.map((p) => ({ x: p.x - DOT - 1, y: p.y - DOT - 1, w: 2 * DOT + 2, h: 2 * DOT + 2 }));
  const out = new Map<string, Label>();
  const order = [...pts].sort((a, b) => Number(b.pareto) - Number(a.pareto) || a.x - b.x);
  for (const p of order) {
    const tw = textWidth(p.c.name);
    const th = 14;
    const cands: { r: Rect; l: Label }[] = [
      { r: { x: p.x + 8, y: p.y - 7, w: tw, h: th }, l: { text: p.c.name, x: p.x + 8, y: p.y + 4, anchor: "start", bold: p.pareto } },
      { r: { x: p.x - 8 - tw, y: p.y - 7, w: tw, h: th }, l: { text: p.c.name, x: p.x - 8, y: p.y + 4, anchor: "end", bold: p.pareto } },
      { r: { x: p.x - tw / 2, y: p.y + 7, w: tw, h: th }, l: { text: p.c.name, x: p.x, y: p.y + 18, anchor: "middle", bold: p.pareto } },
      { r: { x: p.x - tw / 2, y: p.y - 21, w: tw, h: th }, l: { text: p.c.name, x: p.x, y: p.y - 10, anchor: "middle", bold: p.pareto } },
      { r: { x: p.x + 7, y: p.y - 18, w: tw, h: th }, l: { text: p.c.name, x: p.x + 7, y: p.y - 7, anchor: "start", bold: p.pareto } },
      { r: { x: p.x + 7, y: p.y + 4, w: tw, h: th }, l: { text: p.c.name, x: p.x + 7, y: p.y + 15, anchor: "start", bold: p.pareto } },
    ];
    const fit = cands.find(
      ({ r }) => r.x >= 0 && r.x + r.w <= w && r.y >= 0 && r.y + r.h <= h && !placed.some((q) => overlaps(r, q)),
    );
    if (fit) {
      placed.push(fit.r);
      out.set(p.c.id, fit.l);
    }
  }
  return out;
}

export function SpeedMemoryChart({ d, w, rows, onOpen }: { d: BenchData; w: Workers; rows: Checker[]; onOpen: (c: CellRef) => void }) {
  const models = [...largeModels(d)].reverse();
  const [modelId, setModelId] = useState(models[0]?.id ?? "");
  const [log, setLog] = useState(true);
  const [fullOnly, setFullOnly] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const model = models.find((m) => m.id === modelId) ?? models[0];
  if (!model) return null;

  const shown = rows.filter((c) => !fullOnly || isFull(d, c, w));
  const raw = shown.flatMap((c) => {
    const p = passCell(d, w, c.id, model.id);
    if (!p) return [];
    const hollow = c.has_prepare_time || c.wrong_total > 0 || wr(c, w).passed < d.meta.model_count;
    return [{ c, t: comparableTime(d, w, c, model) ?? p.wall[0], measured: p.wall[0], mb: p.rss, vs: p.vs_tlc, hollow }];
  });
  const missing = shown.filter((c) => !passCell(d, w, c.id, model.id));

  const W = Math.max(320, width);
  const H = Math.round(Math.min(460, Math.max(300, W * 0.42)));
  const pw = W - M.l - M.r;
  const ph = H - M.t - M.b;
  const ts = raw.map((p) => p.t);
  const ms = raw.map((p) => p.mb);
  const sx = makeScale(Math.min(...ts), Math.max(...ts), 0, pw, log);
  const sy = makeScale(Math.min(...ms), Math.max(...ms), ph, 0, log);
  const front = frontier(raw.map((p) => ({ ...p, pareto: false, x: 0, y: 0 })));
  const pts: Point[] = raw.map((p) => ({ ...p, pareto: front.has(p.c.id), x: sx(p.t), y: sy(p.mb) }));
  const labels = placeLabels(pts, pw, ph);
  const frontPts = pts.filter((p) => p.pareto).sort((a, b) => a.t - b.t);
  const hovered = pts.find((p) => p.c.id === hover);
  const hollowNames = pts.filter((p) => p.hollow).map((p) => p.c.name);
  const xTicks = sx.ticks.filter((_, i, a) => pw > 520 || a.length < 8 || i % 2 === 0);

  return (
    <section id="speed-memory" className="section" aria-labelledby="speed-memory-title">
      <SectionHead
        id="speed-memory"
        title="Speed and memory"
        lede={`Wall time against peak memory on ${model.id}, the ${model.distinct !== null ? fmtStates(model.distinct) : ""} state model, at ${workersLabel(w)}.`}
      />
      <div className="chart-tools">
        <div className="pill-group" role="group" aria-label="Model">
          {models.map((m) => (
            <Pill key={m.id} active={m.id === model.id} onClick={() => setModelId(m.id)}>
              {m.id}
            </Pill>
          ))}
        </div>
        <div className="checks">
          <Check label="Log scale" checked={log} onChange={setLog} />
          <Check label={`${d.meta.model_count}/${d.meta.model_count} only`} checked={fullOnly} onChange={setFullOnly} />
        </div>
      </div>

      <div className="chart" ref={ref}>
        {pts.length === 0 ? (
          <p className="empty-row">No checker in this view has a timed result on {model.id}.</p>
        ) : (
          <svg width={W} height={H} role="img" aria-label={`Scatter plot of ${model.id} wall time against peak memory`}>
            <g transform={`translate(${M.l},${M.t})`}>
              {sy.ticks.map((t) => (
                <g key={`y${t}`} className="grid">
                  <line x1={0} x2={pw} y1={sy(t)} y2={sy(t)} />
                  <text x={-8} y={sy(t) + 4} textAnchor="end" className="tick">
                    {fmtTick(t)}
                  </text>
                </g>
              ))}
              {xTicks.map((t) => (
                <g key={`x${t}`} className="grid">
                  <line x1={sx(t)} x2={sx(t)} y1={0} y2={ph} />
                  <text x={sx(t)} y={ph + 18} textAnchor="middle" className="tick">
                    {fmtTick(t)}
                  </text>
                </g>
              ))}
              <text x={0} y={-6} className="axis-label">
                Peak memory (MB) · lower is better
              </text>
              <text x={pw / 2} y={ph + 38} textAnchor="middle" className="axis-label">
                {model.id} wall time (s) · further left is faster
              </text>
              {frontPts.length > 1 && (
                <polyline className="frontier" points={frontPts.map((p) => `${p.x},${p.y}`).join(" ")} />
              )}
              {pts.map((p) => {
                const l = labels.get(p.c.id);
                const dim = hover !== null && hover !== p.c.id;
                return (
                  <g
                    key={p.c.id}
                    className={`dot${dim ? " is-dim" : ""}`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${p.c.name}: ${fmtS(p.measured)} s, ${fmtMB(p.mb)} MB. Open runs.`}
                    onMouseEnter={() => setHover(p.c.id)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(p.c.id)}
                    onBlur={() => setHover(null)}
                    onClick={() => onOpen({ checker: p.c.id, model: model.id, workers: w })}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onOpen({ checker: p.c.id, model: model.id, workers: w });
                      }
                    }}
                  >
                    <circle cx={p.x} cy={p.y} r={12} className="hit" />
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={p.hollow ? DOT - 1 : DOT}
                      fill={p.hollow ? "var(--bg)" : p.c.color}
                      stroke={p.c.color}
                      strokeWidth={p.hollow ? 2 : 0}
                    />
                    {l && (
                      <text x={l.x} y={l.y} textAnchor={l.anchor} className={`dot-label${l.bold ? " is-bold" : ""}`}>
                        {l.text}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>
        )}
        {hovered && (
          <div
            className="tooltip"
            style={{
              left: Math.min(W - 200, Math.max(0, M.l + hovered.x + 12)),
              top: Math.max(0, M.t + hovered.y - 64),
            }}
            role="status"
          >
            <strong>{hovered.c.name}</strong>
            <span>
              {fmtS(hovered.measured)} s · {fmtMB(hovered.mb)} MB
            </span>
            <span>{fmtX(hovered.vs)} against TLC</span>
            <span className="tooltip-hint">Click for runs</span>
          </div>
        )}
      </div>

      <p className="caption">
        Bottom left is best.{" "}
        {log ? "Both axes are logarithmic, so equal distances are equal ratios. " : "Both axes are linear. "}
        {frontPts.length > 0 &&
          `The dashed line joins the checkers that nothing beats on both time and memory: ${joinList(frontPts.map((p) => p.c.name))}. `}
        {pts.some((p) => p.c.timed_later) &&
          "Checkers timed later, on other machines, stand at their time scaled to the main run's machines. Point at a dot for the measured time. "}
        {hollowNames.length > 0 &&
          `Hollow dots carry a caveat, because they fail some models, gave a wrong answer somewhere, or show check time only: ${joinList(hollowNames)}. `}
        {missing.length > 0 && `Not shown, no result on this model: ${joinList(missing.map((c) => c.name))}.`}
      </p>
    </section>
  );
}
