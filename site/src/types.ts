/** Worker counts the benchmark ran at, as numbers and as `data.json` keys. */
export type Workers = 1 | 4 | 8;
export type WorkersKey = "1" | "4" | "8";
export const WORKERS: readonly Workers[] = [1, 4, 8];

export type ScenarioId = "startup" | "safety" | "liveness" | "symmetry" | "violation" | "large";

export interface Machine {
  cpu: string;
  logical_cpus: number;
  physical_cores: string;
  memory_gb: number;
  kernel: string;
  os: string;
  in_container: boolean;
}

export interface ShardItem {
  shard: string;
  models: string[];
  calibration_s: number;
  cpu_steal_pct: number;
  rows: number;
}

export interface Shards {
  count: number;
  cal_min_s: number;
  cal_max_s: number;
  steal_min_pct: number;
  steal_max_pct: number;
  load_median: number;
  load_max: number;
  busy_median: number;
  busy_max: number;
  items: ShardItem[];
}

export interface Source {
  repo: string;
  rev: string;
}

export interface Meta {
  version: string;
  started: string;
  generated_at: string;
  total_runs: number;
  /** One paragraph for each later run whose rows replace or add to the main run. */
  later_notes: string[];
  checker_count: number;
  model_count: number;
  workers: Workers[];
  rounds: number;
  hyperfine: string;
  reference: string;
  machine: Machine;
  shards: Shards;
  /** When the stars and licences were read from GitHub, or null. */
  repos_fetched_at: string | null;
  sources: Record<string, Source>;
}

export interface Scenario {
  id: ScenarioId;
  label: string;
  description: string;
  count: number;
}

export interface Model {
  id: string;
  scenario: ScenarioId;
  source: string;
  module: string;
  config: string;
  /** "ok" for a correct model, otherwise the kind of violation the checker must report. */
  expect: string;
  distinct: number | null;
  trace: number | null;
  timeout: number;
  source_url: string | null;
}

export interface ScenarioResult {
  speedup: number | null;
  speedup_incl_build: number | null;
  passed: number;
  total: number;
  wall_sum_s: number | null;
}

export interface WorkerResult {
  ran: boolean;
  passed: number;
  wrong: number;
  errors: number;
  timeouts: number;
  speedup_vs_tlc: number | null;
  speedup_incl_build: number | null;
  speedup_n: number;
  scenarios: Partial<Record<ScenarioId, ScenarioResult>>;
  median_rss_mb: number | null;
  p7_wall_s: number | null;
  p7_rss_mb: number | null;
  paxos_wall_s: number | null;
}

export interface Scaling {
  geomean: number;
  min: number;
  max: number;
  count: number;
}

/** The licence of a checker's repository, as GitHub detects it or as read by hand. */
export interface Licence {
  spdx: string;
  label: string;
  /** A sentence for a licence that differs from its name, or null. */
  note: string | null;
  url: string | null;
}

export interface Checker {
  id: string;
  name: string;
  repo: string;
  /** GitHub stars when meta.repos_fetched_at was written. */
  stars: number | null;
  licence: Licence | null;
  language: string;
  engine: string;
  pinned: string;
  version_full: string;
  supports_workers: boolean;
  command: string;
  color: string;
  wrong_total: number;
  /** Set when the checker was timed after the main run, on other machines, with TLC beside it. */
  timed_later: { date: string; vms: number; tlc_range: [number, number]; tlc_slower_pct: Record<WorkersKey, number> } | null;
  median_spread_pct: number | null;
  has_prepare_time: boolean;
  prepare_median_s: number | null;
  scaling_1_to_8: Scaling | null;
  by_workers: Record<WorkersKey, WorkerResult>;
}

export interface Headline {
  label: string;
  value: string;
  unit: string;
  checker_id: string;
  checker_name: string;
  repo: string;
  color: string;
  caveat: string | null;
}

/** A cell where every run gave the right answer. `wall` is [median, min, max]. */
export interface PassCell {
  o: "pass";
  wall: [number, number, number];
  runs: number[];
  rss: number;
  cpu: number;
  spread: number;
  prep: number | null;
  vs_tlc: number;
}

export interface FailCell {
  o: "wrong" | "error" | "timeout";
  why: string;
  exit_code: number | null;
  distinct: number | null;
  expected: number | string;
  log_tail: string;
}

export type Cell = PassCell | FailCell;

/** cells[workers][checkerId][modelId]. A missing entry means the checker did not run. */
export type Cells = Record<WorkersKey, Record<string, Record<string, Cell>>>;

export interface ProblemCell {
  checker: string;
  checker_name: string;
  model: string;
  workers: Workers;
  outcome: "wrong" | "error" | "timeout";
  why: string;
  distinct: number | null;
  expected: number | string;
  log_tail: string;
}

export interface Excluded {
  id: string;
  title: string;
  summary: string;
  details_md: string;
}

export interface BenchData {
  meta: Meta;
  scenarios: Scenario[];
  models: Model[];
  checkers: Checker[];
  headlines: Record<WorkersKey, Headline[]>;
  cells: Cells;
  wrong_cells: ProblemCell[];
  error_cells: ProblemCell[];
  excluded: Excluded[];
  agent_prompt: string;
}

/** Identifies one checker × model × workers cell for the drawer. */
export interface CellRef {
  checker: string;
  model: string;
  workers: Workers;
}

export type Filter = "all" | "clean" | "full";
