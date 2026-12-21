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

/** "Show all N ▾" link-style toggle. */
export function MoreToggle({ open, onToggle, label }: { open: boolean; onToggle: () => void; label: string }) {
  return (
    <button type="button" className="more" aria-expanded={open} onClick={onToggle}>
      {open ? "Show fewer" : label}
      <span className={`caret${open ? " is-open" : ""}`} aria-hidden="true">
        ▾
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
