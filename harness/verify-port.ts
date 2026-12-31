import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { classify, loadCheckers, loadModels, type Run } from "./classify";

const root = join(import.meta.dir, "..");
const boat = join(root, "results/boat");
const temp = mkdtempSync(join(tmpdir(), "tlabench-"));
const out = join(temp, "results/boat");
const lines: string[] = [];
const read = (file: string) => readFileSync(file, "utf8");
const runs = (dir: string): Run[] => read(join(dir, "runs.jsonl")).trimEnd().split("\n").map(line => JSON.parse(line));
const recorded = runs(boat);
const started = (dir: string): number => Date.parse(JSON.parse(read(join(dir, "env.json"))).started);
/** The run folders that env.json names under `later`, oldest first, each with the checkers it timed. */
const later: { dir: string; checkers: string[] }[] = (JSON.parse(read(join(boat, "env.json"))).later ?? [])
  .map((l: { dir: string; checkers: string[] }) => ({ dir: join(boat, l.dir), checkers: l.checkers }))
  .sort((a: { dir: string }, b: { dir: string }) => started(a.dir) - started(b.dir));
const recordedRows = (dir: string): number => JSON.parse(read(join(dir, "env.json"))).shards
  .reduce((sum: number, s: { rows: number }) => sum + s.rows, 0);

function command(cmd: string[], env = process.env) {
  const result = Bun.spawnSync(cmd, { cwd: root, env });
  if (!result.success) throw Error(`${cmd.join(" ")} exited ${result.exitCode}: ${result.stderr} ${result.stdout}`);
  return result.stdout.toString().trim();
}

function gate(name: string, check: () => string) {
  let line: string;
  try {
    line = `- PASS ${name}. ${check()}`;
  } catch (error) {
    process.exitCode = 1;
    line = `- FAIL ${name}. ${String(error).replace(/\s+/g, " ")}`;
  }
  console.log(line);
  lines.push(line);
}

function compareText(expected: string, actual: string) {
  const a = readFileSync(expected), b = readFileSync(actual);
  if (a.equals(b)) return a.length;
  let i = 0;
  while (a[i] === b[i]) i++;
  throw Error(`${expected} byte ${i}, expected ${JSON.stringify(a.toString("utf8", i, i+60))}, got ${JSON.stringify(b.toString("utf8", i, i+60))}`);
}

/** Compare all JSON values, including array order, and identify the first differing field. */
function compare(a: unknown, b: unknown, path: string): void {
  if (a === b) return;
  if (a && b && typeof a === "object" && typeof b === "object" && Array.isArray(a) === Array.isArray(b)) {
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
      compare(Reflect.get(a, key), Reflect.get(b, key), `${path}.${key}`);
    }
    return;
  }
  throw Error(`${path} expected ${JSON.stringify(a)}, got ${JSON.stringify(b)}`);
}

function classification() {
  const specs = loadCheckers();
  const { model } = loadModels();
  let checked = 0, timeout = 0, missing = 0;
  const rows = [boat, ...later.map(l => l.dir)].flatMap(dir => {
    const all = runs(dir);
    compare(recordedRows(dir), all.length, `${dir} rows`);
    return all.map(row => ({ row, dir }));
  });
  for (const { row, dir } of rows) {
    const { checker, model: id, workers, round, outcome, why, verdict, distinct, generated } = row;
    const path = join(dir, "logs", checker, `${id}.w${workers}.r${round}.log`);
    if (outcome === "timeout") { timeout++; continue; }
    if (!existsSync(path)) { missing++; continue; }
    const actual = classify(read(path), row.exit_code ?? null, specs[checker].parse, model.find(m => m.id === id)!);
    compare({ outcome, why, verdict, distinct, generated }, actual, path);
    checked++;
  }
  return `Checked ${checked} of ${rows.length} rows. Skipped ${timeout} timeouts and ${missing} missing logs.`;
}

