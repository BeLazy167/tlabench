export interface Scale {
  (v: number): number;
  ticks: number[];
}

/**
 * Builds a linear or logarithmic scale from a data domain to a pixel range.
 *
 * Args:
 *   lo: Smallest data value (must be above 0 for a log scale).
 *   hi: Largest data value.
 *   r0: Pixel position for the low end.
 *   r1: Pixel position for the high end.
 *   log: Use a log scale when true.
 *
 * Returns:
 *   A callable scale with round tick values inside the padded domain.
 */
export function makeScale(lo: number, hi: number, r0: number, r1: number, log: boolean): Scale {
  if (log) {
    const a = Math.log10(lo / 1.3);
    const b = Math.log10(hi * 1.3);
    const span = b - a || 1;
    return Object.assign((v: number) => r0 + ((Math.log10(v) - a) / span) * (r1 - r0), { ticks: logTicks(10 ** a, 10 ** b) });
  }
  const pad = (hi - lo) * 0.08 || 1;
  const a = Math.max(0, lo - pad);
  const b = hi + pad;
  return Object.assign((v: number) => r0 + ((v - a) / (b - a)) * (r1 - r0), { ticks: linTicks(a, b) });
}

function logTicks(lo: number, hi: number): number[] {
  const out: number[] = [];
  const steps = Math.log10(hi / lo) > 2.2 ? [1, 2, 5] : [1, 2, 3, 5];
  for (let e = Math.floor(Math.log10(lo)); e <= Math.ceil(Math.log10(hi)); e++) {
    for (const s of steps) {
      const v = s * 10 ** e;
      if (v >= lo && v <= hi) out.push(v);
    }
  }
  return out;
}

function linTicks(lo: number, hi: number): number[] {
  const raw = (hi - lo) / 5;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) out.push(Number(v.toPrecision(10)));
  return out;
}

export function fmtTick(v: number): string {
  if (v >= 1000) return new Intl.NumberFormat("en-US").format(v);
  if (v >= 1) return String(Number(v.toPrecision(3)));
  return String(Number(v.toPrecision(2)));
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

/** Approximate rendered width of a label at the chart font size. */
export function textWidth(s: string, size = 12): number {
  return s.length * size * 0.56 + 2;
}

/**
 * Spreads vertical label positions so that no two are closer than `gap`, keeping order.
 *
 * Args:
 *   ys: Desired label centres, in any order.
 *   gap: Minimum distance between neighbours.
 *   lo: Top bound.
 *   hi: Bottom bound.
 *
 * Returns:
 *   Adjusted centres in the same order as `ys`.
 */
export function spreadLabels(ys: number[], gap: number, lo: number, hi: number): number[] {
  const order = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  const out = order.map((o) => Math.max(lo, o.y));
  for (let k = 1; k < out.length; k++) out[k] = Math.max(out[k] ?? 0, (out[k - 1] ?? 0) + gap);
  const overflow = (out.at(-1) ?? 0) - hi;
  if (overflow > 0) {
    out[out.length - 1] = hi;
    for (let k = out.length - 2; k >= 0; k--) out[k] = Math.min(out[k] ?? 0, (out[k + 1] ?? 0) - gap);
  }
  const res = new Array<number>(ys.length);
  order.forEach((o, k) => {
    res[o.i] = out[k] ?? o.y;
  });
  return res;
}
