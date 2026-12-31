import { useEffect, useState } from "react";
import type { BenchData, Checker, Workers } from "../types";
import { comparableTime, fmtInt, fmtS, passCell, workersLabel } from "../lib/data";
import { useInView, useReducedMotion } from "../lib/hooks";
import { Swatch } from "./ui";

const MODEL = "Philosophers7";
const PLAY_MS = 2600;
const MAX_ROWS = 10;

/**
 * Replays the largest model as a race up to the moment the fastest checker finishes.
 *
 * Each bar is the share of the model's distinct states a checker had explored by then, taking its
 * measured median time and a steady rate. It shows what "30 times faster" means: when the fastest
 * checker is done, the reference is a few percent in.
 *
 * @param d The site data.
 * @param w The worker count selected at the top of the page.
 * @param rows The checkers the page's filter currently shows.
 */
export function RaceReplay({ d, w, rows }: { d: BenchData; w: Workers; rows: Checker[] }) {
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>();
  const [run, setRun] = useState(0);
  const [progress, setProgress] = useState(reduced ? 1 : 0);
  const [seen, setSeen] = useState(false);
  if (inView && !seen) setSeen(true);

  const model = d.models.find((m) => m.id === MODEL);
  const states = model?.distinct ?? 0;
  const timed = rows
    .flatMap((c) => {
      const time = model && comparableTime(d, w, c, model);
      const measured = passCell(d, w, c.id, MODEL)?.wall[0];
      return time && measured ? [{ c, time, measured }] : [];
    })
    .sort((a, b) => a.time - b.time);
  const reference = timed.find((x) => x.c.id === d.meta.reference);
  const top = timed.slice(0, MAX_ROWS);
  const shown = reference && !top.includes(reference) ? [...top.slice(0, MAX_ROWS - 1), reference] : top;
  const fastest = shown[0]?.time ?? 0;

  useEffect(() => {
    if (reduced) {
      setProgress(1);
      return;
    }
    if (!seen) return;
    // One animation frame loop per run, cancelled on replay and on unmount.
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / PLAY_MS);
      setProgress(p);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    setProgress(0);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run, reduced, seen]);

  if (shown.length < 2 || states === 0) return null;
  const clock = progress * fastest;

  return (
    <div className="card race" ref={ref}>
      <h3 className="card-title">The largest model, as a race</h3>
      <p className="card-note">
        {MODEL}, {fmtInt(states)} distinct states, {workersLabel(w)}. The clock stops when the fastest checker finishes. Each bar is how much of
        the state space a checker has explored by then, from its measured median time at a steady rate.
      </p>
      <p className="race-clock" aria-hidden="true">
        t = {clock.toFixed(2)} s
      </p>
      <ol className="race-rows">
        {shown.map(({ c, time, measured }) => {
          const share = Math.min(1, clock / time);
          const finalShare = Math.min(1, fastest / time);
          return (
            <li key={c.id} className="race-row">
              <span className="race-name">
                <Swatch color={c.color} />
                {c.name}
              </span>
              <span className="race-track" aria-hidden="true">
                <span className="race-fill" style={{ transform: `scaleX(${share})`, background: c.color }} />
              </span>
              <span className="race-count" aria-hidden="true">
                {fmtInt(Math.floor(share * states))}
              </span>
              <span className="race-time">
                <span className="sr-only">
                  {(finalShare * 100).toFixed(finalShare < 0.1 ? 1 : 0)}% explored when the fastest finished. Full run:{" "}
                </span>
                {fmtS(measured)} s{c.timed_later && <span title="Timed later, on other machines">†</span>}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="card-foot">
        Only checkers that report the right state count on this model are shown.{" "}
        {shown.some((x) => x.c.timed_later) && "† timed later, on other machines: its bar uses its time scaled to the main run's machines. "}
        <button type="button" className="mc-replay" onClick={() => setRun((n) => n + 1)} disabled={reduced}>
          Replay
        </button>
      </p>
    </div>
  );
}
