import { Fragment, useState, type ReactNode } from "react";
import type { BenchData, Excluded } from "../types";
import { WORKERS } from "../types";
import { fmtInt, repoShort, wr } from "../lib/data";
import { MoreToggle, SectionHead, Swatch, WrongBadge } from "./ui";

const TOP = 10;

/** Renders `code` spans inside a line of markdown text. */
function inline(text: string): ReactNode[] {
  return text.split(/(`[^`]+`)/).map((part, i) =>
    part.startsWith("`") && part.endsWith("`") && part.length > 1 ? <code key={i}>{part.slice(1, -1)}</code> : part,
  );
}

/**
 * Renders the small markdown subset used by `excluded[].details_md`.
 *
 * Args:
 *   md: Markdown with headings, paragraphs, fenced code and inline code.
 *
 * Returns:
 *   React nodes; the leading H1 is dropped because the card already names the repository.
 */
function Markdown({ md }: { md: string }) {
  const blocks: ReactNode[] = [];
  const lines = md.split("\n");
  let para: string[] = [];
  const flush = () => {
    if (para.length) blocks.push(<p key={blocks.length}>{inline(para.join(" "))}</p>);
    para = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? "";
    if (line.startsWith("```")) {
      flush();
      const code: string[] = [];
      for (i++; i < lines.length && !(lines[i] ?? "").startsWith("```"); i++) code.push(lines[i] ?? "");
      blocks.push(<pre key={blocks.length}>{code.join("\n")}</pre>);
    } else if (/^#{1,6} /.test(line)) {
      flush();
      if (!line.startsWith("# ")) blocks.push(<h5 key={blocks.length}>{inline(line.replace(/^#+ /, ""))}</h5>);
    } else if (line.trim() === "") flush();
    else para.push(line.trim());
  }
  flush();
  return <div className="md">{blocks}</div>;
}

function ExcludedItem({ e }: { e: Excluded }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="excluded-item">
      <h3>{e.id}</h3>
      <p>{inline(e.summary)}</p>
      <MoreToggle open={open} onToggle={() => setOpen((s) => !s)} label="Read the full notes" />
      {open && <Markdown md={e.details_md} />}
    </div>
  );
}

export function CheckersSection({ d }: { d: BenchData }) {
  const [showAll, setShowAll] = useState(false);
  const [openCmd, setOpenCmd] = useState<Set<string>>(new Set());
  const total = d.meta.model_count;
  const list = showAll ? d.checkers : d.checkers.slice(0, TOP);

  const toggleCmd = (id: string) =>
    setOpenCmd((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <section id="checkers" className="section" aria-labelledby="checkers-title">
      <SectionHead id="checkers" title="Checkers" lede="Every entry is pinned to a release or commit. data.json holds the exact command for each one." />
      <p className="mono-note">
        {d.checkers.length} checkers · pinned to a release or commit
        {d.meta.repos_fetched_at && ` · stars and licences read from GitHub on ${d.meta.repos_fetched_at.slice(0, 10)}`}
      </p>
      <div className="checkers-table">
        <table aria-label="Checkers, versions and how each one runs">
          <thead>
            <tr>
              <th scope="col">Checker</th>
              <th scope="col">Language</th>
              <th scope="col">Engine</th>
              <th scope="col" className="num">
                Stars
              </th>
              <th scope="col">Licence</th>
              <th scope="col">Pinned version</th>
              <th scope="col">Workers</th>
              <th scope="col" className="num" title="Models passed at 1 worker">
                Passed
              </th>
              <th scope="col" className="num" title="Median run-to-run spread">
                Spread
              </th>
              <th scope="col">
                <span className="sr-only">Command</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {list.map((c) => {
              const r = wr(c, 1);
              const workers = WORKERS.filter((n) => wr(c, n).ran);
              const open = openCmd.has(c.id);
              return (
                <Fragment key={c.id}>
                  <tr>
                    <td className="ck-name" data-label="Checker">
                      <div className="ck-name-inner">
                        <Swatch color={c.color} />
                        <span>
                          <span className="checker-name">{c.name}</span>
                          <a className="repo-link" href={c.repo} target="_blank" rel="noreferrer">
                            {repoShort(c.repo)}
                          </a>
                        </span>
                      </div>
                    </td>
                    <td data-label="Language">{c.language}</td>
                    <td data-label="Engine">{c.engine}</td>
                    <td data-label="GitHub stars" className="num">
                      {c.stars === null ? "-" : fmtInt(c.stars)}
                    </td>
                    <td data-label="Licence" className="ck-licence">
                      {c.licence === null ? (
                        "none found"
                      ) : c.licence.url ? (
                        <a href={c.licence.url} target="_blank" rel="noreferrer">
                          {c.licence.label}
                        </a>
                      ) : (
                        c.licence.label
                      )}
                      {c.licence?.note && <span className="ck-licence-note">{c.licence.note}</span>}
                    </td>
                    <td data-label="Pinned version" className="ck-pinned">
                      {c.pinned}
                    </td>
                    <td data-label="Workers">{workers.join(", ")}</td>
                    <td data-label="Passed, 1 worker" className="num">
                      {c.wrong_total > 0 && <WrongBadge n={c.wrong_total} />}
                      <span className="strong">
                        {r.passed}/{total}
                      </span>
                    </td>
                    <td data-label="Median spread" className="num">
                      {c.median_spread_pct === null ? "no timed runs" : `${c.median_spread_pct}%`}
                    </td>
                    <td className="ck-cmd">
                      <button type="button" className="more" aria-expanded={open} onClick={() => toggleCmd(c.id)}>
                        {open ? "Hide command" : "Command"}
                      </button>
                    </td>
                  </tr>
                  {open && (
                    <tr className="cmd-row">
                      <td colSpan={10}>
                        <code className="cmd">{c.command}</code>
                        <span className="cmd-version">{c.version_full}</span>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      {d.checkers.length > TOP && <MoreToggle open={showAll} onToggle={() => setShowAll((s) => !s)} label={`Show all ${d.checkers.length}`} />}

      {d.excluded.length > 0 && (
        <details className="excluded">
          <summary>{d.excluded.length} repositories left out</summary>
          <div className="excluded-grid">
            {d.excluded.map((e) => (
              <ExcludedItem key={e.id} e={e} />
            ))}
          </div>
        </details>
      )}
    </section>
  );
}
