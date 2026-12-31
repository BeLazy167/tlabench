import { useState } from "react";
import type { BenchData, Workers } from "../types";
import { WORKERS } from "../types";
import { comparableTime, fmtS, fmtX, isFull, joinList, passCell, workersLabel, wr } from "../lib/data";
import { fmtTick, makeScale, spreadLabels, textWidth } from "../lib/chart";
import { useElementWidth } from "../lib/hooks";
import { Check, Pill, SectionHead, Swatch } from "./ui";

const M = { l: 48, t: 28, b: 34 };
const MODEL_CHOICES = 5;

export function ScalingSection({ d, w }: { d: BenchData; w: Workers }) {
  const choices = d.models
    .filter((m) => m.distinct !== null)
    .sort((a, b) => (b.distinct ?? 0) - (a.distinct ?? 0))
    .slice(0, MODEL_CHOICES);
  const [modelId, setModelId] = useState(choices[0]?.id ?? "");
  const [log, setLog] = useState(true);
  const [focus, setFocus] = useState<string | null>(null);
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const model = choices.find((m) => m.id === modelId) ?? choices[0];
  if (!model) return null;

  const total = d.meta.model_count;
  const full = d.checkers.filter((c) => isFull(d, c, 1));
  const series = full.map((c) => ({
    c,
    pts: WORKERS.flatMap((n) => {
      const p = passCell(d, n, c.id, model.id);
      return p ? [{ n, t: p.wall[0] }] : [];
    }),
  }));
  const plotted = series.filter((s) => s.pts.length > 0);
  // The legend's order, in seconds of the main run. The lines show the measured seconds.
  const lastTime = (s: (typeof plotted)[number]) => comparableTime(d, s.pts.at(-1)?.n ?? 1, s.c, model) ?? 0;
  const all = plotted.flatMap((s) => s.pts.map((p) => p.t));

  const W = Math.max(300, width);
  const direct = W >= 560;
  const labelText = (s: (typeof plotted)[number]) => {
    const last = s.pts.at(-1);
    return `${s.c.name} ${last ? `${fmtS(last.t)}s` : ""}`;
  };
  const labelW = direct ? Math.max(...plotted.map((s) => textWidth(labelText(s), 13))) + 28 : 16;
  const H = 340;
  const pw = W - M.l - labelW;
  const ph = H - M.t - M.b;
  const sx = (n: number) => (Math.log2(n) / Math.log2(8)) * pw;
  const sy = makeScale(Math.min(...all), Math.max(...all), ph, 0, log);
  const ends = plotted.map((s) => {
    const last = s.pts.at(-1);
    return last ? sy(last.t) : 0;
  });
  const labelYs = spreadLabels(ends, 16, 4, ph);
  const compiled = d.checkers.filter((c) => c.has_prepare_time);

  return (
    <section id="scaling" className="section" aria-labelledby="scaling-title">
      <SectionHead
        id="scaling"
        title="Scaling"
        lede={`${model.id} wall time at ${joinList(WORKERS.map(String))} workers for the ${full.length} checkers that pass ${total}/${total}. A steeper line gains more from extra cores.${full.some((c) => c.timed_later) ? " Times are the measured ones, and some checkers ran on other machines, so small gaps between lines say little." : ""}`}
      />
      <div className="scaling-grid">
        <div>
          <div className="chart-tools">
            <div className="pill-group" role="group" aria-label="Model">
              {choices.map((m) => (
                <Pill key={m.id} active={m.id === model.id} onClick={() => setModelId(m.id)}>
                  {m.id}
                </Pill>
              ))}
            </div>
            <div className="checks">
              <Check label="Log scale" checked={log} onChange={setLog} />
            </div>
          </div>
          <div className="chart" ref={ref}>
            <svg width={W} height={H} role="img" aria-label={`${model.id} wall time by worker count`}>
              <g transform={`translate(${M.l},${M.t})`}>
                <text x={0} y={-12} className="axis-label">
                  {model.id} wall time{log ? ", log scale" : ""} · lower is faster
                </text>
                {sy.ticks.map((t) => (
                  <g key={t} className="grid">
                    <line x1={0} x2={pw} y1={sy(t)} y2={sy(t)} />
                    <text x={-8} y={sy(t) + 4} textAnchor="end" className="tick">
                      {fmtTick(t)}s
                    </text>
                  </g>
                ))}
                {WORKERS.map((n) => (
                  <g key={n} className="grid">
                    <line x1={sx(n)} x2={sx(n)} y1={0} y2={ph} />
                    <text x={sx(n)} y={ph + 22} textAnchor={n === 1 ? "start" : n === 8 ? "end" : "middle"} className="tick">
                      {workersLabel(n)}
                    </text>
                  </g>
                ))}
                {plotted.map((s, i) => {
                  const dim = focus !== null && focus !== s.c.id;
                  const last = s.pts.at(-1);
                  const ly = labelYs[i] ?? 0;
                  return (
                    <g
                      key={s.c.id}
                      className={`series${dim ? " is-dim" : ""}${focus === s.c.id ? " is-focus" : ""}`}
                      onMouseEnter={() => setFocus(s.c.id)}
                      onMouseLeave={() => setFocus(null)}
                    >
                      <polyline
                        points={s.pts.map((p) => `${sx(p.n)},${sy(p.t)}`).join(" ")}
                        stroke={s.c.color}
                        fill="none"
                        strokeWidth={focus === s.c.id ? 3 : 1.8}
                      />
                      <polyline points={s.pts.map((p) => `${sx(p.n)},${sy(p.t)}`).join(" ")} className="series-hit" />
                      {s.pts.map((p) => (
                        <circle key={p.n} cx={sx(p.n)} cy={sy(p.t)} r={3.5} fill={s.c.color}>
                          <title>
                            {s.c.name}, {workersLabel(p.n)}: {fmtS(p.t)} s
                          </title>
                        </circle>
                      ))}
                      {direct && last && (
                        <>
                          <line className="leader" x1={sx(last.n) + 5} y1={sy(last.t)} x2={pw + 18} y2={ly} />
                          <text x={pw + 22} y={ly + 4} className="series-label">
                            {labelText(s)}
                          </text>
                        </>
                      )}
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>
          {!direct && (
            <ul className="series-legend">
              {[...plotted]
                .sort((a, b) => lastTime(a) - lastTime(b))
                .map((s) => (
                  <li key={s.c.id} onMouseEnter={() => setFocus(s.c.id)} onMouseLeave={() => setFocus(null)}>
                    <Swatch color={s.c.color} />
                    {labelText(s)}
                  </li>
                ))}
            </ul>
          )}
        </div>

        {compiled.length > 0 && (
          <aside className="card build-card" aria-labelledby="build-card-title">
            <h3 className="card-title" id="build-card-title">
              Build time for compiled checkers
            </h3>
            <p className="card-note">
              {joinList(compiled.map((c) => c.name))} compile each model before the check. Speed against TLC across the models each one passes, at{" "}
              {workersLabel(w)}.
            </p>
            {(() => {
              const vals = compiled.flatMap((c) => [wr(c, w).speedup_vs_tlc ?? 0, wr(c, w).speedup_incl_build ?? 0]);
              const max = Math.max(...vals, 1);
              return compiled.map((c) => {
                const r = wr(c, w);
                return (
                  <div className="build-item" key={c.id}>
                    <div className="build-head">
                      <span className="build-name">
                        <Swatch color={c.color} />
                        {c.name}
                      </span>
                      <span className="mono-note">
                        median build {c.prepare_median_s === null ? "unknown" : `${c.prepare_median_s.toFixed(2)}s`} · {r.passed}/{total}
                      </span>
                    </div>
                    {[
                      { label: "Check only", v: r.speedup_vs_tlc, pale: false },
                      { label: "With build", v: r.speedup_incl_build, pale: true },
                    ].map((b) => (
                      <div className="build-row" key={b.label}>
                        <span>{b.label}</span>
                        <span className="bar-track">
                          {b.v !== null && <span className={`bar-fill${b.pale ? " is-pale" : ""}`} style={{ width: `${(b.v / max) * 100}%`, background: c.color }} />}
                        </span>
                        <span className="num strong">{b.v === null ? "no result" : fmtX(b.v)}</span>
                      </div>
                    ))}
                  </div>
                );
              });
            })()}
            <p className="card-foot">Bars are multiples of TLC. Below 1.0x is slower than TLC.</p>
          </aside>
        )}
      </div>
    </section>
  );
}
