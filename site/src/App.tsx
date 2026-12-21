import { useCallback, useEffect, useMemo, useState } from "react";
import type { BenchData, CellRef, Filter, Workers } from "./types";
import { WORKERS } from "./types";
import { isClean, isFull, ran, workersLabel } from "./lib/data";
import { useScrollSpy, useTheme, useUrlState } from "./lib/hooks";
import { Hero } from "./components/Hero";
import { BenchmarksTable } from "./components/BenchmarksTable";
import { CellDrawer } from "./components/CellDrawer";
import { SpeedMemoryChart } from "./components/SpeedMemoryChart";
import { Leaderboards } from "./components/Leaderboards";
import { CompareSection } from "./components/CompareSection";
import { ScalingSection } from "./components/ScalingSection";
import { CheckersSection } from "./components/CheckersSection";
import { QuestionsSection } from "./components/QuestionsSection";
import { WrongAndErrors } from "./components/WrongAndErrors";
import { Footer } from "./components/Footer";
import { Pill } from "./components/ui";

const SECTIONS: { id: string; label: string }[] = [
  { id: "benchmarks", label: "Benchmarks" },
  { id: "speed-memory", label: "Speed and memory" },
  { id: "leaderboards", label: "Leaderboards" },
  { id: "compare", label: "Compare" },
  { id: "scaling", label: "Scaling" },
  { id: "checkers", label: "Checkers" },
  { id: "questions", label: "Questions" },
  { id: "wrong-answers", label: "Wrong answers" },
];

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "clean", label: "0 wrong" },
  { id: "full", label: "25/25 full" },
];

export function App() {
  const [data, setData] = useState<BenchData | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => {
    // Strict Mode runs this effect twice in development. Only the request of the live effect may
    // set state, so an older request that fails late cannot replace a loaded page with an error.
    let live = true;
    fetch("./data.json")
      .then((r) => r.json())
      .then((d: BenchData) => {
        if (live) setData(d);
      })
      .catch((e: unknown) => {
        if (live) setFailed(String(e));
      });
    return () => {
      live = false;
    };
  }, []);

  // index.html ships the results as static markup. It stays on screen while data.json loads,
  // so nobody sees a blank page, and it leaves when the app is ready to draw.
  useEffect(() => {
    if (data) document.getElementById("static")?.remove();
  }, [data]);

  if (failed) return <p className="load-state">Could not load data.json: {failed}</p>;
  if (!data) return null;
  return <Page d={data} />;
}

function Page({ d }: { d: BenchData }) {
  const defaultCompare = useMemo(() => {
    const top = d.headlines["1"][0]?.checker_id;
    return top && top !== d.meta.reference ? [d.meta.reference, top] : [d.meta.reference, d.checkers[0]?.id ?? ""];
  }, [d]);
  const checkerIds = useMemo(() => d.checkers.map((c) => c.id), [d]);
  const [url, setUrl] = useUrlState(defaultCompare, checkerIds);
  const [theme, nextTheme] = useTheme();
  const [drawer, setDrawer] = useState<CellRef | null>(null);
  const closeDrawer = useCallback(() => setDrawer(null), []);
  const active = useScrollSpy(
    SECTIONS.map((s) => s.id),
    120,
  );

  const { w, filter } = url;
  const ranAt = d.checkers.filter((c) => ran(c, w));
  const filterCount: Record<Filter, number> = {
    all: ranAt.length,
    clean: ranAt.filter(isClean).length,
    full: ranAt.filter((c) => isFull(d, c, w)).length,
  };
  const visible = ranAt.filter((c) =>
    filter === "all" ? true : filter === "clean" ? isClean(c) : isFull(d, c, w),
  );
  const fullModels = d.meta.model_count;

  return (
    <>
      <div className="page" inert={drawer !== null}>
      <a className="skip-link" href="#main">
        Skip to the benchmarks
      </a>
      <Hero d={d} w={w} theme={theme} onTheme={nextTheme} />
      <div className="sticky">
        <nav className="section-nav" aria-label="Sections">
          <div className="wrap nav-row">
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className={active === s.id ? "is-active" : undefined} aria-current={active === s.id ? "true" : undefined}>
                {s.label}
              </a>
            ))}
          </div>
        </nav>
        <div className="controls">
          <div className="wrap controls-row">
            <div className="pill-group" role="group" aria-label="Worker count">
              {WORKERS.map((n: Workers) => (
                <Pill key={n} active={w === n} count={d.checkers.filter((c) => ran(c, n)).length} onClick={() => setUrl({ w: n })}>
                  {workersLabel(n)}
                </Pill>
              ))}
            </div>
            <span className="controls-sep" aria-hidden="true" />
            <div className="pill-group" role="group" aria-label="Correctness filter">
              {FILTERS.map((f) => (
                <Pill key={f.id} active={filter === f.id} count={filterCount[f.id]} onClick={() => setUrl({ filter: f.id })}>
                  {f.id === "full" ? `${fullModels}/${fullModels} full` : f.label}
                </Pill>
              ))}
            </div>
          </div>
        </div>
      </div>
      <main className="wrap" id="main">
        <BenchmarksTable d={d} w={w} rows={visible} onOpen={setDrawer} />
        <SpeedMemoryChart d={d} w={w} rows={visible} onOpen={setDrawer} />
        <Leaderboards d={d} w={w} rows={visible} />
        <CompareSection d={d} w={w} ids={url.compare} onChange={(compare) => setUrl({ compare })} />
        <ScalingSection d={d} w={w} />
        <CheckersSection d={d} />
        <QuestionsSection d={d} />
        <WrongAndErrors d={d} onOpen={setDrawer} />
      </main>
      <Footer d={d} />
      </div>
      <CellDrawer d={d} cell={drawer} onClose={closeDrawer} />
    </>
  );
}
