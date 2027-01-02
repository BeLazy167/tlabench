import { appendFileSync, closeSync, cpSync, existsSync, mkdirSync, openSync, rmSync, writeFileSync } from "node:fs";
import { cpus, loadavg, release, totalmem } from "node:os";
import { join, resolve } from "node:path";
import { buildError, classify, lastInt, loadCheckers, loadModels, read, root, type Checker, type Model, type Run } from "./classify";
import { fixed, round } from "./numbers";

const cache = resolve(process.env.TLABENCH_CACHE || join(root, ".cache"));
const tools = resolve(process.env.TLABENCH_TOOLS || join(root, ".tools"));
const sourceDir = (id: string) => id === "local" ? join(root, "models") : join(cache, "sources", id);
const mkdir = (dir: string) => mkdirSync(dir, { recursive: true });
const remove = (dir: string) => rmSync(dir, { recursive: true, force: true });
const output = (...cmd: string[]) => Bun.spawnSync(cmd).stdout.toString().trim();

export function fetchSources() {
  for (const [id, { repo, rev }] of Object.entries(loadModels().source)) {
    if (id === "local") continue;
    const dest = sourceDir(id);
    const git = (...args: string[]) => {
      const result = Bun.spawnSync(["git", "-C", dest, ...args], { stderr: "inherit" });
      if (!result.success) throw Error(`git ${args.join(" ")} failed in ${dest}`);
    };
    if (!existsSync(join(dest, ".git"))) {
      mkdir(dest);
      git("init", "-q");
      git("remote", "add", "origin", repo);
    }
    if (output("git", "-C", dest, "rev-parse", "HEAD") !== rev) {
      git("fetch", "-q", "--depth", "1", "origin", rev);
      git("checkout", "-q", "FETCH_HEAD");
    }
    console.log(`${id}: ${repo} at ${rev}`);
  }
}

export function install(ids: string[]) {
  const failed = [];
  for (const { id, dir } of Object.values(loadCheckers(ids))) {
    const dest = join(tools, id);
    mkdir(dest);
    const log = join(dest, "install.log");
    console.log(`install ${id} ...`);
    const fd = openSync(log, "w");
    const result = Bun.spawnSync(["bash", join(dir, "install.sh")], {
      env: { ...process.env, TOOLS: dest, CACHE: cache }, stdout: fd, stderr: fd,
    });
    closeSync(fd);
    const version = join(dest, "VERSION");
    if (result.success && existsSync(version)) {
      console.log(`  ok: ${read(version).split("\n")[0]}`);
    } else {
      failed.push(id);
      console.log(`  FAILED (exit ${result.exitCode}), see ${log}`);
    }
  }
  if (failed.length) throw Error(`install failed: ${failed.join(", ")}`);
}

function machine() {
  const shell = (script: string) => output("sh", "-c", script);
  return {
    cpu: shell("lscpu | sed -n 's/^Model name: *//p'"),
    logical_cpus: cpus().length,
    physical_cores: shell("lscpu -p=core,socket | grep -v '^#' | sort -u | wc -l"),
    memory_gb: round(totalmem() / 1e9, 1),
    kernel: release(),
    os: shell('. /etc/os-release 2>/dev/null && echo "$PRETTY_NAME"'),
    in_container: existsSync("/.dockerenv"),
  };
}

function cpuTimes() {
  if (!existsSync("/proc/stat")) return;
  const [label, ...fields] = read("/proc/stat").split("\n")[0].split(/\s+/);
  if (label !== "cpu") return;
  const times = fields.map(Number);
  return { idle: times[3] + (times[4] ?? 0), total: times.reduce((a,b) => a+b) };
}

/** Check the load average at startup. Use a short sample between runs to exclude earlier rounds. */
async function quiet(limit: number, startup = false) {
  while (true) {
    const a = cpuTimes();
    await Bun.sleep(limit ? 500 : 200);
    const b = cpuTimes();
    const load = loadavg()[0];
    const busy = a && b && b.total > a.total
      ? (1 - (b.idle - a.idle) / (b.total - a.total)) * cpus().length : load;
    if (!limit || (busy <= limit && (!startup || load <= limit))) return busy;
    console.log(`waiting for quiet host (busy ${fixed(busy,1)} CPUs, load ${fixed(load,1)}, limit ${limit})`);
    await Bun.sleep(30_000);
  }
}

