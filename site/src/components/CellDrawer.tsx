import { useEffect, useRef } from "react";
import type { BenchData, CellRef } from "../types";
import { checkerById, fmtInt, fmtMB, fmtS, fmtX, getCell, laterNote, modelById, workersLabel } from "../lib/data";
import { Swatch } from "./ui";

const LOG_LINES = 40;

function trimLog(log: string): string {
  const lines = log.trimEnd().split("\n");
  return lines.length > LOG_LINES ? lines.slice(-LOG_LINES).join("\n") : lines.join("\n");
}

export function CellDrawer({ d, cell, onClose }: { d: BenchData; cell: CellRef | null; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = cell !== null;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.classList.add("no-scroll");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("no-scroll");
      if (previous instanceof HTMLElement || previous instanceof SVGElement) previous.focus();
    };
  }, [open, onClose]);

  if (!cell) return null;
  const checker = checkerById(d, cell.checker);
  const model = modelById(d, cell.model);
  const c = getCell(d, cell.workers, cell.checker, cell.model);
  if (!checker || !model) return null;

  const later = laterNote(d, checker);
  const expected = model.distinct !== null ? `${fmtInt(model.distinct)} distinct states` : `a ${model.expect} violation`;

  return (
    <div className="drawer-root">
      <div className="drawer-backdrop" onClick={onClose} aria-hidden="true" />
      <aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <div className="drawer-head">
          <div>
            <p className="drawer-kicker">
              <Swatch color={checker.color} />
              {checker.name} · {workersLabel(cell.workers)}
            </p>
            <h3 id="drawer-title">{model.id}</h3>
            <p className="drawer-sub">
              {d.scenarios.find((s) => s.id === model.scenario)?.label} scenario · expects {expected}
            </p>
          </div>
          <button ref={closeRef} type="button" className="drawer-close" onClick={onClose} aria-label="Close details">
            ×
          </button>
        </div>

        {!c && <p className="drawer-note">This checker did not run this model at {workersLabel(cell.workers)}.</p>}

        {c && c.o === "pass" && (
          <>
            <p className="drawer-outcome is-pass">Every run gave the right answer.</p>
            <dl className="stats">
              <div>
                <dt>Median</dt>
                <dd>{fmtS(c.wall[0])} s</dd>
              </div>
              <div>
                <dt>Fastest</dt>
                <dd>{fmtS(c.wall[1])} s</dd>
              </div>
              <div>
                <dt>Slowest</dt>
                <dd>{fmtS(c.wall[2])} s</dd>
              </div>
              <div>
                <dt>Spread</dt>
                <dd>{c.spread}%</dd>
              </div>
              <div>
                <dt>Peak RSS</dt>
                <dd>{fmtMB(c.rss)} MB</dd>
              </div>
              <div>
                <dt>Against TLC</dt>
                <dd>{fmtX(c.vs_tlc)}</dd>
              </div>
              {c.prep !== null && (
                <div>
                  <dt>Build time</dt>
                  <dd>{fmtS(c.prep)} s</dd>
                </div>
              )}
              <div>
                <dt>States</dt>
                <dd>{model.distinct !== null ? `${fmtInt(model.distinct)}, as expected` : `found the ${model.expect} violation`}</dd>
              </div>
            </dl>
            <h4 className="drawer-h4">
              {c.runs.length} hyperfine runs, in run order
            </h4>
            <ol className="runs">
              {c.runs.map((t, i) => (
                <li key={i}>
                  <span className="run-i">#{i + 1}</span>
                  <span className="run-bar">
                    <span style={{ width: `${(t / c.wall[2]) * 100}%` }} className={t === c.wall[0] ? "is-median" : undefined} />
                  </span>
                  <span className="run-t">{fmtS(t)} s</span>
                </li>
              ))}
            </ol>
            <p className="drawer-note">Spread is the slowest run minus the fastest, divided by the median.</p>
            {later && <p className="drawer-note">{later}</p>}
          </>
        )}

        {c && c.o !== "pass" && (
          <>
            <p className={`drawer-outcome ${c.o === "wrong" ? "is-wrong" : "is-problem"}`}>
              {c.o === "wrong" ? "Wrong answer" : c.o === "timeout" ? "Timeout" : "Error"}: {c.why}
            </p>
            <dl className="stats">
              <div>
                <dt>States reported</dt>
                <dd>{c.distinct === null ? "none" : fmtInt(c.distinct)}</dd>
              </div>
              <div>
                <dt>Expected</dt>
                <dd>{typeof c.expected === "number" ? fmtInt(c.expected) : c.expected}</dd>
              </div>
              <div>
                <dt>Exit code</dt>
                <dd>{c.exit_code === null ? "none" : c.exit_code}</dd>
              </div>
              <div>
                <dt>Time limit</dt>
                <dd>{model.timeout} s</dd>
              </div>
            </dl>
            <h4 className="drawer-h4">Log tail</h4>
            <pre className="log">{trimLog(c.log_tail)}</pre>
          </>
        )}

        <p className="drawer-links">
          <a href={checker.repo} target="_blank" rel="noreferrer">
            {checker.name} repository
          </a>
          {model.source_url && (
            <a href={model.source_url} target="_blank" rel="noreferrer">
              {model.module} source
            </a>
          )}
        </p>
      </aside>
    </div>
  );
}
