import type { BenchData, Workers } from "../types";
import { fmtInt, joinList, ran, runsPhrase, shortCpu, updatedDate, workersLabel, KEY } from "../lib/data";
import { useCopy, type Theme } from "../lib/hooks";
import { HeroCheck } from "./HeroCheck";
import { Swatch } from "./ui";

const THEME_LABEL: Record<Theme, string> = { auto: "Auto", light: "Light", dark: "Dark" };

export function Hero({ d, w, theme, onTheme }: { d: BenchData; w: Workers; theme: Theme; onTheme: () => void }) {
  const [copied, copy] = useCopy();
  const { meta } = d;
  const sh = meta.shards;
  const ranCount = d.checkers.filter((c) => ran(c, w)).length;
  const headlines = d.headlines[KEY[w]];

  return (
    <header className="hero">
      <div className="wrap">
        <div className="topbar">
          <a className="brand" href="#top" aria-label="tlabench home">
            tlabench <span className="brand-v">{meta.version}</span>
          </a>
          <nav className="toplinks" aria-label="Resources">
            <a href="#questions">Questions</a>
            <a href="https://github.com/BeLazy167/tlabench">GitHub</a>
            <a href="https://github.com/BeLazy167/tlabench/blob/main/CONTRIBUTING.md">Add a checker</a>
            <a href="./report.md">report.md</a>
            <a href="./data.json">data.json</a>
            <a href="./llms.txt">llms.txt</a>
            <button type="button" className="theme-btn" onClick={onTheme} aria-label={`Colour theme: ${THEME_LABEL[theme]}. Click to change.`}>
              <ThemeIcon theme={theme} />
              {THEME_LABEL[theme]}
            </button>
          </nav>
        </div>

        <div className="hero-top">
          <div className="hero-words">
        <h1 id="top">TLA+ model checker benchmarks</h1>
        <p className="hero-lede">
          {meta.checker_count} checker entries, benchmarked side by side on {meta.model_count} pinned TLA+ models at{" "}
          {joinList(meta.workers.map(String))} workers.
        </p>

        <div className="prompt-row">
          <button type="button" className="prompt-btn" onClick={() => copy(d.agent_prompt)} aria-live="polite">
            {copied ? "Copied!" : "Copy a prompt for your AI agent"}
          </button>
          <p className="prompt-hint">Paste it into Claude Code, Cursor, Codex or ChatGPT in your repo to ask which checker suits your specs.</p>
        </div>
          </div>
          <HeroCheck d={d} />
        </div>

        <p className="kpi-head">
          {workersLabel(w)} · {ranCount} checkers
        </p>
        <div className="kpis">
          {headlines.map((h) => (
            <div className="kpi" key={h.label}>
              <div className="kpi-label">{h.label}</div>
              <div className="kpi-value">
                {h.value}
                <span className="kpi-unit">{h.unit}</span>
              </div>
              <a className="kpi-checker" href={h.repo} target="_blank" rel="noreferrer">
                <Swatch color={h.color} />
                {h.checker_name}
              </a>
              {h.caveat && <div className="kpi-caveat">{h.caveat}</div>}
            </div>
          ))}
        </div>

        <div className="meta-bar">
          <span>
            Updated {updatedDate(d)} · {runsPhrase(d)} · {fmtInt(meta.total_runs)} runs · benchmark {meta.version}
          </span>
          <span>
            {sh.count} identical Boat large VMs · {shortCpu(d)}, {meta.machine.logical_cpus} cores, {meta.machine.memory_gb} GB · calibration{" "}
            {sh.cal_min_s.toFixed(3)}s to {sh.cal_max_s.toFixed(3)}s · CPU steal {sh.steal_min_pct.toFixed(2)}% to {sh.steal_max_pct.toFixed(2)}%
          </span>
        </div>
      </div>
    </header>
  );
}

function ThemeIcon({ theme }: { theme: Theme }) {
  if (theme === "dark")
    return (
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
        <path d="M13.5 9.5A5.5 5.5 0 0 1 6.5 2.5a5.5 5.5 0 1 0 7 7Z" fill="currentColor" />
      </svg>
    );
  if (theme === "light")
    return (
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
        <circle cx="8" cy="8" r="3" fill="currentColor" />
        <g stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
          <path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1" />
        </g>
      </svg>
    );
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8 2a6 6 0 0 1 0 12Z" fill="currentColor" />
    </svg>
  );
}
