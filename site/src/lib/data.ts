import type {
  BenchData,
  Cell,
  Checker,
  Model,
  PassCell,
  ScenarioId,
  WorkerResult,
  Workers,
  WorkersKey,
} from "../types";

export const KEY: Record<Workers, WorkersKey> = { 1: "1", 4: "4", 8: "8" };

export function wr(c: Checker, w: Workers): WorkerResult {
  return c.by_workers[KEY[w]];
}

export function getCell(d: BenchData, w: Workers, checker: string, model: string): Cell | undefined {
  return d.cells[KEY[w]][checker]?.[model];
}

export function passCell(d: BenchData, w: Workers, checker: string, model: string): PassCell | undefined {
  const c = getCell(d, w, checker, model);
  return c && c.o === "pass" ? c : undefined;
}

/**
 * A checker's time on a model for comparing with another checker, in seconds of the main run.
 * A checker timed later ran on other machines, so its time is TLC's main-run time over its speed against TLC.
 */
export function comparableTime(d: BenchData, w: Workers, c: Checker, m: Model): number | null {
  const p = passCell(d, w, c.id, m.id);
  return p ? p.wall[0] * mainScale(d, w, c, m) : null;
}

/** What to multiply a checker's seconds on a model by to get seconds of the main run. */
export function mainScale(d: BenchData, w: Workers, c: Checker, m: Model): number {
  const p = passCell(d, w, c.id, m.id);
  const tlc = passCell(d, w, d.meta.reference, m.id);
  return c.timed_later && p?.vs_tlc && tlc ? tlc.wall[0] / (p.vs_tlc * p.wall[0]) : 1;
}

export function ran(c: Checker, w: Workers): boolean {
  return wr(c, w).ran;
}

/** Passes every model at this worker count with zero wrong answers anywhere. */
export function isFull(d: BenchData, c: Checker, w: Workers): boolean {
  const r = wr(c, w);
  return r.ran && r.passed === d.meta.model_count && c.wrong_total === 0;
}

export function isClean(c: Checker): boolean {
  return c.wrong_total === 0;
}

export function reference(d: BenchData): Checker {
  const ref = d.checkers.find((c) => c.id === d.meta.reference);
  if (!ref) throw new Error(`reference checker ${d.meta.reference} missing from data.json`);
  return ref;
}

export function checkerById(d: BenchData, id: string): Checker | undefined {
  return d.checkers.find((c) => c.id === id);
}

export function modelById(d: BenchData, id: string): Model | undefined {
  return d.models.find((m) => m.id === id);
}

export function modelsIn(d: BenchData, s: ScenarioId): Model[] {
  return d.models.filter((m) => m.scenario === s);
}

/** The two large models, smaller state space first. */
export function largeModels(d: BenchData): Model[] {
  return modelsIn(d, "large").sort((a, b) => (a.distinct ?? 0) - (b.distinct ?? 0));
}

export function biggestModel(d: BenchData): Model {
  const big = largeModels(d).at(-1);
  if (!big) throw new Error("data.json has no large models");
  return big;
}

export function median(xs: number[]): number | null {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? (s[mid] ?? null) : ((s[mid - 1] ?? 0) + (s[mid] ?? 0)) / 2;
}

export function sum(xs: number[]): number {
  return xs.reduce((a, b) => a + b, 0);
}

/** Smallest run count of any timed cell in the large scenario, or the round count when none is smaller. */
export function largeRunCount(d: BenchData): number {
  let n = d.meta.rounds;
  for (const k of Object.values(KEY)) {
    for (const byModel of Object.values(d.cells[k])) {
      for (const m of modelsIn(d, "large")) {
        const c = byModel[m.id];
        if (c && c.o === "pass") n = Math.min(n, c.runs.length);
      }
    }
  }
  return n;
}

export function runsPhrase(d: BenchData): string {
  const large = largeRunCount(d);
  const base = `median of up to ${d.meta.rounds} runs`;
  return large < d.meta.rounds ? `${base} (${large} on large models)` : base;
}

/** Says when and where a checker was timed if its numbers are not from the main run, or null. */
export function laterNote(d: BenchData, c: Checker): string | null {
  return laterNotes(d, [c])[0] ?? null;
}

