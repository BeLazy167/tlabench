import { useState } from "react";
import type { BenchData, CellRef, ProblemCell, Workers } from "../types";
import { joinList, workersLabel } from "../lib/data";
import { CaretIcon, MoreToggle, TlaRule } from "./ui";

const TOP_ERRORS = 8;

interface WrongGroup {
  key: string;
  checker: string;
  name: string;
  model: string;
  why: string;
  workers: Workers[];
}

function rank(d: BenchData, id: string): number {
  return d.checkers.findIndex((c) => c.id === id);
}

function groupWrong(d: BenchData): WrongGroup[] {
  const map = new Map<string, WrongGroup>();
  for (const c of d.wrong_cells) {
    const key = `${c.checker}|${c.model}|${c.why}`;
    const g = map.get(key) ?? { key, checker: c.checker, name: c.checker_name, model: c.model, why: c.why, workers: [] };
    g.workers.push(c.workers);
    map.set(key, g);
  }
  return [...map.values()].sort((a, b) => rank(d, a.checker) - rank(d, b.checker) || (a.workers[0] ?? 0) - (b.workers[0] ?? 0));
}

function workersText(ws: Workers[]): string {
  const sorted = [...ws].sort((a, b) => a - b);
  return sorted.length === 1 ? workersLabel(sorted[0] ?? 1) : `${joinList(sorted.map(String))} workers`;
}

export function WrongAndErrors({ d, onOpen }: { d: BenchData; onOpen: (c: CellRef) => void }) {
  const wrong = groupWrong(d);
  const wrongCheckers = new Set(d.wrong_cells.map((c) => c.checker)).size;
  const errors = d.error_cells.filter((c) => c.outcome === "error").length;
  const timeouts = d.error_cells.filter((c) => c.outcome === "timeout").length;
  const workers = joinList(d.meta.workers.map(String));

  return (
    <section id="wrong-answers" className="section problems" aria-label="Wrong answers, errors and timeouts">
      <div className="problems-col">
        <header className="section-head">
          <h2>Wrong answers</h2>
          <p className="lede">
            {wrongCheckers} checkers reported a result that differs from the expected one, with no error. {d.wrong_cells.length} cells are wrong
            across {workers} workers.
          </p>
          <TlaRule
            name="Wrong(c, m)"
            body={"\\E r \\in Runs(c, m) : Finished(r) /\\ Answer(r) # Expected(m)"}
            words="A cell is wrong when some run finished and gave an answer that differs from the expected one."
          />
        </header>
        <div className="card wrong-card">
          <ul className="wrong-list">
            {wrong.map((g) => (
              <li key={g.key}>
                <button type="button" className="wrong-row" onClick={() => onOpen({ checker: g.checker, model: g.model, workers: g.workers[0] ?? 1 })}>
                  <span className="wr-checker">{g.name}</span>
                  <span className="wr-model">{g.model}</span>
                  <span className="wr-workers">{workersText(g.workers)}</span>
                  <span className="wr-why">{g.why}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="problems-col problems-col-narrow">
        <header className="section-head">
          <h2>Errors and timeouts</h2>
          <p className="lede">
            {d.error_cells.length} cells have no timed result across {workers} workers. {errors} are errors and {timeouts} are timeouts.
          </p>
        </header>
        <ErrorCard d={d} onOpen={onOpen} />
        <p className="caption">An error is a run that gave no answer for the model. A timeout is a run with no result inside the time limit of its model.</p>
      </div>
    </section>
  );
}

function ErrorCard({ d, onOpen }: { d: BenchData; onOpen: (c: CellRef) => void }) {
  const [showAll, setShowAll] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const byChecker = new Map<string, ProblemCell[]>();
  for (const c of d.error_cells) byChecker.set(c.checker, [...(byChecker.get(c.checker) ?? []), c]);
  const rows = [...byChecker.entries()]
    .map(([id, cells]) => ({
      id,
      name: cells[0]?.checker_name ?? id,
      cells,
      errors: cells.filter((c) => c.outcome === "error").length,
      timeouts: cells.filter((c) => c.outcome === "timeout").length,
    }))
    .sort((a, b) => b.cells.length - a.cells.length || rank(d, a.id) - rank(d, b.id));
  const visible = showAll ? rows : rows.slice(0, TOP_ERRORS);

  return (
    <div className="card error-card">
      <ul className="error-list">
        {visible.map((r) => {
          const isOpen = open === r.id;
          return (
            <li key={r.id}>
              <button type="button" className="error-row" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : r.id)}>
                <span className="er-checker">{r.name}</span>
                <span>
                  {r.errors} error{r.errors === 1 ? "" : "s"}
                </span>
                <span>
                  {r.timeouts} timeout{r.timeouts === 1 ? "" : "s"}
                </span>
                <span className={`caret${isOpen ? " is-open" : ""}`} aria-hidden="true">
                  <CaretIcon />
                </span>
              </button>
              {isOpen && (
                <ul className="error-cells">
                  {[...r.cells]
                    .sort((a, b) => a.model.localeCompare(b.model) || a.workers - b.workers)
                    .map((c) => (
                      <li key={`${c.model}|${c.workers}`}>
                        <button type="button" onClick={() => onOpen({ checker: c.checker, model: c.model, workers: c.workers })}>
                          <span className="ec-model">{c.model}</span>
                          <span className="ec-w">{c.workers}w</span>
                          <span className="ec-why">
                            {c.outcome}: {c.why}
                          </span>
                        </button>
                      </li>
                    ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
      {rows.length > TOP_ERRORS && <MoreToggle open={showAll} onToggle={() => setShowAll((s) => !s)} label={`Show all ${rows.length} checkers`} />}
    </div>
  );
}
