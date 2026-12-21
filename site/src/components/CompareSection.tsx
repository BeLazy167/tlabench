import { Fragment, useState } from "react";
import type { BenchData, Checker, Model, Workers } from "../types";
import { checkerById, fmtMB, fmtS, fmtX, getCell, joinList, largeModels, passCell, shortVersion, workersLabel, wr } from "../lib/data";
import { MoreToggle, SectionHead, Swatch } from "./ui";

interface RowDef {
  label: string;
  higher: boolean;
  /** "time" and "memory" rows show a multiple against the first checker. */
  kind: "count" | "speed" | "time" | "memory";
  get: (c: Checker) => number | null;
  fmt: (v: number) => string;
  missing: (c: Checker) => string;
}

function missingText(d: BenchData, w: Workers, c: Checker, m: Model): string {
  if (!wr(c, w).ran) return "not run";
  const cell = getCell(d, w, c.id, m.id);
  if (!cell) return "not run";
  return cell.o === "wrong" ? "WRONG" : cell.o;
}

function timeRow(d: BenchData, w: Workers, m: Model): RowDef {
  return {
    label: `${m.id} (s)`,
    higher: false,
    kind: "time",
    get: (c) => passCell(d, w, c.id, m.id)?.wall[0] ?? null,
    fmt: fmtS,
    missing: (c) => missingText(d, w, c, m),
  };
}

function memRow(d: BenchData, w: Workers, m: Model): RowDef {
  return {
    label: `${m.id} (MB)`,
    higher: false,
    kind: "memory",
    get: (c) => passCell(d, w, c.id, m.id)?.rss ?? null,
    fmt: fmtMB,
    missing: (c) => missingText(d, w, c, m),
  };
}

function multiple(kind: RowDef["kind"], first: number, v: number): string | null {
  if (kind !== "time" && kind !== "memory") return null;
  const r = first / v;
  if (kind === "time") return r >= 1 ? `${fmtX(r)} faster` : `${fmtX(1 / r)} slower`;
  return r >= 1 ? `${fmtX(r)} less` : `${fmtX(1 / r)} more`;
}

function Summary({ d, w, a, b }: { d: BenchData; w: Workers; a: Checker; b: Checker }) {
  if (!wr(b, w).ran || !wr(a, w).ran) {
    const missing = [a, b].filter((c) => !wr(c, w).ran).map((c) => c.name);
    return (
      <p className="compare-summary">
        <Swatch color={b.color} />
        {joinList(missing)} did not run at {workersLabel(w)}.
        {[a, b].some((c) => !c.supports_workers) && " It accepts only 1 worker."}
      </p>
    );
  }
  const both = d.models.flatMap((m) => {
    const pa = passCell(d, w, a.id, m.id);
    const pb = passCell(d, w, b.id, m.id);
    return pa && pb ? [{ m, a: pa.wall[0], b: pb.wall[0] }] : [];
  });
  const faster = both.filter((x) => x.b < x.a);
  const slower = both.filter((x) => x.b >= x.a);
  const slowerText =
    slower.length === 0 ? "" : slower.length <= 3 ? ` and slower on ${slower.length}, ${joinList(slower.map((x) => x.m.id))}` : ` and slower on ${slower.length}`;
  const gap = d.meta.model_count - both.length;
  return (
    <p className="compare-summary">
      <Swatch color={b.color} />
      <strong>{b.name}</strong> is faster than {a.name} on {faster.length} of {both.length} models at {workersLabel(w)}
      {slowerText}.{gap > 0 && ` ${gap} model${gap === 1 ? " has" : "s have"} no result from one of the two.`}
    </p>
  );
}

