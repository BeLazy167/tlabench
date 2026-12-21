/** A tiny explicit-state model checker. It does what the benchmarked checkers do, on a model small enough to draw. */

export interface Spec<S> {
  init: S;
  /** The disjuncts of Next, in the order the spec lists them. */
  actions: [name: string, step: (state: S) => S][];
  invariant: (state: S) => boolean;
  /** A string that is equal for equal states. */
  key: (state: S) => string;
}

export interface Found {
  key: string;
  depth: number;
  /** The state this one was first reached from, and by which action. Null for the initial state. */
  parent: string | null;
  action: string | null;
  /** The counters at the moment this state was found, as TLC prints them. */
  generated: number;
  queued: number;
}

export interface Search {
  /** Distinct states in the order the search found them. */
  found: Found[];
  /** The shortest path from the initial state to the state that breaks the invariant. Empty if none does. */
  trace: Found[];
  depths: number;
}

/**
 * Searches the state space breadth-first and stops at the first state that breaks the invariant.
 *
 * Breadth-first order is why the trace is a shortest one: every state at depth n is found before
 * any state at depth n + 1.
 *
 * @param spec The initial state, the actions and the invariant.
 * @return Every state found, in order, and the trace to the violation.
 */
export function check<S>(spec: Spec<S>): Search {
  const first: Found = { key: spec.key(spec.init), depth: 0, parent: null, action: null, generated: 1, queued: 1 };
  const found: Found[] = [first];
  const byKey = new Map<string, Found>([[first.key, first]]);
  const queue: S[] = [spec.init];
  let generated = 1;
  let violation: Found | null = spec.invariant(spec.init) ? null : first;

  for (let head = 0; head < queue.length && !violation; head++) {
    const state = queue[head] as S;
    const from = byKey.get(spec.key(state)) as Found;
    for (const [name, step] of spec.actions) {
      const next = step(state);
      const key = spec.key(next);
      generated++;
      if (byKey.has(key)) continue;
      // TLC checks a new state before it queues it, so a violating state is never left on the queue.
      const holds = spec.invariant(next);
      if (holds) queue.push(next);
      const entry: Found = { key, depth: from.depth + 1, parent: from.key, action: name, generated, queued: queue.length - head - 1 };
      byKey.set(key, entry);
      found.push(entry);
      if (!holds) {
        violation = entry;
        break;
      }
    }
  }

  const trace: Found[] = [];
  for (let at: Found | undefined = violation ?? undefined; at; at = at.parent === null ? undefined : byKey.get(at.parent)) trace.unshift(at);
  return { found, trace, depths: Math.max(...found.map((f) => f.depth)) + 1 };
}

interface Jugs {
  small: number;
  big: number;
}

/**
 * DieHard from tlaplus/Examples: measure 4 gallons with a 3 gallon jug and a 5 gallon jug.
 * The invariant NotSolved says the big jug never holds 4. The checker proves it false, and the
 * trace it prints is the solution to the puzzle.
 */
export const dieHard: Spec<Jugs> = {
  init: { small: 0, big: 0 },
  actions: [
    ["FillSmallJug", ({ big }) => ({ small: 3, big })],
    ["FillBigJug", ({ small }) => ({ small, big: 5 })],
    ["EmptySmallJug", ({ big }) => ({ small: 0, big })],
    ["EmptyBigJug", ({ small }) => ({ small, big: 0 })],
    ["SmallToBig", ({ small, big }) => {
      const poured = Math.min(small, 5 - big);
      return { small: small - poured, big: big + poured };
    }],
    ["BigToSmall", ({ small, big }) => {
      const poured = Math.min(big, 3 - small);
      return { small: small + poured, big: big - poured };
    }],
  ],
  invariant: ({ big }) => big !== 4,
  key: ({ small, big }) => `${small},${big}`,
};
