import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";

export const root = join(import.meta.dir, "..");
export const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n?/g, "\n");
export const files = (pattern: string) => [...new Bun.Glob(pattern).scanSync({ cwd: root, absolute: true })].sort();
const violations = ["invariant", "deadlock", "liveness"] as const;
type Expected = "ok" | typeof violations[number];
/** `skipped` marks a log that says the checker left out a temporal property of the config. */
type Patterns = Record<Expected | "distinct" | "generated", string> & { skipped?: string };
const defaults: Patterns = {
  distinct: String.raw`([\d,]+) distinct states found`,
  generated: String.raw`([\d,]+) states generated`,
  ok: "No error has been found",
  invariant: String.raw`Invariant \S+ is violated`,
  deadlock: "Deadlock reached",
  liveness: "Temporal propert(?:y|ies) .*(?:was|were) violated",
};

export interface Checker {
  id: string;
  dir: string;
  name: string;
  language: string;
  engine: string;
  repo: string;
  pinned: string;
  workers?: boolean;
  run: string[];
  prepare?: string[];
  parse: Patterns;
}

/** The reason of a run whose build step failed. Such a run has only the log of the build. */
export const buildFailed = "the per-model build step failed";

/** Whether a log says that the checker left out a temporal property. Its "no error" is then no answer for the model. */
const skips = (parse: Patterns, text: string) => parse.skipped !== undefined && new RegExp(parse.skipped).test(text);
export const skippedProperty = "left out a temporal property of the config, so it gave no answer for this model";

/** The reason of a run whose build step ended with an error, from the log of the build. */
export const buildError = (parse: Patterns, log: string) => skips(parse, log) ? skippedProperty : buildFailed;

export interface Model {
  id: string;
  scenario: string;
  source: string;
  dir: string;
  module: string;
  config: string;
  expect: Expected;
  distinct?: number;
  trace?: number;
  timeout?: number;
  rounds?: number;
}

export type Sources = Record<string, { repo: string; rev: string }>;

interface Result {
  outcome: "pass" | "wrong" | "error" | "timeout";
  why: string;
  verdict: Expected | "none";
  distinct: number | null;
  generated: number | null;
}

export interface Run extends Result {
  checker: string;
  model: string;
  workers: number;
  round: number;
  at: string;
  load_before: number;
  busy_before?: number;
  prepare_s?: number;
  exit_code?: number | null;
  wall_s?: number;
  cpu_s?: number;
  rss_mb?: number;
}

function validate(kind: string, ids: string[], only: string[]) {
  const missing = only.filter(id => !ids.includes(id));
  if (missing.length) throw Error(`unknown ${kind}: ${missing.join(", ")}`);
}

export function loadCheckers(only: string[] = []): Record<string, Checker> {
  const all: Record<string, Checker> = {};
  for (const file of files("checkers/*/checker.toml")) {
    const spec = Bun.TOML.parse(read(file)) as unknown as Checker;
    all[spec.id] = { ...spec, dir: dirname(file), parse: { ...defaults, ...spec.parse } };
  }
  validate("checker", Object.keys(all), only);
  return only.length ? Object.fromEntries(only.map(id => [id, all[id]])) : all;
}

export function loadModels(only: string[] = []) {
  const { source, model } = Bun.TOML.parse(read(join(root, "models.toml"))) as { source: Sources; model: Model[] };
  validate("model", model.map(m => m.id), only);
  return { source, model: only.length ? model.filter(m => only.includes(m.id)) : model };
}

/**
 * Reads the last count a pattern finds in a checker's output.
 *
 * @param pattern A regular expression whose first group is the count.
 * @param text The checker's output.
 * @return The count, or null when the pattern matches nowhere.
 * @throws If a match holds no count, which means the adapter's pattern is wrong.
 */
export function lastInt(pattern: string, text: string) {
  let value: number | null = null;
  for (const match of text.matchAll(new RegExp(pattern, "g"))) {
    const digits = (match[1] ?? match[0]).replace(/[,_]/g, "");
    value = Number(digits);
    if (!/^\d+$/.test(digits)) throw Error(`pattern ${pattern} matched "${match[0]}", which holds no count in its first group`);
  }
  return value;
}

/** Judge the verdict before checking counts. A violation can stop exploration early. */
export function classify(log: string, exit: number | null, parse: Patterns, model: Model): Result {
  const text = log.replace(/\r\n?/g, "\n");
  const distinct = lastInt(parse.distinct, text);
  const generated = lastInt(parse.generated, text);
  const found = violations.filter(kind => new RegExp(parse[kind]).test(text));
  const finished = new RegExp(parse.ok).test(text), skipped = !found.length && finished && skips(parse, text);
  const verdict = found.at(0) ?? (finished && !skipped ? "ok" : "none");
  const result = (outcome: Result["outcome"], why = ""): Result => ({ outcome, why, verdict, distinct, generated });
  const { expect } = model;
  if (skipped) return result("error", skippedProperty);
  if (verdict === "none") return result("error", `did not finish (exit ${exit ?? "None"})`);
  if (expect === "ok") {
    if (found.length) return result("wrong", `reported a ${verdict} violation on a correct model`);
    if (distinct !== model.distinct) return result("wrong", `distinct states ${distinct ?? "None"}, expected ${model.distinct}`);
  } else if (!found.includes(expect)) {
    return result("wrong", found.length ? `reported a ${verdict} violation, expected ${expect}` : `missed the ${expect} violation`);
  }
  if (skips(parse, text)) return result("error", skippedProperty);
  return result("pass");
}
