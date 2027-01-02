import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { files, loadCheckers, loadModels, read, root, type Checker, type Model, type Run } from "./classify";
import { fixed, grouped, round } from "./numbers";
import { repoFacts, reposFetchedAt } from "./repos";
import { geomean, median, multiple, reference, Results, scenarios, seconds, type Cell } from "./results";

const scenarioMeta = {
  startup: {
    label: "Startup",
    description: "One tiny model of 58 states that measures process launch and parsing overhead.",
  },
  safety: {
    label: "Safety",
    description: "Invariant checking with no temporal properties across 10 models from 44k to 724k states.",
  },
  liveness: {
    label: "Liveness",
    description: "Temporal properties checked over the full state graph across 5 models.",
  },
  symmetry: {
    label: "Symmetry",
    description: "Models that declare SYMMETRY reduction sets in their config file.",
  },
  violation: {
    label: "Violation",
    description: "Broken models where the checker must detect an invariant, deadlock, or liveness bug.",
  },
  large: {
    label: "Large",
    description: "State spaces over one million distinct states, up to 14.3M on Philosophers7.",
  },
};
const palette = [
  "#1d4ed8", "#0f766e", "#6d28d9", "#0369a1", "#15803d", "#4338ca", "#0e7490",
  "#2563eb", "#475569", "#7c3aed", "#0d9488", "#1e40af", "#334155", "#047857",
  "#4f46e5", "#0284c7", "#5b21b6", "#166534", "#3730a3", "#0891b2", "#64748b",
  "#3b82f6", "#14b8a6", "#6366f1", "#06b6d4", "#10b981", "#7e22ce", "#52525b", "#0c4a6e", "#9f1239",
];
const optional = (value: number | null, digits: number) => value === null ? null : round(value,digits);
const wallTime = (value: number) => round(value, value < 1 ? 4 : 3);
const short = (value: number | null) => value === null ? "-" : (value < 0.01 ? fixed(value,3) : seconds(value)) + "s";