export function CompareSection({ d, w, ids, onChange }: { d: BenchData; w: Workers; ids: string[]; onChange: (ids: string[]) => void }) {
  const [allModels, setAllModels] = useState(false);
  const picked = ids.map((id) => checkerById(d, id)).filter((c): c is Checker => c !== undefined);
  const chosen = picked.length >= 2 ? picked : d.checkers.slice(0, 2);
  const first = chosen[0];
  if (!first) return null;

  const setAt = (i: number, id: string) => {
    const next = chosen.map((c) => c.id);
    next[i] = id;
    onChange(next);
  };
  const total = d.meta.model_count;

  const groups: { title: string; rows: RowDef[] }[] = [
    {
      title: `Overall, ${workersLabel(w)}`,
      rows: [
        {
          label: "Models passed",
          higher: true,
          kind: "count",
          get: (c) => (wr(c, w).ran ? wr(c, w).passed : null),
          fmt: (v) => `${v}/${total}`,
          missing: () => "not run",
        },
        {
          label: `All ${total} models (x TLC)`,
          higher: true,
          kind: "speed",
          get: (c) => (wr(c, w).ran ? wr(c, w).speedup_vs_tlc : null),
          fmt: fmtX,
          missing: (c) => (wr(c, w).ran ? "no result" : "not run"),
        },
      ],
    },
    { title: "Large models, wall time", rows: largeModels(d).map((m) => timeRow(d, w, m)) },
    { title: "Large models, peak memory", rows: largeModels(d).map((m) => memRow(d, w, m)) },
  ];
  if (allModels) {
    for (const s of d.scenarios) {
      groups.push({ title: `${s.label}, wall time`, rows: d.models.filter((m) => m.scenario === s.id).map((m) => timeRow(d, w, m)) });
    }
  }

  return (
    <section id="compare" className="section" aria-labelledby="compare-title">
      <SectionHead
        id="compare"
        title="Compare"
        lede="Two or three checkers side by side, with how many times faster or slower each one is than the first. The link keeps your picks."
      />
      <div className="compare-pickers">
        {chosen.map((c, i) => (
          <Fragment key={i}>
            {i > 0 && <span className="vs">vs</span>}
            <span className="picker">
              <select aria-label={`Checker ${i + 1}`} value={c.id} onChange={(e) => setAt(i, e.target.value)}>
                {d.checkers.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name} · {o.language}, {o.engine}
                  </option>
                ))}
              </select>
              {i === 2 && (
                <button type="button" className="picker-remove" aria-label="Remove the third checker" onClick={() => onChange(chosen.slice(0, 2).map((x) => x.id))}>
                  ×
                </button>
              )}
            </span>
          </Fragment>
        ))}
        {chosen.length < 3 && (
          <button
            type="button"
            className="add-third"
            onClick={() => {
              const next = d.checkers.find((c) => !chosen.includes(c));
              if (next) onChange([...chosen.map((c) => c.id), next.id]);
            }}
          >
            + Add a third checker
          </button>
        )}
      </div>

      {chosen.slice(1).map((c, i) => (
        <Summary key={`${i}:${c.id}`} d={d} w={w} a={first} b={c} />
      ))}

      <p className="mono-note">
        Each multiple compares with {first.name} · bold is the better of the {chosen.length === 2 ? "two" : "three"}
      </p>
      <div className="scroll">
        <table className="compare" aria-label="Side by side comparison of the selected checkers">
          <thead>
            <tr>
              <th scope="col">Metric</th>
              {chosen.map((c, i) => (
                <th scope="col" className="num" key={`${c.id}${i}`}>
                  {c.name}
                  <small>{shortVersion(c.pinned)}</small>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => (
              <Fragment key={g.title}>
                <tr className="compare-group">
                  <th colSpan={chosen.length + 1} scope="colgroup">
                    {g.title}
                  </th>
                </tr>
                {g.rows.map((r) => {
                  const vals = chosen.map((c) => r.get(c));
                  const present = vals.filter((v): v is number => v !== null);
                  const best = present.length > 1 ? (r.higher ? Math.max(...present) : Math.min(...present)) : null;
                  const base = vals[0];
                  return (
                    <tr key={r.label}>
                      <th scope="row">{r.label}</th>
                      {chosen.map((c, i) => {
                        const v = vals[i] ?? null;
                        if (v === null)
                          return (
                            <td key={i} className={`num is-missing${r.missing(c) === "WRONG" ? " is-wrong" : ""}`}>
                              {r.missing(c)}
                            </td>
                          );
                        const mult = i > 0 && base !== null && base !== undefined ? multiple(r.kind, base, v) : null;
                        return (
                          <td key={i} className={`num${v === best ? " strong" : ""}`}>
                            {r.fmt(v)}
                            {mult && <small>{mult}</small>}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <MoreToggle open={allModels} onToggle={() => setAllModels((s) => !s)} label={`Show all ${total} models`} />
    </section>
  );
}