/** One note for each later run that timed some of these checkers, in the order of its first checker. */
export function laterNotes(d: BenchData, checkers: Checker[]): string[] {
  const runs = new Map<string, { t: NonNullable<Checker["timed_later"]>; names: string[] }>();
  for (const { name, timed_later: t } of checkers) {
    if (!t) continue;
    const key = JSON.stringify(t);
    runs.set(key, { t, names: [...(runs.get(key)?.names ?? []), name] });
  }
  return [...runs.values()].map(({ t, names }) => {
    const one = names.length === 1;
    const diffs = d.meta.workers.map((w) => t.tlc_slower_pct[KEY[w]]);
    const signed = (n: number) => (n > 0 ? `${n}% more` : n < 0 ? `${-n}% less` : "the same");
    const [lo, hi] = [Math.min(...diffs), Math.max(...diffs)];
    return (
      `${joinList(names)} ${one ? "was" : "were"} timed later than the main run, starting on ${fmtDate(t.date)}, on ${t.vms} other machines with AMD EPYC Zen 5 CPUs. ` +
      `${one ? "Its" : "Their"} speed against TLC uses the TLC runs beside ${one ? "it" : "them"}. TLC took ${lo === hi ? signed(lo) : `${signed(lo)} to ${signed(hi)}`} time there on average compared with the main run, ` +
      `and ${t.tlc_range[0]} to ${t.tlc_range[1]} times as long on single models, so do not compare ${one ? "its" : "their"} seconds with other checkers directly.`
    );
  });
}

/* ---------- formatting ---------- */

const intFmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function fmtInt(n: number): string {
  return intFmt.format(n);
}

export function fmtX(v: number): string {
  return v >= 100 ? `${v.toFixed(0)}x` : `${v.toFixed(1)}x`;
}

export function fmtS(v: number): string {
  return v >= 100 ? v.toFixed(0) : v.toFixed(2);
}

export function fmtMB(v: number): string {
  return v < 10 ? v.toFixed(1) : intFmt.format(v);
}

export function fmtStates(n: number): string {
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(0)}k`;
  return String(n);
}

export function workersLabel(w: number): string {
  return w === 1 ? "1 worker" : `${w} workers`;
}

/** "a", "a and b", "a, b and c". */
export function joinList(xs: string[]): string {
  if (xs.length <= 1) return xs.join("");
  return `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`;
}

export function fmtDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));
}

export function updatedDate(d: BenchData): string {
  return fmtDate(d.meta.generated_at);
}

/** "AMD EPYC (Zen 5, family 26 ...)" becomes "AMD EPYC Zen 5". */
export function shortCpu(d: BenchData): string {
  const m = /^(.*?)\s*\(([^,)]+)/.exec(d.meta.machine.cpu);
  return m ? `${m[1]} ${m[2]}` : d.meta.machine.cpu;
}

/** A repository address without its scheme, and without the host when it is GitHub: "owner/repo". */
export function repoShort(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/^github\.com\//, "");
}

/** A star count as GitHub shows it: exact below 1,000, then one decimal and "k". */
export function fmtStars(n: number): string {
  return n < 1000 ? String(n) : `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
}

/** First version token of a pinned string, such as "v1.8.0" or "0.4.13". */
export function shortVersion(pinned: string): string {
  const m = /v?\d+(\.\d+)+/.exec(pinned);
  return m ? m[0] : (pinned.split(/[ ,]/)[0] ?? pinned);
}

/* ---------- heat colour ---------- */

/**
 * Maps an advantage ratio over TLC to a heat position.
 *
 * Args:
 *   ratio: How many times better than TLC (above 1 is better).
 *   best: The best ratio in the same column.
 *
 * Returns:
 *   0 for TLC speed or worse, 1 for the column best, on a log scale between.
 */
export function heatPos(ratio: number, best: number): number {
  if (ratio <= 1 || best <= 1) return 0;
  return Math.min(1, Math.log(ratio) / Math.log(best));
}

/** Hue for a heat position: coral at 0, yellow in the middle, green at 1. */
export function heatHue(t: number): number {
  return t < 0.5 ? 8 + (t / 0.5) * 47 : 55 + ((t - 0.5) / 0.5) * 80;
}