const cli = [process.execPath, "tlabench.ts"];
function live() {
  const checkers = ["tlc", "everystate", "tla-ts", "manyan"];
  const models = ["DiningPhilosophers", "Queue", "TokenRing", "DieHard", "Deadlock", "ReplicatedLogLive"];
  const workers = [1, 4];
  const dir = join(temp, "live");
  command([...cli, "run", "--out", dir, "--checkers", checkers.join(), "--models", models.join(),
    "--workers", workers.join(), "--rounds", "1"]);
  const rows = runs(dir);
  compare(checkers.length * models.length * workers.length, rows.length, "live rows");
  for (const checker of checkers) for (const model of models) for (const w of workers) {
    const cell = `${checker}/${model}/w${w}`;
    const match = (r: Run) => r.checker === checker && r.model === model && r.workers === w && r.round === 1;
    const newest = later.findLast(l => l.checkers.includes(checker));
    const expected = (newest ? runs(newest.dir) : recorded).find(match)!;
    const actual = rows.find(match);
    compare(expected.outcome, actual?.outcome, cell);
    compare(Object.keys(expected).sort(), Object.keys(actual!).sort(), `${cell} keys`);
  }
  return `All ${rows.length} outcomes and row keys match.`;
}

function setup() {
  const dir = join(temp, "fresh");
  const env = { ...process.env, TLABENCH_CACHE: join(dir, "cache"), TLABENCH_TOOLS: join(dir, "tools") };
  const install = () => {
    command([...cli, "fetch"], env);
    command([...cli, "install", "everystate"], env);
  };
  const snapshot = () => command(["bash", "-ec",
    'cd "$1" && find . -type f -print0 | sort -z | xargs -0 sha256sum && find . -printf "%m %p %l\\n" | sort', "snapshot", dir]);
  install();
  const sources = Object.entries(loadModels().source).filter(([id]) => id !== "local");
  for (const [id, source] of sources) {
    compare(source.rev, command(["git", "-C", join(env.TLABENCH_CACHE, "sources", id), "rev-parse", "HEAD"]), id);
  }
  const version = read(join(env.TLABENCH_TOOLS, "everystate/VERSION")).split("\n")[0];
  if (!version) throw Error("Empty VERSION");
  const first = snapshot();
  install();
  compare(first.split("\n"), snapshot().split("\n"), "second install");
  return `Fetched ${sources.length} pinned sources and installed ${version}. A second run left both trees unchanged.`;
}

// Stage the CLI and inputs separately so neither command can overwrite the reference outputs.
mkdirSync(out, { recursive: true });
for (const file of ["runs.jsonl", "env.json", "repos.json"]) if (existsSync(join(boat, file))) copyFileSync(join(boat, file), join(out, file));
symlinkSync(join(boat, "logs"), join(out, "logs"));
for (const { dir } of later) symlinkSync(dir, join(temp, "results", basename(dir)));
for (const file of ["models.toml", "checkers", "node_modules"]) symlinkSync(join(root, file), join(temp, file));
gate("Report text", () => {
  for (const file of ["tlabench.ts", "harness"]) cpSync(join(root, file), join(temp, file), { recursive: true });
  command([...cli, "report", out]);
  return `All ${compareText(join(boat, "REPORT.md"), join(out, "REPORT.md"))} bytes match.`;
});
gate("Summary data", () => {
  const expected = JSON.parse(read(join(boat, "summary.json")));
  compare(expected, JSON.parse(read(join(out, "summary.json"))), "summary");
  return `The environment and all ${expected.cells.length} cells match exactly.`;
});
gate("Site data", () => {
  command([process.execPath, join(temp, "tlabench.ts"), "site"]);
  const src = join(root, "site/public"), dest = join(temp, "site/public");
  for (const file of ["llms.txt", "report.md"]) compareText(join(src, file), join(dest, file));
  const data = (dir: string) => {
    const value = JSON.parse(read(join(dir, "data.json")));
    delete value.meta.generated_at;
    return value;
  };
  compare(data(src), data(dest), "data");
  return "Both text files match byte for byte. All data matches except the generation timestamp.";
});
gate("Classification", classification);
gate("Live run", live);
gate("Fetch and install", setup);
writeFileSync(join(boat, "port-verification.md"), lines.join("\n") + "\n");
rmSync(temp, { recursive: true, force: true });