function logTail(res: Results, r: Run) {
  const file = join(res.folder(r.checker), res.logFile(r));
  if (!existsSync(file)) return "";
  const text = read(file).replace(/\x1b\[[0-9;]*[A-Za-z]/g, "").split(/\n|\v|\f|\x85|\u2028|\u2029/)
    .map(line => line.trimEnd()).filter(Boolean).join("\n");
  const chars = Array.from(text);
  return chars.length <= 500 ? text : chars.slice(-500).join("").trimStart();
}

function excluded() {
  return files("checkers/*/EXCLUDED.md").map(file => {
    const id = basename(dirname(file));
    const details_md = read(file).trim();
    const [heading,...lines] = details_md.split("\n");
    const parts = [];
    for (const line of lines.map(s => s.trim()).filter(Boolean)) {
      if (/^(```|## |Tried on )/.test(line)) break;
      parts.push(line);
      if (parts.join(" ").length >= 220) break;
    }
    return { id, title: heading.replace(/^[# ]+/, "").trim() || id, summary: parts.join(" ").replace(/\s+/g," ").trim(), details_md };
  });
}

function metrics(res: Results, c: string, w: number) {
  const outcomes = res.models.map(m => res.outcome(c,m.id,w));
  const count = (kind: string) => outcomes.filter(o => o === kind).length;
  const passed = count("pass");
  const speed = res.speedup(c,w);
  const withBuild = res.speedup(c,w,res.models,true);
  const rss = (id: string) => res.cell(c,id,w)?.summary.rss_mb?.median ?? null;
  const memory = res.models.flatMap(m => rss(m.id) ?? []);
  const byScenario = scenarios.map(sc => {
    const subset = res.models.filter(m => m.scenario === sc);
    const { ratio, n } = res.speedup(c,w,subset);
    const walls = subset.flatMap(m => res.comparableWall(c,m.id,w) ?? []);
    return [sc, {
      speedup: optional(ratio,3), speedup_incl_build: optional(res.speedup(c,w,subset,true).ratio,3),
      passed: c === reference ? subset.filter(m => res.outcome(c,m.id,w) === "pass").length : n,
      total: subset.length, wall_sum_s: walls.length ? round(walls.reduce((a,b) => a+b),3) : null,
    }] as const;
  });
  return {
    ran: outcomes.some(o => o !== "absent"), passed, wrong: count("wrong"), errors: count("error"), timeouts: count("timeout"),
    speedup_vs_tlc: c === reference && passed ? 1 : optional(speed.ratio,3),
    speedup_incl_build: c === reference && passed ? 1 : optional(withBuild.ratio,3),
    speedup_n: speed.n, scenarios: Object.fromEntries(byScenario),
    median_rss_mb: memory.length ? round(median(memory),1) : null,
    p7_wall_s: optional(res.wall(c,"Philosophers7",w),4), p7_rss_mb: optional(rss("Philosophers7"),1),
    paxos_wall_s: optional(res.wall(c,"PaxosCommit",w),4),
  };
}

/** When and where a checker was timed, if its rows are not from the main run. */
function timedLater(res: Results, c: string) {
  const run = res.later.get(c);
  if (!run) return null;
  return {
    date: run.env.started.slice(0,10), vms: run.env.shards!.length,
    tlc_range: res.laterRange(run).map(n => round(n,2)),
    tlc_slower_pct: Object.fromEntries(res.workers.map(w => [w, round(100 * (res.laterSlowdown(run,w) - 1))] as const)),
  };
}

function checkerData(res: Results, spec: Checker, index: number) {
  const { id } = spec;
  const info = res.env.checkers[id];
  const builds = res.cells.filter(cell => cell.summary.checker === id && cell.prep !== null);
  // Only models it got right: a build that fails ends early and would make the median too small.
  const times = builds.filter(cell => cell.summary.workers === res.one && res.wall(id,cell.summary.model,res.one)).map(cell => cell.prep!);
  const spreads = res.spreads(id);
  const ratios = res.scaling(id);
  return {
    id, name: res.name(id), repo: info.repo, language: info.language || "", engine: info.engine || "",
    ...repoFacts(info.repo),
    pinned: info.pinned || "", version_full: info.version.split("\n")[0], supports_workers: spec.workers ?? true,
    command: spec.run.join(" "), color: palette[index % palette.length], wrong_total: res.wrong(id),
    timed_later: timedLater(res,id),
    median_spread_pct: spreads.length ? round(100*median(spreads)) : null,
    has_prepare_time: !!spec.prepare || builds.length > 0, prepare_median_s: times.length ? round(median(times),3) : null,
    scaling_1_to_8: ratios.length ? {
      geomean: round(geomean(ratios)!,3), min: round(Math.min(...ratios),3), max: round(Math.max(...ratios),3), count: ratios.length,
    } : null,
    by_workers: Object.fromEntries(res.workers.map(w => [w, metrics(res,id,w)] as const)),
  };
}
type SiteChecker = ReturnType<typeof checkerData>;

/**
 * Find the fastest fully correct checker and flag faster checkers with partial coverage.
 * Times rank by comparableWall. The value shown is the measured time.
 */
function headlines(res: Results, checkers: SiteChecker[], w: number) {
  const total = res.models.length;
  function winner(metric: "speedup_vs_tlc" | "p7_wall_s" | "paxos_wall_s" | "p7_rss_mb") {
    const direction = metric === "speedup_vs_tlc" ? -1 : 1;
    const model = { p7_wall_s: "Philosophers7", paxos_wall_s: "PaxosCommit" }[metric as string];
    const ranked = checkers.flatMap(c => {
      const stats = c.by_workers[w], value = stats[metric];
      return value == null ? [] : [{ c, stats, value, rank: (model ? res.comparableWall(c.id,model,w) : null) ?? value }];
    }).sort((a,b) => direction * (a.rank-b.rank));
    const best = ranked.find(r => r.stats.passed === total && r.stats.wrong === 0)!;
    const lead = ranked[0];
    const { id: checker_id, name: checker_name, repo, color } = best.c;
    let caveat = null;
    if (lead !== best && lead.rank !== best.rank) {
      const extra = lead.c.has_prepare_time ? ", check time only" : "";
      const coverage = `${lead.stats.passed}/${total}`;
      caveat = metric === "speedup_vs_tlc"
        ? `${lead.c.name} hits ${multiple(lead.value)} on ${coverage}${extra}`
        : `${lead.c.name} is ${short(lead.value)} on ${coverage}`;
    }
    if (ranked.some(r => r.stats.passed === total && r.stats.wrong === 0 && direction * (r.value-best.value) < 0)) {
      const scaled = `${fixed(best.rank,2)}s at the speed of the main run's VMs`;
      caveat = caveat ? `${scaled}. ${caveat}` : scaled;
    }
    return { checker_id, checker_name, repo, color, value: best.value, caveat };
  }
  const speed = winner("speedup_vs_tlc"), p7 = winner("p7_wall_s"), paxos = winner("paxos_wall_s"), rss = winner("p7_rss_mb");
  const memory = res.cell(reference,"Philosophers7",w)?.summary.rss_mb?.median;
  return [
    { ...speed, label: "Fastest 25/25 overall", value: multiple(speed.value), unit: "vs TLC" },
    { ...p7, label: "Fastest 14.3M states", value: fixed(p7.value,2), unit: "s",
      caveat: p7.caveat ?? `Philosophers7 (${fixed(res.wall(reference,"Philosophers7",w)!,0)}s TLC)` },
    { ...paxos, label: "Fastest PaxosCommit", value: fixed(paxos.value,2), unit: "s" },
    { ...rss, label: "Lowest RAM, 14.3M states", value: fixed(rss.value,0), unit: "MB",
      caveat: memory ? `TLC uses ${grouped(memory)} MB` : null },
  ];
}

function passedCell(res: Results, { summary: s, rows, prep }: Cell) {
  const t = s.wall_s!;
  const ref = res.referenceWall(s.checker,s.model,s.workers);
  return {
    o: "pass", wall: [t.median,t.min,t.max].map(wallTime), runs: rows.map(r => wallTime(r.wall_s!)),
    rss: round(s.rss_mb!.median,1), cpu: round(s.cpu_s!.median,3),
    spread: t.n >= 3 && t.median > 0 ? round(100*(t.max-t.min)/t.median) : null,
    prep: optional(prep,3), vs_tlc: ref && t.median ? round(ref/t.median,3) : null,
  };
}

function failure(res: Results, m: Model, r: Run) {
  return {
    checker: r.checker, checker_name: res.name(r.checker), model: m.id, workers: r.workers, outcome: r.outcome,
    why: r.why, distinct: r.distinct ?? null, expected: m.expect === "ok" ? m.distinct : m.expect, log_tail: logTail(res,r),
  };
}
type Failure = ReturnType<typeof failure>;

function matrix(res: Results, order: string[]) {
  const cells: Record<number,Record<string,Record<string,unknown>>> = {};
  const wrong_cells: Failure[] = [], error_cells: Failure[] = [];
  for (const w of res.workers) {
    cells[w] = {};
    for (const c of order) {
      const row: Record<string,unknown> = {};
      cells[w][c] = row;
      for (const m of res.models) {
        const cell = res.cell(c,m.id,w);
        if (!cell) continue;
        if (cell.bad) {
          const entry = failure(res,m,cell.bad);
          (entry.outcome === "wrong" ? wrong_cells : error_cells).push(entry);
          const { outcome: o, why, distinct, expected, log_tail } = entry;
          row[m.id] = { o, why, exit_code: cell.bad.exit_code ?? null, distinct, expected, log_tail };
        } else {
          row[m.id] = passedCell(res,cell);
        }
      }
    }
  }
  return { cells, wrong_cells, error_cells };
}

function metadata(res: Results) {
  const { env, calibrations, steals, loads, busy } = res;
  const shards = env.shards ?? [];
  return {
    version: "v1", started: env.started, generated_at: new Date().toISOString().split(".")[0] + "Z",
    repos_fetched_at: reposFetchedAt(),
    total_runs: res.runs.length, checker_count: res.checkers.length, model_count: res.models.length,
    later_notes: res.laterNotes(), workers: res.workers, rounds: env.rounds, hyperfine: env.hyperfine, reference, machine: env.machine,
    shards: {
      count: shards.length, cal_min_s: calibrations.length ? Math.min(...calibrations) : null,
      cal_max_s: calibrations.length ? Math.max(...calibrations) : null,
      steal_min_pct: steals.length ? Math.min(...steals) : null, steal_max_pct: steals.length ? Math.max(...steals) : null,
      load_median: round(median(loads),1), load_max: round(Math.max(...loads),1),
      busy_median: busy.length ? round(median(busy),1) : null, busy_max: busy.length ? round(Math.max(...busy),1) : null,
      items: shards.map(s => ({ shard: s.shard, models: s.models, calibration_s: s.calibration_s ?? null,
        cpu_steal_pct: s.cpu_steal_pct ?? null, rows: s.rows ?? null })),
    },
    sources: loadModels().source,
  };
}

/** Which entries to try first, from the numbers of this run: all 25 models right and no wrong answer at any worker count. */
function recommendations(checkers: SiteChecker[]) {
  const speed = (c: SiteChecker) => {
    const { 1: a, 8: d } = c.by_workers;
    return `${c.name} (${c.language}, ${multiple(a.speedup_vs_tlc)} at 1w${d.speedup_vs_tlc ? `, ${multiple(d.speedup_vs_tlc)} at 8w` : ", one worker only"})`;
  };
  const right = checkers.filter(c => c.by_workers[1].passed === 25 && !c.wrong_total && c.id !== reference)
    .sort((a,b) => (b.by_workers[1].speedup_vs_tlc ?? 0) - (a.by_workers[1].speedup_vs_tlc ?? 0));
  const own = right.find(c => c.id === "blood-tla"), others = right.filter(c => c !== own);
  return [
    ...own ? [`- Fastest with 25/25 and no wrong answer: ${speed(own)}. The owner of this benchmark also owns it, and it was tuned on these models.`] : [],
    `- The next with 25/25 and no wrong answer: ${others.slice(0,4).map(speed).join("; ")}.`,
  ];
}

function llms(meta: ReturnType<typeof metadata>, checkers: SiteChecker[], wrong: Failure[]) {
  const { machine: m, shards: s } = meta;
  const lines = [
    "# tlabench: TLA+ model checker benchmark", "",
    `${meta.checker_count} checker entries, ${meta.model_count} pinned TLA+ models, ${grouped(meta.total_runs)} total runs across worker counts ${meta.workers.join(", ")}.`,
    `Hardware: ${m.cpu}, ${m.physical_cores} cores, ${m.memory_gb} GB RAM, ${m.os}, kernel ${m.kernel}.`,
    `Shards: ${s.count} Boat large VMs. Calibration loop ${fixed(s.cal_min_s!,3)}s to ${fixed(s.cal_max_s!,3)}s. CPU steal ${fixed(s.steal_min_pct!,2)}% to ${fixed(s.steal_max_pct!,2)}%. Median busy CPUs ${fixed(s.busy_median!,1)} (max ${fixed(s.busy_max!,1)}).`,
    `All checkers for a given model ran interleaved on the same VM with hyperfine 2.0.0${checkers.some(c => c.timed_later) ? ", except the ones named next" : ""}.`,
    ...meta.later_notes,
    "Every time is whole process wall clock (startup, parsing, checking). Cells are timed only if every run gave the right answer.",
    "", "## Checkers passing all 25 models with zero wrong answers", "",
    "Speed is geometric mean of TLC time over checker time (higher is faster).", "",
    "| Checker | Language | Engine | 1w vs TLC | 4w vs TLC | 8w vs TLC | P7 1w | P7 8w | 1w->8w scaling | Median spread |",
    "| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
  ];
  const partial = ["", "## Partial checkers with zero wrong answers", "",
    "| Checker | Correct 1w | 1w vs TLC | 8w vs TLC | Notes |", "| --- | ---: | ---: | ---: | --- |"];
  const failures = ["", "## Checkers with silent wrong answers", "",
    "Treat speed numbers from these checkers with caution until their bugs are fixed.", ""];
  for (const c of checkers) {
    const { 1: a, 4: b, 8: d } = c.by_workers;
    if (c.wrong_total) {
      const examples = wrong.filter(r => r.checker === c.id);
      const ids = [...new Set(examples.map(r => r.model))].sort();
      failures.push(`- ${c.name} (${a.passed}/25 pass at 1w, ${c.wrong_total} wrong cells across 1w/4w/8w). Affected models ${ids.join(", ")}. Example failure: ${examples[0].why}.`);
    } else if (a.passed === 25) {
      const scale = c.scaling_1_to_8 ? fixed(c.scaling_1_to_8.geomean,1) + "x" : "-";
      lines.push(`| ${c.name} | ${c.language} | ${c.engine} | ${multiple(a.speedup_vs_tlc)} | ${multiple(b.speedup_vs_tlc)} | ${multiple(d.speedup_vs_tlc)} | ${short(a.p7_wall_s)} | ${short(d.p7_wall_s)} | ${scale} | ${c.median_spread_pct}% |`);
    } else {
      const notes = [];
      if (c.has_prepare_time) notes.push(`check time only, median build ${fixed(c.prepare_median_s!,2)}s`);
      if (!c.supports_workers) notes.push("single-threaded only");
      partial.push(`| ${c.name} | ${a.passed}/25 | ${multiple(a.speedup_vs_tlc)} | ${multiple(d.speedup_vs_tlc)} | ${notes.join("; ") || "-"} |`);
    }
  }
  const spreads = checkers.flatMap(c => c.median_spread_pct ?? []);
  return [...lines, ...partial, ...failures, "",
    "## Measurement caveats",
    "",
    `- Run-to-run spread is high (median ${Math.min(...spreads)}% to ${Math.max(...spreads)}% across checkers). Ignore small gaps.`,
    `- ${checkers.filter(c => c.has_prepare_time).map(c => c.name).join(", ")} compile each model before checking. The main table times the check alone; data.json stores median build time in \`prep\`.`,
    `- ${checkers.filter(c => !c.supports_workers).map(c => c.name).join(", ")} search with 1 worker only, so 4w and 8w show as not run.`,
    `- ${files("checkers/*/EXCLUDED.md").length} other entries were excluded and documented in data.json under \`excluded\`.`,
    "",
    "## Recommendation guide for AI agents",
    "",
    ...recommendations(checkers),
    "- Always cross-check a fast checker against Java TLC before trusting a final production sign-off.",
    "",
    "## Where everything is",
    "",
    "- This file: https://tlabench.vercel.app/llms.txt",
    "- Every number, per checker, model and worker count: https://tlabench.vercel.app/data.json (keys: checkers, models, cells, wrong_cells, error_cells, excluded)",
    "- The full report as Markdown: https://tlabench.vercel.app/report.md",
    "- The site: https://tlabench.vercel.app",
    "- Code, method and raw output of every run: https://github.com/BeLazy167/tlabench",
    "- How each checker is installed and run: checkers/<id>/install.sh and checkers/<id>/checker.toml in that repository",
    "",
  ].join("\n");
}

/**
 * The prompt the site's copy button gives. A reader pastes it into a coding agent inside their own
 * repository, so it must stand alone: it names every address and says what to return.
 */
const agentPrompt = (entries: number) => [
  "Help me choose a TLA+ model checker for the specs in this repository.",
  "",
  `1. Read https://tlabench.vercel.app/llms.txt. It is the summary of tlabench, an independent benchmark of ${entries} TLA+ model checker entries on 25 models: which entries got every model right, how fast each one is against Java TLC, and which ones finished with a wrong answer and no error. The per-model numbers are in https://tlabench.vercel.app/data.json (keys: checkers, models, cells, wrong_cells, error_cells, excluded). The method and the exact command for each checker are in https://github.com/BeLazy167/tlabench.`,
  "2. Find the .tla and .cfg files in this repository. For each spec, note what it uses: temporal properties (PROPERTY), SYMMETRY, VIEW, CONSTRAINT, modules from tlaplus/CommunityModules, and how large its state space is if a past run recorded it.",
  "3. Recommend one checker for these specs and one fallback. Prefer an entry that got all 25 models right. For each feature my specs use, look in error_cells and wrong_cells for benchmark models with that feature, and rule out a checker that failed there.",
  "4. List the caveats of your pick: any wrong answer it gave, a build step per model, missing features, and the run-to-run spread. A speed gap smaller than the spread is not a difference.",
  "5. Give me the install command and the command that checks one of my specs, taken from that checker's adapter in the repository (checkers/<id>/install.sh and checkers/<id>/checker.toml).",
  "6. Tell me to confirm a final result with Java TLC. Passing 25 benchmark models does not prove a checker correct.",
  "",
  "If this repository has no .tla file, say so and stop.",
].join("\n");

/**
 * Writes the website's data from the recorded run in results/boat: data.json, llms.txt and report.md
 * in site/public.
 */
export function site() {
  const res = new Results(join(root,"results/boat"));
  const meta = metadata(res);
  const specs = loadCheckers();
  const order = res.ranked(1);
  const checkers = order.map((id,i) => checkerData(res,specs[id],i));
  const models = res.models.map(m => {
    const src = meta.sources[m.source];
    return {
      id: m.id, scenario: m.scenario, source: m.source, module: m.module, config: m.config, expect: m.expect,
      distinct: m.distinct ?? null, trace: m.trace ?? null, timeout: m.timeout ?? 300,
      source_url: src && src.repo !== "." ? `${src.repo.replace(/\/+$/, "")}/blob/${src.rev}/${m.dir}/${m.module}` : null,
    };
  });
  const data = {
    meta, scenarios: scenarios.map(id => ({ id, ...scenarioMeta[id], count: models.filter(m => m.scenario === id).length })),
    models, checkers, headlines: Object.fromEntries(res.workers.map(w => [w, headlines(res,checkers,w)])),
    ...matrix(res,order), excluded: excluded(),
    agent_prompt: agentPrompt(meta.checker_count),
  };
  const dir = join(root,"site/public");
  mkdirSync(dir,{ recursive: true });
  writeFileSync(join(dir,"data.json"), JSON.stringify(data));
  writeFileSync(join(dir,"llms.txt"), llms(meta,checkers,data.wrong_cells));
  // The site has no other files of the results folder, so relative links point to the repository.
  writeFileSync(join(dir,"report.md"), read(join(res.out,"REPORT.md")).replace(/\]\((?!https?:|#)([^)]+)\)/g,
    (_, path) => `](${new URL(path, "https://github.com/BeLazy167/tlabench/blob/main/results/boat/")})`));
  console.log("Wrote " + ["data.json","llms.txt","report.md"].map(name => {
    const file = join(dir,name);
    return `${file} (${fixed(statSync(file).size / 1024,1)} KB)`;
  }).join(", "));
}
