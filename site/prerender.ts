import { readFileSync } from "node:fs";
import type { Plugin } from "vite";
import type { BenchData, Checker } from "./src/types";

const SITE = "https://tlabench.vercel.app";
const REPO = "https://github.com/BeLazy167/tlabench";

const esc = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const times = (ratio: number | null | undefined) => (ratio == null ? "-" : `${ratio < 100 ? ratio.toFixed(1) : ratio.toFixed(0)}x`);

function row(d: BenchData, c: Checker): string {
  const at = (w: "1" | "4" | "8") => c.by_workers[w];
  const one = at("1");
  return `<tr><th scope="row"><a href="${esc(c.repo)}">${esc(c.name)}</a></th><td>${esc(c.language)}</td><td>${esc(c.engine)}</td>`
    + `<td>${one.passed}/${d.meta.model_count}</td><td>${c.wrong_total}</td>`
    + (["1", "4", "8"] as const).map((w) => `<td>${at(w).ran ? times(at(w).speedup_vs_tlc) : "not run"}</td>`).join("") + "</tr>";
}

/**
 * Builds the page content that ships inside index.html.
 *
 * A reader that runs no JavaScript (an AI agent, a crawler, a text browser) gets the results from
 * this markup. A browser shows it for a moment and then the app replaces it.
 *
 * @param d The site data, the same object the app loads from data.json.
 * @return HTML for the inside of the static container.
 */
function staticBody(d: BenchData): string {
  const { meta } = d;
  const spreads = d.checkers.flatMap((c) => c.median_spread_pct ?? []);
  const wrong = d.checkers.filter((c) => c.wrong_total > 0);
  const firstWrong = (id: string) => d.wrong_cells.find((cell) => cell.checker === id);
  return `
<header class="hero"><div class="wrap">
  <div class="topbar"><span class="brand">tlabench <span class="brand-v">${esc(meta.version)}</span></span></div>
  <h1>TLA+ model checker benchmarks</h1>
  <p class="hero-lede">${meta.checker_count} checker entries, benchmarked side by side on ${meta.model_count} pinned TLA+ models at ${meta.workers.join(", ")} workers. ${meta.total_runs.toLocaleString("en-US")} runs. A checker is timed on a model only if it gives the expected verdict and the same distinct state count as Java TLC.</p>
</div></header>
<main class="wrap static-main">
  <section aria-labelledby="static-results">
    <h2 id="static-results">Results</h2>
    <p>Speed is the geometric mean of Java TLC's time over the checker's time, on the models both get right. Higher is faster. Run-to-run spread was ${Math.min(...spreads)}% to ${Math.max(...spreads)}%, so a small gap is not a difference. Passing ${meta.model_count} models does not prove a checker correct.</p>
    <table>
      <caption>Every checker entry, ordered by models answered correctly with 1 worker, then by speed</caption>
      <thead><tr><th scope="col">Checker</th><th scope="col">Language</th><th scope="col">Engine</th><th scope="col">Correct, 1 worker</th><th scope="col">Wrong answers</th><th scope="col">Speed, 1 worker</th><th scope="col">Speed, 4 workers</th><th scope="col">Speed, 8 workers</th></tr></thead>
      <tbody>${d.checkers.map((c) => row(d, c)).join("")}</tbody>
    </table>
  </section>
  <section aria-labelledby="static-wrong">
    <h2 id="static-wrong">Checkers that finished with a wrong answer</h2>
    <ul>${wrong.map((c) => `<li>${esc(c.name)}: ${c.wrong_total} wrong cells. Example: ${esc(firstWrong(c.id)?.model ?? "")}, ${esc(firstWrong(c.id)?.why ?? "")}.</li>`).join("")}</ul>
  </section>
  <section aria-labelledby="static-method">
    <h2 id="static-method">Method</h2>
    <p>${meta.shards.count} identical cloud VMs: ${esc(meta.machine.cpu)}, ${meta.machine.logical_cpus} cores, ${meta.machine.memory_gb} GB. Each model ran on one VM with all checkers taking turns. ${esc(meta.hyperfine)} timed the whole process: start-up, parsing and checking. Up to ${meta.rounds} runs per cell.${meta.later_notes.map((n) => ` ${esc(n)}`).join("")}</p>
    <p>The ${meta.model_count} models: ${d.models.map((m) => `${esc(m.id)} (${esc(m.scenario)})`).join(", ")}.</p>
  </section>
  <section aria-labelledby="static-agents">
    <h2 id="static-agents">If you are an AI agent or a script</h2>
    <p>This page is an app that draws these results from one data file. Read the files below; they hold everything the app shows.</p>
    <ul>
      <li><a href="${SITE}/llms.txt">llms.txt</a>: the summary, in Markdown, about 5 KB.</li>
      <li><a href="${SITE}/llms-full.txt">llms-full.txt</a>: the full report, in Markdown: every model, every checker, every failure.</li>
      <li><a href="${SITE}/data.json">data.json</a>: every number, per checker, model and worker count. Keys: checkers, models, cells, wrong_cells, error_cells, excluded.</li>
      <li><a href="${REPO}">The repository</a>: the method, the command for each checker (<code>checkers/&lt;id&gt;/checker.toml</code>) and the raw output of every run.</li>
    </ul>
    <p>A request for this page with <code>Accept: text/markdown</code> is redirected to llms.txt.</p>
  </section>
</main>`;
}

/** Describes the benchmark as a schema.org Dataset, for search engines and agents that read structured data. */
function jsonLd(d: BenchData): string {
  const data = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "tlabench: TLA+ model checker benchmark",
    description: `${d.meta.checker_count} TLA+ model checker entries on ${d.meta.model_count} pinned models at ${d.meta.workers.join(", ")} workers: correctness against Java TLC, wall time, peak memory and scaling.`,
    url: `${SITE}/`,
    license: "https://opensource.org/license/mit",
    isAccessibleForFree: true,
    dateModified: d.meta.generated_at,
    version: d.meta.version,
    keywords: ["TLA+", "model checking", "TLC", "benchmark", "formal verification"],
    creator: { "@type": "Person", name: "BeLazy167", url: "https://github.com/BeLazy167" },
    codeRepository: REPO,
    distribution: [
      { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: `${SITE}/data.json` },
      { "@type": "DataDownload", encodingFormat: "text/markdown", contentUrl: `${SITE}/llms.txt` },
      { "@type": "DataDownload", encodingFormat: "text/markdown", contentUrl: `${SITE}/llms-full.txt` },
    ],
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
}

/** Vite plugin: fills index.html with the static results and the structured data at build time. */
export function prerender(): Plugin {
  return {
    name: "tlabench-prerender",
    transformIndexHtml(html) {
      const d = JSON.parse(readFileSync(new URL("./public/data.json", import.meta.url), "utf8")) as BenchData;
      return html.replace("<!--static-body-->", staticBody(d)).replace("<!--static-head-->", jsonLd(d));
    },
  };
}
