import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { loadCheckers, root } from "./classify";

/** Where `bun tlabench.ts repos` writes, and where the site exporter reads. */
export const reposFile = join(root, "results/boat/repos.json");

export interface Licence {
  /** The SPDX id GitHub detects, or NOASSERTION when it cannot classify the file. */
  spdx: string;
  /** What the site shows. */
  label: string;
  /** A sentence for a licence that differs from its name, or null. */
  note: string | null;
  /** The licence file on GitHub. */
  url: string | null;
}

export interface RepoInfo {
  stars: number;
  licence: Licence | null;
}

export interface Repos {
  fetched_at: string;
  repos: Record<string, RepoInfo>;
}

/**
 * Licences GitHub reports as NOASSERTION, read by hand. Each entry was checked against the licence
 * file in the repository on 2026-12-21. A repository that GitHub cannot classify and that is not
 * listed here shows as "Other" with a link to its file, and `repos` prints a warning.
 */
const READ_BY_HAND: Record<string, { label: string; note: string | null }> = {
  "danialhasan/fasttlc": { label: "MIT", note: "The file opens with an extra copyright line, so GitHub does not detect it." },
  "aidenybai/tla-ts": {
    label: "MIT, modified",
    note: "Two uses need the author's permission: training or evaluating an AI system on it, and selling it as a hosted service.",
  },
  "samuraisatoshi/tlc-rs": { label: "MIT", note: "Derived from the TLA+ tools. The NOTICE file gives the attribution." },
  "voiys/tiger-tla": {
    label: "MITNC-1.0",
    note: "MIT, except that it grants no rights to Anthropic or to its systems, Claude included.",
  },
};

const slug = (repo: string) => repo.replace(/^https:\/\/github\.com\//, "").replace(/\/+$/, "");

async function github(path: string): Promise<Response> {
  const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
  return fetch(`https://api.github.com/${path}`, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": "tlabench", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
}

/**
 * Reads the star count and licence of every checker repository from GitHub and writes them to
 * results/boat/repos.json. Stars change, so the file records when they were read.
 *
 * Unauthenticated requests are limited to 60 an hour; set GITHUB_TOKEN to raise the limit.
 */
export async function fetchRepos(): Promise<void> {
  const unique = [...new Set(Object.values(loadCheckers()).map((c) => slug(c.repo)))].sort();
  const repos: Record<string, RepoInfo> = {};
  for (const name of unique) {
    const info = await github(`repos/${name}`);
    if (!info.ok) throw Error(`GitHub answered ${info.status} for ${name}: ${await info.text()}`);
    const repo = (await info.json()) as { stargazers_count: number; license: { spdx_id: string; name: string } | null };
    let licence: Licence | null = null;
    if (repo.license) {
      const file = await github(`repos/${name}/license`);
      const url = file.ok ? ((await file.json()) as { html_url: string }).html_url : null;
      const spdx = repo.license.spdx_id;
      const byHand = READ_BY_HAND[name];
      if (spdx === "NOASSERTION" && !byHand) console.warn(`${name}: GitHub cannot classify the licence. Read it and add it to READ_BY_HAND.`);
      licence = {
        spdx,
        label: spdx === "NOASSERTION" ? (byHand?.label ?? "Other") : spdx,
        note: spdx === "NOASSERTION" ? (byHand?.note ?? null) : null,
        url,
      };
    }
    repos[name] = { stars: repo.stargazers_count, licence };
    console.log(`${name}: ${repo.stargazers_count} stars, ${licence?.label ?? "no licence"}`);
  }
  const out: Repos = { fetched_at: new Date().toISOString().split(".")[0] + "Z", repos };
  writeFileSync(reposFile, JSON.stringify(out, null, 2) + "\n");
  console.log(`wrote ${reposFile}`);
}

let cached: Repos | null | undefined;
function saved(): Repos | null {
  if (cached === undefined) cached = existsSync(reposFile) ? (JSON.parse(readFileSync(reposFile, "utf8")) as Repos) : null;
  return cached;
}

/** The stars and licence of one checker's repository, or nulls when repos.json is missing or lacks it. */
export function repoFacts(repo: string): { stars: number | null; licence: Licence | null } {
  const info = saved()?.repos[slug(repo)];
  return { stars: info?.stars ?? null, licence: info?.licence ?? null };
}

/** When repos.json was written, or null when there is none. */
export function reposFetchedAt(): string | null {
  return saved()?.fetched_at ?? null;
}
