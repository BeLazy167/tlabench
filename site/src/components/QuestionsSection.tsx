import type { BenchData, Checker } from "../types";
import { biggestModel, fmtInt, fmtMB, fmtX, isFull, joinList, passCell, reference, runsPhrase, wr } from "../lib/data";
import { SectionHead } from "./ui";

interface QA {
  q: string;
  a: string;
}

function byName(d: BenchData, id: string): string {
  return d.checkers.find((c) => c.id === id)?.name ?? id;
}

/**
 * Builds the FAQ answers from live benchmark values.
 *
 * Args:
 *   d: Benchmark data.
 *
 * Returns:
 *   Eight question and answer pairs; every number in them comes from `d`.
 */
function answers(d: BenchData): QA[] {
  const total = d.meta.model_count;
  const ref = reference(d);
  const sp = (c: Checker, n: 1 | 8) => wr(c, n).speedup_vs_tlc ?? 0;
  const full1 = d.checkers.filter((c) => isFull(d, c, 1)).sort((a, b) => sp(b, 1) - sp(a, 1));
  const full8 = d.checkers.filter((c) => isFull(d, c, 8)).sort((a, b) => sp(b, 8) - sp(a, 8));
  const [top, second, third] = full1;
  const top8 = full8[0];
  const partial = d.checkers
    .filter((c) => !isFull(d, c, 1) && wr(c, 1).speedup_vs_tlc !== null)
    .sort((a, b) => sp(b, 1) - sp(a, 1))[0];

  const qa: QA[] = [];

  if (top) {
    let a = `At 1 worker, ${top.name} ran ${fmtX(sp(top, 1))} faster than ${ref.name} across all ${total} models`;
    if (second && third) a += `, ahead of ${second.name} at ${fmtX(sp(second, 1))} and ${third.name} at ${fmtX(sp(third, 1))}`;
    a += ".";
    if (top8) a += ` At 8 workers ${top8.name} ${top8.id === top.id ? "held" : "led with"} ${fmtX(sp(top8, 8))}.`;
    if (partial && third && sp(partial, 1) > sp(third, 1)) {
      const caveats = [`it passed ${wr(partial, 1).passed} of ${total} models`];
      if (partial.has_prepare_time) caveats.push("the figure leaves out its build step");
      if (partial.wrong_total > 0) caveats.push(`it gave ${partial.wrong_total} wrong answers`);
      a += ` ${partial.name} reached ${fmtX(sp(partial, 1))} at 1 worker, but ${joinList(caveats)}.`;
    }
    qa.push({ q: "Which TLA+ model checker is the fastest?", a });
  }

  const wrongIds = [...new Set(d.wrong_cells.map((c) => c.checker))];
  const perChecker = wrongIds.map((id) => ({ id, n: d.wrong_cells.filter((c) => c.checker === id).length }));
  const worst = [...perChecker].sort((a, b) => b.n - a.n)[0];
  qa.push({
    q: "Which checkers give wrong answers?",
    a:
      wrongIds.length === 0
        ? "No checker reported a wrong result."
        : `${wrongIds.length} checkers reported a wrong result with no error: ${joinList(wrongIds.map((id) => byName(d, id)))}. ` +
          `${d.wrong_cells.length} cells were wrong across ${joinList(d.meta.workers.map(String))} workers` +
          (worst ? `, and ${byName(d, worst.id)} had ${worst.n} of them` : "") +
          ". Treat speed numbers from these checkers with caution until their bugs are fixed.",
  });

  const m = d.meta;
  qa.push({
    q: "How are the checkers benchmarked?",
    a:
      `In the main run, all checkers for a given model ran interleaved on the same VM with ${m.hyperfine}. Every time is whole process wall clock, so it includes startup, parsing and checking. ` +
      `A time is the ${runsPhrase(d)}, and a cell is timed only if every run gave the right answer. ` +
      `The main run used ${m.shards.count} Boat large VMs with ${m.machine.logical_cpus} cores and ${m.machine.memory_gb} GB of RAM each. The results shown come from ${fmtInt(m.total_runs)} runs${m.later_notes.length ? ", including the later ones" : ""}.` +
      m.later_notes.map((n) => ` ${n}`).join(""),
  });

  const spreads = d.checkers.flatMap((c) => (c.median_spread_pct === null ? [] : [c.median_spread_pct]));
  const topSpread = top ? top.median_spread_pct : null;
  qa.push({
    q: "How much do the numbers vary between runs?",
    a:
      `Run-to-run spread is high. The median spread is ${Math.min(...spreads)}% to ${Math.max(...spreads)}% across checkers` +
      (ref.median_spread_pct !== null ? `, ${ref.median_spread_pct}% for ${ref.name}` : "") +
      (top && topSpread !== null ? ` and ${topSpread}% for ${top.name}` : "") +
      ". Ignore small gaps. Spread is the gap between the slowest and fastest run, divided by the median.",
  });

  const scaled = full1.filter((c) => c.scaling_1_to_8 !== null).sort((a, b) => (b.scaling_1_to_8?.geomean ?? 0) - (a.scaling_1_to_8?.geomean ?? 0));
  const bestScale = scaled[0];
  const worstScale = scaled.at(-1);
  if (bestScale && worstScale) {
    let a =
      `Going from 1 to 8 workers, ${bestScale.name} gains the most of the ${full1.length} checkers that pass ${total}/${total}, ` +
      `${fmtX(bestScale.scaling_1_to_8?.geomean ?? 0)} on average across the models it passes at both counts. ` +
      `${ref.name} gains ${fmtX(ref.scaling_1_to_8?.geomean ?? 0)} and ${worstScale.name} gains the least, ${fmtX(worstScale.scaling_1_to_8?.geomean ?? 0)}.`;
    if (top && top.scaling_1_to_8)
      a += ` ${top.name} gains ${fmtX(top.scaling_1_to_8.geomean)}, so its lead over ${ref.name} moves from ${fmtX(sp(top, 1))} to ${fmtX(sp(top, 8))}.`;
    qa.push({ q: "Do more workers make a checker faster?", a });
  }

  const big = biggestModel(d);
  const mem = d.checkers
    .filter((c) => c.wrong_total === 0)
    .flatMap((c) => {
      const p = passCell(d, 1, c.id, big.id);
      return p ? [{ c, mb: p.rss }] : [];
    })
    .sort((a, b) => a.mb - b.mb);
  const refMem = passCell(d, 1, ref.id, big.id)?.rss;
  const low = mem[0];
  const high = mem.at(-1);
  if (low && high) {
    qa.push({
      q: "Which checker uses the least memory on a large model?",
      a:
        `On ${big.id} at 1 worker, ${low.c.name} peaks at ${fmtMB(low.mb)} MB` +
        (refMem !== undefined ? `, against ${fmtMB(refMem)} MB for ${ref.name}` : "") +
        `. ${high.c.name} uses the most, ${fmtMB(high.mb)} MB. This counts only checkers with zero wrong answers.`,
    });
  }

  const compiled = d.checkers.filter((c) => c.has_prepare_time);
  if (compiled.length > 0) {
    qa.push({
      q: "Does the build step of a compiled checker matter?",
      a:
        `${joinList(compiled.map((c) => c.name))} compile each model before checking. ` +
        compiled
          .map((c) => {
            const r = wr(c, 1);
            return `${c.name} reaches ${fmtX(r.speedup_vs_tlc ?? 0)} against ${ref.name} on the check alone and ${fmtX(r.speedup_incl_build ?? 0)} once its median build of ${(c.prepare_median_s ?? 0).toFixed(2)}s is added`;
          })
          .join(". ") +
        ".",
    });
  }

  const singles = d.checkers.filter((c) => !c.supports_workers);
  const zero = d.checkers.filter((c) => wr(c, 1).ran && wr(c, 1).passed === 0);
  const parts: string[] = [];
  if (singles.length) parts.push(`${joinList(singles.map((c) => c.name))} accept only 1 worker, so they have no results at 4 and 8 workers.`);
  if (zero.length) parts.push(`${joinList(zero.map((c) => c.name))} ran but passed no model, so ${zero.length === 1 ? "it has" : "they have"} no timed cells.`);
  if (d.excluded.length) parts.push(`${d.excluded.length} more repositories were left out. The Checkers section says why for each one.`);
  if (parts.length) qa.push({ q: "Why do some checkers have no results?", a: parts.join(" ") });

  return qa;
}

export function QuestionsSection({ d }: { d: BenchData }) {
  return (
    <section id="questions" className="section" aria-labelledby="questions-title">
      <SectionHead id="questions" title="Questions" />
      <div className="qa-grid">
        {answers(d).map((x) => (
          <div className="qa" key={x.q}>
            <h3>{x.q}</h3>
            <p>{x.a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
