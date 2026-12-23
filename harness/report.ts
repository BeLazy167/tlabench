import { charts } from "./charts";
import { writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { files, read } from "./classify";
import { fixed, grouped } from "./numbers";
import { geomean, median, multiple, reference, Results, scenarios, seconds, workerLabel } from "./results";

const mark = { pass: "", wrong: "WRONG", error: "error", timeout: "timeout", absent: "not run" };

function table(header: string[], rows: string[][], right = 1) {
  const line = (row: string[]) => "| " + row.join(" | ") + " |";
  return [line(header), "|" + header.map((_,i) => i < right ? "---" : "---:").join("|") + "|",
    ...rows.map(line)].join("\n");
}

function shardNotes(res: Results) {
  const { shards = [] } = res.env;
  const configs = new Set(shards.map(({ machine: m }) =>
    `${m?.cpu ?? "?"} (${m?.physical_cores ?? "?"}c/${m?.logical_cpus ?? "?"}t, ${m?.memory_gb ?? "?"} GB, kernel ${m?.kernel ?? "?"})`));
  const parts = [
    `Models were sharded across ${shards.length} Boat \`large\` VMs; all ${res.checkers.length - res.later.size} checkers for each model ran interleaved on the same VM.`,
    configs.size === 1 ? "All shards reported the same CPU model, core count, RAM, and kernel."
      : `Shards reported ${configs.size} distinct hardware configs: ${[...configs].sort().join("; ")}.`,
  ];
  const { calibrations, steals } = res;
  if (calibrations.length) parts.push(`Calibration loop time ranged from ${fixed(Math.min(...calibrations),3)}s to ${fixed(Math.max(...calibrations),3)}s.`);
  if (steals.length) parts.push(`CPU steal (\`%st\`) ranged from ${fixed(Math.min(...steals),2)}% to ${fixed(Math.max(...steals),2)}%.`);
  return parts.join(" ") + "\n";
}

function laterNotes(res: Results) {
  return [...res.later].map(([c, run]) => {
    const slower = res.workers.map(w => `${fixed(100 * (res.laterSlowdown(run,w) - 1),0)}% at ${workerLabel(w)}`);
    return `**${res.name(c)} was timed later**, on ${run.env.started.slice(0,10)}, on ${run.env.shards!.length} other VMs with the same CPU model. ${res.name(reference)} ran beside it, and every speed against ${res.name(reference)} for ${res.name(c)} uses those runs. ${res.name(reference)} was slower there than in the main run: ${slower.join(", ")}. The times in seconds for ${res.name(c)} are therefore a little high beside the other checkers. The runs are in [${basename(run.out)}](../${basename(run.out)}/REPORT.md).\n`;
  });
}

function introduction(res: Results) {
  const { env, loads, busy } = res;
  const m = env.machine;
  const lines = [
    "# TLA+ model checker benchmark\n",
    `${res.checkers.length} checkers, ${res.models.length} models, worker counts ${res.workers.join(", ")}, up to ${env.rounds} runs per cell. Started ${env.started}.\n`,
    `Machine: ${m.cpu}, ${m.physical_cores} cores (${m.logical_cpus} threads), ${m.memory_gb} GB, ${m.os}, kernel ${m.kernel}${m.in_container ? ", in a container" : ""}.\n`,
  ];
  if (env.shards?.length) lines.push(shardNotes(res), ...laterNotes(res));
  const usage = (values: number[]) => `median ${fixed(median(values),1)}, highest ${fixed(Math.max(...values),1)}, on ${m.logical_cpus} threads.`;
  lines.push("Load average before each run: " + usage(loads));
  const hasBusy = busy.length === loads.length;
  if (hasBusy) lines.push("Busy CPUs before each run (sampled from `/proc/stat`): " + usage(busy));
  if (median(hasBusy ? busy : loads) > 0.25 * m.logical_cpus) {
    lines.push("\n**The machine was busy with other work during this run. Treat the times as provisional; the verdicts and state counts do not depend on load.**");
  }
  lines.push(`\nEvery time is the whole process: start-up, parsing and checking, wall clock, measured by ${env.hyperfine}, one run per call with the checkers taking turns. A time is the median of the runs of a cell, and a cell is timed only if every run of it gave the right answer.\n`);
  return lines;
}

/**
 * Builds REPORT.md: the summary, speed by scenario, the correctness table, times, memory, scaling,
 * build times, every incorrect cell, the run-to-run spread, versions and exclusions.
 *
 * @param res The loaded results of one run folder.
 * @return The Markdown text.
 */
function reportText(res: Results) {
  const { env, one, many, models, workers } = res;
  const order = res.ranked(one);
  const names = order.map(c => res.name(c));
  const lines = introduction(res);
  lines.push("## Summary\n",
    `Checkers are ordered by models answered correctly with ${one} worker, then by speed. "Speed against TLC" is the geometric mean of TLC's time over the checker's time, on the models both answer correctly; the number of those models is in brackets. A higher number is faster.\n`,
    table(["Checker", "Language", "Engine", `Correct, ${one} worker`, "Wrong answers",
      ...workers.map(w => `Speed against TLC, ${workerLabel(w)}`)], order.map(c => {
      const info = env.checkers[c];
      return [`[${res.name(c)}](${info.repo})`, info.language || "", info.engine || "",
        `${res.passed(c,one)}/${models.length}`, String(res.wrong(c)), ...workers.map(w => {
          if (c === reference) return "1.0x (reference)";
          const { ratio, n } = res.speedup(c,w);
          return ratio ? `${multiple(ratio)} (${n})` : "-";
        })];
    }), 3),
    '\n"Wrong answers" counts cells, over all worker counts, where the checker finished and reported a different state count, missed a violation, or reported one on a correct model.\n');

  lines.push("## Speed against TLC by scenario\n",
    `Same measure as above, ${one} worker, split by what the model exercises.\n`,
    table(["Checker", ...scenarios], order.filter(c => c !== reference).map(c =>
      [res.name(c), ...scenarios.map(sc => {
        const subset = models.filter(m => m.scenario === sc);
        const { ratio, n } = res.speedup(c,one,subset);
        return subset.length ? `${multiple(ratio)} (${n}/${subset.length})` : "";
      })])));

  lines.push("\n## Correctness\n", `Blank means the right answer. ${one} worker unless a cell says otherwise.\n`,
    table(["Model", "Scenario", "Expected", ...names], models.map(m => {
      const expect = m.expect === "ok" ? `${grouped(m.distinct!)} states` : `${m.expect} violation`;
      return [m.id, m.scenario, expect, ...order.map(c => {
        const first = mark[res.outcome(c,m.id,one)];
        const extra = workers.flatMap(w => {
          const o = res.outcome(c,m.id,w);
          return o !== "absent" && mark[o] && mark[o] !== first ? [`${mark[o]} at ${w}w`] : [];
        });
        return [first,...extra].filter(Boolean).join(", ");
      })];
    }), 99));

  for (const w of workers) {
    lines.push(`\n## Wall time in seconds, ${workerLabel(w)}\n`, "Median. The fastest correct checker of each row is in bold.\n",
      table(["Model", "Distinct states", ...names], models.map(m => {
        const times = order.map(c => res.wall(c,m.id,w));
        const best = Math.min(...times.flatMap(t => t ?? []));
        return [m.id, m.expect === "ok" ? grouped(m.distinct!) : m.expect, ...times.map((t,i) =>
          t === null ? mark[res.outcome(order[i],m.id,w)] || "-" : t === best ? `**${seconds(t)}**` : seconds(t))];
      })));
  }
  lines.push(`\n## Peak memory in MB, ${one} worker\n`,
    table(["Model", ...names], models.map(m => [m.id, ...order.map(c => {
      const value = res.cell(c,m.id,one)?.summary.rss_mb;
      return value ? grouped(value.median) : "-";
    })])));
  if (many !== one) {
    lines.push(`\n## Scaling from ${one} to ${many} workers\n`,
      `Time with ${one} worker over time with ${many} workers, on models of at least 250,000 distinct states that the checker answers correctly with both. ${many}.0x would be perfect scaling.\n`,
      table(["Checker", "Geometric mean", "Lowest", "Highest", "Models"], order.flatMap(c => {
        const ratios = res.scaling(c);
        return ratios.length ? [[res.name(c), multiple(geomean(ratios)), multiple(Math.min(...ratios)),
          multiple(Math.max(...ratios)), String(ratios.length)]] : [];
      })));
  }
  const compiled = new Set(res.runs.filter(r => r.prepare_s !== undefined).map(r => r.checker));
  if (compiled.size) {
    const builds: string[][] = [];
    for (const c of compiled) for (const { id } of models) {
      const b = res.cell(c,id,one)?.prep, check = res.wall(c,id,one);
      if (b != null) builds.push([res.name(c), id, seconds(b), seconds(check), check ? seconds(b+check) : "-"]);
    }
    lines.push("\n## Build time of checkers that compile each model\n",
      "These checkers build a program for the model before they check it. The tables above time the check alone. This table adds the build, in seconds, median per model.\n",
      table(["Checker", "Model", "Build", "Check", "Build and check"], builds, 2));
  }

  const failures: string[][] = [];
  for (const c of order) for (const { id } of models) for (const w of workers) {
    const bad = res.cell(c,id,w)?.bad;
    if (bad) failures.push([res.name(c), id, String(w), bad.outcome, bad.why, `[log](logs/${c}/${id}.w${w}.r${bad.round}.log)`]);
  }
  lines.push("\n## Every cell that was not correct\n",
    failures.length ? table(["Checker", "Model", "Workers", "Outcome", "Reason", "Output"], failures, 99) : "None.");
  const spread = order.flatMap(c => {
    const values = res.spreads(c);
    return values.length ? [[res.name(c), fixed(100*median(values),0) + "%", String(values.length)]] : [];
  });
  lines.push("\n## Run-to-run spread\n",
    "For each checker, the median over its timed cells of (slowest run minus fastest run) over the median run. A difference between two checkers that is smaller than their spread is not a difference.\n",
    spread.length ? table(["Checker", "Median spread", "Cells"], spread) : "Fewer than three runs per cell, so no spread.",
    "\n## Versions\n", table(["Checker", "Pinned", "Installed"], order.map(c => [
      res.name(c), env.checkers[c].pinned || "", env.checkers[c].version.split("\n")[0],
    ]), 99), "");
  for (const [name, src] of Object.entries(env.sources)) {
    if (name !== "local") lines.push(`- Models \`${name}\`: ${src.repo} at \`${src.rev}\``);
  }
  const excluded = files("checkers/*/EXCLUDED.md");
  if (excluded.length) lines.push("\n## Checkers that could not take part\n");
  for (const file of excluded) {
    const id = basename(dirname(file));
    const first = read(file).split("\n").find(line => line.trim() && !line.startsWith("#"));
    lines.push(`- **${id}**: ${first?.trim() ?? ""} ([details](../../checkers/${id}/EXCLUDED.md))`);
  }
  return lines.join("\n") + "\n";
}

export function report(out: string) {
  const res = new Results(out);
  const compare = (a: string, b: string) => a < b ? -1 : a > b ? 1 : 0;
  const cells = res.cells.map(c => c.summary).sort((a,b) =>
    compare(a.checker,b.checker) || compare(a.model,b.model) || a.workers - b.workers);
  writeFileSync(join(out, "REPORT.md"), reportText(res));
  writeFileSync(join(out, "summary.json"), JSON.stringify({ env: res.env, cells }, null, 1));
  console.log(`wrote ${join(out, "REPORT.md")}`);
  charts(res);
}
