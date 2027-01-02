import { join } from "node:path";
import { buildFailed, loadModels, read, skippedProperty, type Checker, type Model, type Run, type Sources } from "./classify";
import { fixed } from "./numbers";

export const reference = "tlc";
export const scenarios = ["startup", "safety", "liveness", "symmetry", "violation", "large"] as const;
export const seconds = (s: number | null) => s === null ? "-" : fixed(s, s < 100 ? 2 : 0);
export const multiple = (n: number | null) => n === null ? "-" : fixed(n, n < 100 ? 1 : 0) + "x";
export const workerLabel = (w: number) => `${w} worker${w > 1 ? "s" : ""}`;
export const geomean = (values: number[]) => values.length
  ? Math.exp(values.reduce((sum, n) => sum + Math.log(n), 0) / values.length) : null;

export function median(values: number[]) {
  const sorted = values.toSorted((a, b) => a - b);
  const mid = Math.floor(values.length / 2);
  return values.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

type Machine = {
  cpu: string; physical_cores: string; logical_cpus: number; memory_gb: number;
  os: string; kernel: string; in_container: boolean;
};
interface Environment {
  machine: Machine;
  checkers: Record<string, Pick<Checker, "name" | "repo" | "language" | "engine" | "pinned"> & { version: string }>;
  started: string;
  hyperfine: string;
  rounds: number;
  sources: Sources;
  /**
   * Checkers timed after this run. Each folder is a full results folder that also timed the reference.
   * The newest folder that names a checker replaces all earlier rows of that checker.
   */
  later?: { dir: string; checkers: string[] }[];
  /** The entries without a new version that the acceptance rule compares with the published run. */
  unchanged?: string[];
  /** Models whose part counts although it did not pass the acceptance rule. */
  /** Parts that did not pass the acceptance rule and were run again. */
  rejected?: { model: string }[];
  exceptions?: { model: string; cpu_steal_pct: number; unchanged_ratio: number; approved: string }[];
  shards?: {
    machine?: Machine; calibration_s?: number; cpu_steal_pct?: number;
    shard: string; models: string[]; rows?: number; started?: string;
  }[];
}

function stats(values: number[]) {
  return { median: median(values), min: Math.min(...values), max: Math.max(...values), n: values.length };
}

/** Keep the first example of the worst outcome and time only cells with all runs correct. */
function summarize(rows: Run[]) {
  const { checker, model, workers } = rows[0];
  const bad = rows.find(r => r.outcome === "wrong") ?? rows.find(r => r.outcome === "timeout")
    ?? rows.find(r => r.outcome === "error");
  const builds = rows.flatMap(r => r.prepare_s ?? []);
  const stat = (field: "wall_s" | "cpu_s" | "rss_mb") => bad ? null : stats(rows.map(r => r[field]!));
  const summary = { checker, model, workers, outcome: bad?.outcome ?? "pass", runs: rows.length,
    wall_s: stat("wall_s"), cpu_s: stat("cpu_s"), rss_mb: stat("rss_mb") };
  return { summary, rows, bad, prep: builds.length ? median(builds) : null };
}

export type Cell = ReturnType<typeof summarize>;
const key = (c: string, m: string, w: number) => `${c}/${m}/${w}`;

export class Results {
  readonly env: Environment;
  readonly models: Model[];
  readonly checkers: string[];
  readonly workers: number[];
  readonly runs: Run[];
  readonly cells: Cell[];
  /** The newest later run that timed a checker, for checkers whose rows in this run it adds or replaces. */
  readonly later = new Map<string, Results>();
  private readonly index = new Map<string, Cell>();
  private readonly own: Run[];

  constructor(readonly out: string) {
    this.env = JSON.parse(read(join(out, "env.json")));
    this.own = read(join(out, "runs.jsonl")).trimEnd().split("\n").map(line => JSON.parse(line));
    const later = (this.env.later ?? []).map(({ dir, checkers }) => ({ checkers, res: new Results(join(out, dir)) }))
      .sort((a,b) => Date.parse(a.res.env.started) - Date.parse(b.res.env.started));
    for (const { checkers, res } of later) for (const c of checkers) {
      if (c === reference) throw Error(`${res.out} replaces ${reference}, which needs a full rerun`);
      if (!res.env.checkers[c]) throw Error(`${res.out} did not time ${c}`);
      this.later.set(c, res);
      this.env.checkers[c] = res.env.checkers[c];
    }
    this.runs = this.own.filter(r => !this.later.has(r.checker));
    for (const [c, res] of this.later) this.runs.push(...res.runs.filter(r => r.checker === c));
    const rows = Map.groupBy(this.runs, r => key(r.checker, r.model, r.workers));
    for (const [id, runs] of rows) this.index.set(id, summarize(runs));
    this.cells = [...this.index.values()];
    const ids = new Set(this.runs.map(r => r.checker));
    const models = new Set(this.runs.map(r => r.model));
    this.checkers = Object.keys(this.env.checkers).filter(c => ids.has(c));
    this.models = loadModels().model.filter(m => models.has(m.id));
    this.workers = [...new Set(this.runs.map(r => r.workers))].sort((a,b) => a-b);
  }

  /** The folder with the rows and logs of a checker. */
  folder(c: string) { return (this.later.get(c) ?? this).out; }
  /** How many checkers this run timed itself, replaced ones included. */
  get ownCheckers() { return new Set(this.own.map(r => r.checker)).size; }
  get one() { return this.workers.includes(1) ? 1 : this.workers[0]; }
  get many() { return this.workers.at(-1)!; }
  get loads() { return this.own.map(r => r.load_before); }
  get busy() { return this.own.flatMap(r => r.busy_before ?? []); }
  get calibrations() { return (this.env.shards ?? []).flatMap(s => s.calibration_s ?? []); }
  get steals() { return (this.env.shards ?? []).flatMap(s => s.cpu_steal_pct ?? []); }
  name(c: string) { return this.env.checkers[c].name || c; }
  cell(c: string, m: string, w: number) { return this.index.get(key(c,m,w)); }
  outcome(c: string, m: string, w: number) { return this.cell(c,m,w)?.summary.outcome ?? "absent"; }
  wall(c: string, m: string, w: number) { return this.cell(c,m,w)?.summary.wall_s?.median ?? null; }
  /** The reference's time on the machines that timed this checker. */
  referenceWall(c: string, m: string, w: number) { return (this.later.get(c) ?? this).wall(reference,m,w); }
  /**
   * A median in seconds of the main run, for ranking checkers. A checker timed later ran on other machines,
   * so its time counts as the reference's main-run time over its speed against the reference beside it.
   */
  comparableWall(c: string, m: string, w: number) {
    const own = this.wall(c,m,w), here = this.wall(reference,m,w), beside = this.referenceWall(c,m,w);
    return own !== null && here && beside ? own * here / beside : own;
  }
  /** The log of a run inside a results folder. A failed build has only the log of the build step. */
  logFile(r: Run) {
    const log = `logs/${r.checker}/${r.model}.w${r.workers}.r${r.round}.log`;
    const build = r.why === buildFailed || r.why === skippedProperty && r.prepare_s !== undefined && r.wall_s === undefined;
    return build ? `${log}.prepare` : log;
  }
  passed(c: string, w: number) { return this.models.filter(m => this.outcome(c,m.id,w) === "pass").length; }
  wrong(c: string) { return this.cells.filter(({summary: s}) => s.checker === c && s.outcome === "wrong").length; }

  speedup(c: string, w: number, models = this.models, includeBuild = false) {
    const ratios: number[] = [];
    for (const { id } of models) {
      const ref = this.referenceWall(c,id,w);
      const own = this.wall(c,id,w);
      const build = includeBuild ? this.cell(c,id,w)?.prep ?? 0 : 0;
      if (ref && own) ratios.push(ref / (own + build));
    }
    return { ratio: geomean(ratios), n: ratios.length };
  }

  /** How much slower the reference ran in a later run than in this one, at one worker count. */
  laterSlowdown(res: Results, w: number) {
    return geomean(this.models.flatMap(({ id }) => {
      const here = this.wall(reference,id,w), there = res.wall(reference,id,w);
      return here && there ? [there / here] : [];
    }))!;
  }

  /** The first and last day on which a machine of this run started, as "on DAY" or "from DAY to DAY". */
  get days() {
    const all = (this.env.shards ?? []).flatMap(s => s.started?.slice(0,10) ?? []).concat(this.env.started.slice(0,10)).sort();
    return all[0] === all.at(-1) ? `on ${all[0]}` : `from ${all[0]} to ${all.at(-1)}`;
  }

  /** Models with their own number of rounds or time limit, and the parts that were run again. */
  settingNotes() {
    const own = this.models.flatMap(m => {
      const parts = [m.rounds && m.rounds < this.env.rounds ? `${m.rounds} rounds` : "", m.timeout ? `a limit of ${m.timeout} s` : ""].filter(Boolean);
      return parts.length ? [`${m.id} has ${parts.join(" and ")}`] : [];
    });
    const again = Map.groupBy(this.env.rejected ?? [], r => r.model);
    return [
      ...own.length ? [`Settings of single models in \`models.toml\`: ${own.join(", ")}.`] : [],
      ...again.size ? [`${this.env.rejected!.length} attempts did not pass the acceptance rule of this run and do not count: ${[...again].map(([m,l]) => `${m} ${l.length}`).join(", ")}.`] : [],
    ];
  }

  /** The acceptance rule of a later run, the models where it had fewer entries to compare, and its exceptions. */
  ruleNotes() {
    const { unchanged = [], exceptions = [], rounds } = this.env;
    if (!unchanged.length) return [];
    const and = (l: string[]) => l.length > 1 ? `${l.slice(0,-1).join(", ")} and ${l.at(-1)}` : l[0];
    const names = (ids: string[]) => and(ids.map(c => this.name(c)));
    const fewer = this.models.flatMap(m => {
      const without = unchanged.filter(c => this.wall(c,m.id,1) === null);
      return without.length ? [`On ${m.id} the comparison uses only ${names(unchanged.filter(c => !without.includes(c)))}, because ${names(without)} did not get it right.`] : [];
    });
    const list = exceptions.map(({ model, cpu_steal_pct, unchanged_ratio }) => {
      const passed = [...Map.groupBy(this.own.filter(r => r.model === model), r => key(r.checker, model, r.workers)).values()]
        .filter(rows => rows.every(r => r.outcome === "pass")).map(rows => rows.length);
      const fewest = Math.min(...passed);
      const short = fewest < rounds ? `; it was stopped early, so some cells have ${fewest} runs instead of ${rounds}` : "";
      return `${model} (${fixed(unchanged_ratio,2)} times, with CPU steal of ${fixed(cpu_steal_pct,2)}%${short})`;
    });
    return [[`The rule fixed before this run accepts a model when other users of the VM's host took less than 2% of the CPU time (CPU steal) and ${names(unchanged)}, `
      + "which had no new version, took on average (geometric mean) 0.8 to 1.25 times their published time at 1 worker.", ...fewer,
      ...list.length ? [`The owner of this benchmark accepted ${and(list)} as ${list.length > 1 ? "exceptions" : "an exception"} after the times were seen.`] : []].join(" ")];
  }

  /** The lowest and highest ratio of the reference's time in a later run to its time in this one, over all models and worker counts. */
  laterRange(res: Results) {
    const ratios = this.models.flatMap(({ id }) => this.workers.flatMap(w => {
      const here = this.wall(reference,id,w), there = res.wall(reference,id,w);
      return here && there ? [there / here] : [];
    }));
    return [Math.min(...ratios), Math.max(...ratios)] as const;
  }

  /** One paragraph for each later run whose rows count: who was timed there, and how its machines compare. */
  laterNotes() {
    const runs = [...Map.groupBy(this.later.keys(), c => this.later.get(c)!)];
    return runs.map(([run, checkers]) => {
      const names = checkers.map(c => this.name(c));
      const list = names.length > 1 ? `${names.slice(0,-1).join(", ")} and ${names.at(-1)} were` : `${names[0]} was`;
      const [lowest, highest] = this.laterRange(run);
      const against = this.workers.map(w => {
        const pct = Math.round(100 * (this.laterSlowdown(run,w) - 1));
        return `${pct ? `${Math.abs(pct)}% ${pct > 0 ? "more" : "less"}` : "the same"} time at ${workerLabel(w)}`;
      });
      return `${list} timed later than the others, ${run.days}, on ${run.env.shards!.length} other VMs with AMD EPYC Zen 5 CPUs. `
        + `${this.name(reference)} ran beside ${names.length > 1 ? "them" : "it"}, and the speeds against ${this.name(reference)} use those runs. `
        + `Compared with the main run, ${this.name(reference)} took ${against.join(", ")} there, on average over the models. On single models it took ${fixed(lowest,2)} to ${fixed(highest,2)} times as long, so do not compare seconds from the two runs directly. `
        + [...run.ruleNotes(), ...run.settingNotes()].join(" ");
    });
  }

  ranked(w: number) {
    return this.checkers.map(c => ({ c, passed: this.passed(c,w), speed: this.speedup(c,w).ratio ?? 0 }))
      .sort((a,b) => b.passed - a.passed || b.speed - a.speed).map(r => r.c);
  }

  scaling(c: string) {
    return this.models.flatMap(m => {
      const a = this.wall(c,m.id,this.one), b = this.wall(c,m.id,this.many);
      return (m.distinct ?? 0) >= 250_000 && a && b ? [a/b] : [];
    });
  }

  spreads(c: string) {
    return this.cells.flatMap(({ summary: { checker, wall_s: t } }) =>
      checker === c && t && t.n >= 3 ? [(t.max - t.min) / t.median] : []);
  }
}
