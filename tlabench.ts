import { site } from "./harness/site";
import { fetchRepos } from "./harness/repos";
import { report } from "./harness/report";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { fetchSources, install, run } from "./harness/run";

const usage = `bun tlabench.ts fetch
bun tlabench.ts install [checker ...]
bun tlabench.ts run --out DIR [--checkers a,b] [--models x,y] [--workers 1,4,12]
                    [--rounds 5] [--timeout 300] [--max-load 0]
bun tlabench.ts report DIR
bun tlabench.ts site
bun tlabench.ts repos   (stars and licences from GitHub, before site)`;

function number(value: string, integer = false) {
  const n = Number(value);
  if (!value.trim() || !Number.isFinite(n) || (integer && !Number.isInteger(n))) throw Error(`invalid number: ${value}`);
  return n;
}

async function main([cmd, ...args]: string[]) {
  if ([cmd, ...args].some(arg => arg === "-h" || arg === "--help")) return console.log(usage);
  if (cmd === "report" && args.length === 1) return report(resolve(args[0]));
  if (cmd === "site" && !args.length) return site();
  if (cmd === "repos" && !args.length) return fetchRepos();
  if (cmd === "fetch" && !args.length) return fetchSources();
  if (cmd === "install") return install(args);
  if (cmd === "run") {
    const { values } = parseArgs({ args, options: {
      out: { type: "string" }, checkers: { type: "string" }, models: { type: "string" },
      workers: { type: "string", default: "1,4,12" }, rounds: { type: "string", default: "5" },
      timeout: { type: "string", default: "300" }, "max-load": { type: "string", default: "0" },
    } });
    if (!values.out) throw Error("--out is required");
    return run({ out: resolve(values.out), checkers: values.checkers?.split(",").filter(Boolean), models: values.models?.split(",").filter(Boolean),
      workers: values.workers.split(",").map(w => number(w, true)), rounds: number(values.rounds, true),
      timeout: number(values.timeout), maxLoad: number(values["max-load"]) });
  }
  throw Error(usage);
}

main(process.argv.slice(2)).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