const quote = (arg: string) => "'" + arg.replaceAll("'", "'\\''") + "'";
const childEnv = { ...process.env, TZ: "UTC" };

/** Run a build or hyperfine in its own process group so the timeout also stops descendants. */
async function execute(cmd: string[], cwd: string, seconds: number, log?: string) {
  const fd = log ? openSync(log, "w") : "ignore";
  const child = Bun.spawn(cmd, { cwd, detached: true, env: childEnv, stdout: fd, stderr: fd });
  if (fd !== "ignore") closeSync(fd);
  let expired = false;
  const timer = setTimeout(() => {
    expired = true;
    if (child.exitCode === null) process.kill(-child.pid, "SIGKILL");
  }, seconds * 1000);
  const code = await child.exited;
  clearTimeout(timer);
  return expired ? null : code;
}

/** Keep the shell and output redirection identical for all checkers. Only the check is timed. */
async function measure(hyperfine: string, args: string[], dir: string, log: string, timeout: number) {
  const script = join(dir, "run.sh");
  const json = join(dir, "hyperfine.json");
  writeFileSync(script, `cd ${quote(join(dir,"spec"))} || exit 97\nexec ${args.map(quote).join(" ")} > ${quote(log)} 2>&1\n`);
  const code = await execute([hyperfine, "-N", "--runs", "1", "--ignore-failure", "--style", "none",
    "--export-json", json, `/bin/sh ${quote(script)}`], dir, timeout);
  if (code === null) return null;
  if (!existsSync(json)) return { exit_code: null };
  const m = JSON.parse(read(json)).results[0].measurements[0];
  return { exit_code: m.exit_code ?? null, wall_s: m.time_wall_clock.value,
    cpu_s: m.time_cpu.value, rss_mb: m.memory_peak_resident.value / 1e6 };
}

interface Options {
  out: string;
  checkers?: string[];
  models?: string[];
  workers: number[];
  rounds: number;
  timeout: number;
  maxLoad: number;
}

/**
 * Runs one checker once on one model: a fresh copy of the model folder, the optional build step,
 * one hyperfine-timed run, and the verdict read from the log.
 *
 * @return The row to append to runs.jsonl.
 */
async function runCell(hyperfine: string, options: Options, spec: Checker, model: Model,
                       workers: number, roundNumber: number, busy: number): Promise<Run> {
  const dir = join(options.out, "work", spec.id, model.id, `w${workers}`);
  const cwd = join(dir, "spec");
  const tmp = join(dir, "tmp");
  const logs = join(options.out, "logs", spec.id);
  const log = join(logs, `${model.id}.w${workers}.r${roundNumber}.log`);
  remove(dir);
  mkdir(tmp);
  mkdir(logs);
  cpSync(join(sourceDir(model.source), model.dir), cwd, { recursive: true, dereference: true });
  const values: Record<string, string> = { tools: join(tools, spec.id), module: model.module, config: model.config,
    name: model.module.replace(/\.tla$/, ""), workers: String(workers), dir: cwd, tmp };
  const fill = (args: string[]) => args.map(arg => arg.replace(/\{(\w+)\}/g, (_, key: string) => {
    if (!Object.hasOwn(values, key)) throw Error(`checkers/${spec.id}/checker.toml uses the unknown placeholder {${key}}`);
    return values[key];
  }));
  const timeout = model.timeout ?? options.timeout;
  const row = { checker: spec.id, model: model.id, workers, round: roundNumber,
    load_before: round(loadavg()[0], 2), busy_before: round(busy, 2), at: new Date().toTimeString().slice(0, 8) };
  let build = {};
  if (spec.prepare) {
    const start = performance.now();
    const code = await execute(fill(spec.prepare), cwd, timeout, log + ".prepare");
    build = { prepare_s: round((performance.now() - start) / 1000, 3) };
    if (code !== 0) return { ...row, ...build, outcome: "error", why: buildError(spec.parse, read(log + ".prepare")),
      verdict: "none", distinct: null, generated: null };
  }
  const timing = await measure(hyperfine, fill(spec.run), dir, log, timeout);
  const text = existsSync(log) ? read(log) : "";
  if (!timing) return { ...row, ...build, outcome: "timeout", why: `no result in ${timeout} s`,
    verdict: "none", distinct: lastInt(spec.parse.distinct, text), generated: null };
  return { ...row, ...build, ...timing, ...classify(text, timing.exit_code, spec.parse, model) };
}

