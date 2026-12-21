import type { ReactNode } from "react";

export function Swatch({ color }: { color: string }) {
  return <span className="swatch" style={{ background: color }} aria-hidden="true" />;
}

export function Check({
  label,
  checked,
  onChange,
  disabled,
  title,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  title?: string;
}) {
  return (
    <label className={`check${disabled ? " is-disabled" : ""}`} title={title}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className="check-box" aria-hidden="true" />
      {label}
    </label>
  );
}

export function Pill({
  active,
  onClick,
  children,
  count,
  mono,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  count?: number;
  mono?: boolean;
}) {
  return (
    <button
      type="button"
      className={`pill${active ? " is-active" : ""}${mono ? " pill-mono" : ""}`}
      aria-pressed={active}
      onClick={onClick}
    >
      {children}
      {count !== undefined && <span className="pill-count">{count}</span>}
    </button>
  );
}

/** Downward chevron for disclosure toggles. It rotates when its toggle is open. */
export function CaretIcon() {
  return (
    <svg viewBox="0 0 10 10" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3.5 5 6.5 8 3.5" />
    </svg>
  );
}

/** Five-point star outline that marks the fastest checker with every model right. */
export function StarIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M8 1.8 9.9 5.9l4.4.5-3.3 3 .9 4.4L8 11.6l-3.9 2.2.9-4.4-3.3-3 4.4-.5z" />
    </svg>
  );
}

/** "Show all N" link-style toggle with a chevron. */
export function MoreToggle({ open, onToggle, label }: { open: boolean; onToggle: () => void; label: string }) {
  return (
    <button type="button" className="more" aria-expanded={open} onClick={onToggle}>
      {open ? "Show fewer" : label}
      <span className={`caret${open ? " is-open" : ""}`} aria-hidden="true">
        <CaretIcon />
      </span>
    </button>
  );
}

export function SectionHead({ id, title, lede }: { id: string; title: string; lede?: ReactNode }) {
  return (
    <header className="section-head">
      <h2 id={`${id}-title`}>{title}</h2>
      {lede && <p className="lede">{lede}</p>}
    </header>
  );
}

export function WrongBadge({ n }: { n: number }) {
  return <span className="wrong-badge">{n} wrong</span>;
}

/**
 * One line of TLA+ that states a rule of the benchmark, with the same rule in plain words for a
 * screen reader. The name before == is set darker, as a definition.
 */
export function TlaRule({ name, body, words }: { name: string; body: string; words: string }) {
  return (
    <p className="tla-rule">
      <span className="sr-only">{words}</span>
      <code aria-hidden="true">
        <span className="tla-def">{name}</span> == {body}
      </code>
    </p>
  );
}
