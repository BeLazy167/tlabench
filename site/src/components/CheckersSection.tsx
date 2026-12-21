import { Fragment, useState, type ReactNode } from "react";
import type { BenchData, Excluded } from "../types";
import { fmtStars, repoShort } from "../lib/data";
import { MoreToggle, SectionHead, Swatch } from "./ui";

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
  const list = showAll ? d.checkers : d.checkers.slice(0, TOP);
  // A licence that differs from its name gets a numbered note under the table, so every row stays short.
  const notes = [...new Set(list.map((c) => c.licence?.note).filter((n): n is string => !!n))];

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
        <table aria-label="Checkers: language, GitHub stars, licence, pinned version and command">
          <thead>
            <tr>
              <th scope="col">Checker</th>
              <th scope="col">Language</th>
              <th scope="col" className="num">
                Stars
              </th>
              <th scope="col">Licence</th>
              <th scope="col">Pinned version</th>
              <th scope="col">
                <span className="sr-only">Command</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {list.map((c) => {
              const open = openCmd.has(c.id);
              const note = c.licence?.note ? notes.indexOf(c.licence.note) + 1 : 0;
              return (
                <Fragment key={c.id}>
                  <tr>
                    <td className="ck-name" data-label="Checker">
                      <div className="ck-name-inner">
                        <Swatch color={c.color} />
                        <span>
                          <span className="checker-name">{c.name}</span>
                          <a className="repo-link" href={c.repo} target="_blank" rel="noreferrer">
                            {repoShort(c.repo)
                              .split("/")
                              .map((part, i) => (
                                <Fragment key={i}>
                                  {i > 0 && (
                                    <>
                                      /<wbr />
                                    </>
                                  )}
                                  {part}
                                </Fragment>
                              ))}
                          </a>
                        </span>
                      </div>
                    </td>
                    <td data-label="Language">
                      {c.language}
                      <span className="ck-sub">{c.engine}</span>
                    </td>
                    <td data-label="GitHub stars" className="num">
                      {c.stars === null ? "-" : fmtStars(c.stars)}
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
                      {note > 0 && (
                        <sup className="ck-mark">
                          <a href={`#licence-note-${note}`} aria-label={`Licence note ${note}`}>
                            {note}
                          </a>
                        </sup>
                      )}
                    </td>
                    <td data-label="Pinned version" className="ck-pinned">
                      {c.pinned}
                    </td>
                    <td className="ck-cmd">
                      <button type="button" className="more" aria-expanded={open} onClick={() => toggleCmd(c.id)}>
                        {open ? "Hide command" : "Command"}
                      </button>
                    </td>
                  </tr>
                  {open && (
                    <tr className="cmd-row">
                      <td colSpan={6}>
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
      {notes.length > 0 && (
        <ol className="ck-notes" aria-label="Licence notes">
          {notes.map((text, i) => (
            <li key={text} id={`licence-note-${i + 1}`}>
              <span className="ck-notes-who">{list.filter((c) => c.licence?.note === text).map((c) => c.name).join(", ")}:</span> {text}
            </li>
          ))}
        </ol>
      )}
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