function started() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0,19) + now.toTimeString().slice(12,17);
}

/** Restore strikes and completed rounds before rotating the starting checker each round. */
export async function run(options: Options) {
  const hyperfine = Bun.which("hyperfine");
  if (!hyperfine) throw Error("hyperfine is not on PATH");
  const specs = Object.values(loadCheckers(options.checkers));
  const { source, model: models } = loadModels(options.models);
  const { out, workers, rounds, maxLoad } = options;
  mkdir(join(out, "logs"));
  const file = join(out, "runs.jsonl");
  const done = new Set<string>();
  const strikes = new Map<string, number>();
  function record(r: Run) {
    const key = `${r.checker}/${r.model}/${r.workers}`;
    done.add(`${key}/${r.round}`);
    if (r.outcome === "timeout") strikes.set(key, 2);
    else if (r.outcome !== "pass") strikes.set(key, (strikes.get(key) ?? 0) + 1);
  }
  if (existsSync(file)) for (const line of read(file).trimEnd().split("\n")) if (line) record(JSON.parse(line));
  const version = (c: Checker) => join(tools, c.id, "VERSION");
  const missing = specs.filter(c => !existsSync(version(c))).map(c => c.id);
  if (missing.length) throw Error(`not installed: ${missing.join(", ")} (run: bun tlabench.ts install)`);
  for (const m of models) {
    if (!existsSync(join(sourceDir(m.source), m.dir, m.module))) {
      throw Error(`model ${m.id} is missing (run: bun tlabench.ts fetch)`);
    }
  }
  if (maxLoad) await quiet(maxLoad, true);
  const env = join(out, "env.json");
  if (!existsSync(env)) {
    const checkers = Object.fromEntries(specs.map(c => [c.id, {
      version: read(version(c)).trim(), name: c.name, repo: c.repo, language: c.language, engine: c.engine, pinned: c.pinned,
    }]));
    writeFileSync(env, JSON.stringify({ started: started(), machine: machine(), load_at_start: loadavg(),
      hyperfine: output(hyperfine, "--version"), rounds, workers, sources: source, checkers }, null, 2));
  }
  appendFileSync(file, "");
  for (let rnd = 1; rnd <= rounds; rnd++) {
    const shift = (rnd - 1) % specs.length;
    const order = specs.slice(shift).concat(specs.slice(0,shift));
    for (const m of models) {
      if (rnd > (m.rounds ?? rounds)) continue;
      for (const w of workers) for (const spec of order) {
        if (w !== 1 && spec.workers === false) continue;
        const key = `${spec.id}/${m.id}/${w}`;
        if (done.has(`${key}/${rnd}`) || (strikes.get(key) ?? 0) >= 2) continue;
        const row = await runCell(hyperfine, options, spec, m, w, rnd, await quiet(maxLoad));
        appendFileSync(file, JSON.stringify(row) + "\n");
        record(row);
        remove(join(out, "work", spec.id, m.id, `w${w}`));
        const shown = row.wall_s === undefined ? "        -" : fixed(row.wall_s, 2).padStart(8) + "s";
        console.log(`r${rnd} ${m.id.padEnd(28)} w${String(w).padEnd(2)} ${spec.id.padEnd(14)} ${row.outcome.padEnd(8)}${shown}  ${row.why}`);
      }
    }
  }
  remove(join(out, "work"));
  console.log(`done: ${file}`);
}
