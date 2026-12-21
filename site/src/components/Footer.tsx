import type { BenchData } from "../types";
import { fmtInt, shortCpu, updatedDate } from "../lib/data";

export function Footer({ d }: { d: BenchData }) {
  const { meta } = d;
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          <div>
            <p className="brand footer-brand">
              tlabench <span className="brand-v">{meta.version}</span>
            </p>
            <p>
              {meta.checker_count} checker entries, {meta.model_count} pinned TLA+ models, {fmtInt(meta.total_runs)} total runs.
            </p>
            <p className="footer-hw">
              {meta.shards.count} identical Boat large VMs · {shortCpu(d)}, {meta.machine.logical_cpus} cores, {meta.machine.memory_gb} GB RAM ·{" "}
              {meta.machine.os} · {meta.hyperfine}
            </p>
          </div>
          <nav className="footer-links" aria-label="Downloads">
            <a href="https://github.com/BeLazy167/tlabench">GitHub</a>
            <a href="https://github.com/BeLazy167/tlabench/blob/main/CONTRIBUTING.md">Add a checker</a>
            <a href="./report.md">report.md</a>
            <a href="./data.json">data.json</a>
            <a href="./llms.txt">llms.txt</a>
          </nav>
        </div>
        <div className="footer-bottom">
          <span>Always cross-check a fast checker against Java TLC before trusting a final production sign-off.</span>
          <span>
            Updated {updatedDate(d)} · benchmark {meta.version}
          </span>
        </div>
      </div>
    </footer>
  );
}
