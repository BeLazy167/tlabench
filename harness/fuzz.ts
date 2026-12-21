import { $ } from "bun";
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { root } from "./classify";

const tools = resolve(process.env.TLABENCH_TOOLS ?? join(root, ".tools"));

/** How FuzzTLA starts each checker: $T is its install folder, $TMP an empty folder, $1 the config, $2 the module. */
const COMMANDS: Record<string, string> = {
  "bbcvc-tla-rs": `"$T/bin/tla-rs" -workers 1 -deadlock -metadir "$TMP/s" -config "$1" "$2"`,
  diodor: `"$T/bin/diodor" check -workers 1 -deadlock -metadir "$TMP/s" -config "$1" "$2"`,
  dive: `"$T/dive-v0.2.1-x86_64-unknown-linux-gnu/dive" check "$2" --config "$1" --workers 1 -deadlock`,
  everystate: `"$T/node_modules/everystate/native/linux-x64/everystate" -workers 1 -deadlock -config "$1" "$2"`,
  fasttlc: `"$T/bin/fasttlc" -workers 1 -deadlock -config "$1" "$2"`,
  manyan: `"$T/bin/manyan" -workers 1 -deadlock -config "$1" "$2"`,
  statehound: `STATEHOUND_CACHE=off STATEHOUND_EVERYSTATE="$T/bin/everystate" "$T/bin/statehound" -workers 1 -deadlock -metadir "$TMP/s" -config "$1" "$2"`,
  "taehoon-tla-rs": `"$T/bin/tlc-rs" tlc -workers 1 -deadlock -metadir "$TMP/s" -config "$1" "$2"`,
  "tla-ts": `node "$T/node_modules/tla-ts/dist/cli.js" -workers 1 -deadlock -config "$1" "$2"`,
  "tlc-rs": `"$T/bin/tlc-rs" -workers 1 -deadlock -config "$1" "$2"`,
  tlx: `TLX_CACHE="$TMP/c" "$T/bin/tlx" check -tlc -workers 1 -deadlock -metadir "$TMP/s" -config "$1" "$2"`,
};

export interface FuzzOptions {
  /** A built checkout of FuzzTLA. */
  fuzztla: string;
  out: string;
  checkers?: string[];
  entries: number;
  jobs: number;
  seed: number;
}

interface Row { checker: string; version: string; agree: number; differ: number; crash: number }

/** Reads one count from the summary FuzzTLA prints, such as "Agree 1947" in the AGGREGATOR part. */
function count(log: string, section: string, name: string) {
  const part = log.slice(log.lastIndexOf(`\n${section}\n`));
  const found = new RegExp(`^\\s+${name} (\\d+)`, "m").exec(part);
  if (!found) throw Error(`FuzzTLA printed no ${section} ${name}`);
  return Number(found[1]);
}

/** Runs one FuzzTLA campaign: the same generated specs go to Java TLC and to the checker. */
async function campaign(id: string, o: FuzzOptions): Promise<Row> {
  const home = join(tools, id);
  if (!existsSync(home)) throw Error(`${id} is not installed: run bun tlabench.ts install ${id}`);
  const wrapper = join(o.out, "bin", id);
  const preset = join(o.out, `${id}.toml`);
  const corpus = join(o.out, "corpora", id);
  const exe = join(o.fuzztla, "bin/fuzztla");
  if (existsSync(corpus)) throw Error(`${corpus} exists: use a new --out folder`);
  writeFileSync(wrapper, `#!/usr/bin/env bash\nTMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT\nT="${home}"\n${COMMANDS[id]}\n`);
  chmodSync(wrapper, 0o755);
  writeFileSync(preset, `[generic]\nname = "${id}"\ncompatibility = "tlc"\nexecutable = "bin/${id}"\narguments = ["{config}", "{module}"]\napalache = false\n`);
  await $`${exe} init --how=pbt --corpus ${corpus} --generic ${preset}`.quiet();

  const config = join(corpus, "config.toml");
  const settings: Record<string, number> = {
    workers: 1, generator: o.seed, tlc_seed: o.seed, tlc_fp: 35, max_entries: o.entries, generation_size: o.entries,
  };
  let text = readFileSync(config, "utf8");
  for (const [key, value] of Object.entries(settings)) text = text.replace(new RegExp(`^${key} = -?\\d+$`, "gm"), `${key} = ${value}`);
  writeFileSync(config, text);

  const run = await $`${exe} run --corpus ${corpus} --max-cpus 2`.quiet().nothrow();
  const log = run.stdout.toString() + run.stderr.toString();
  writeFileSync(join(o.out, `${id}.log`), log);
  if (run.exitCode !== 0) throw Error(`${id}: FuzzTLA exited with ${run.exitCode}, see ${o.out}/${id}.log`);
  return {
    checker: id,
    version: readFileSync(join(home, "VERSION"), "utf8").split("\n")[0],
    agree: count(log, "AGGREGATOR", "Agree"),
    differ: count(log, "AGGREGATOR", "Differ"),
    crash: count(log, "GENERIC", "Crash"),
  };
}

/** Compares checkers with Java TLC on specs that FuzzTLA generates, and writes results.json. */
export async function fuzz(o: FuzzOptions) {
  const queue = o.checkers ?? Object.keys(COMMANDS);
  const unknown = queue.filter(id => !(id in COMMANDS));
  if (unknown.length) throw Error(`no FuzzTLA command for ${unknown.join(", ")}`);
  mkdirSync(join(o.out, "bin"), { recursive: true });
  mkdirSync(join(o.out, "corpora"), { recursive: true });
  const rows: Row[] = [];
  const pending = [...queue];
  await Promise.all(Array.from({ length: o.jobs }, async () => {
    for (let id = pending.shift(); id; id = pending.shift()) {
      const row = await campaign(id, o);
      rows.push(row);
      console.log(`${id}: agree ${row.agree}, differ ${row.differ}, crash ${row.crash}`);
    }
  }));
  rows.sort((a, b) => queue.indexOf(a.checker) - queue.indexOf(b.checker));
  const commit = (await $`git -C ${o.fuzztla} rev-parse HEAD`.text()).trim();
  writeFileSync(join(o.out, "results.json"), JSON.stringify({ fuzztla: commit, entries: o.entries, seed: o.seed, rows }, null, 2) + "\n");
}
