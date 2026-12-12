import Link from "next/link";
import type { ReactNode } from "react";

export type StatItem = {
  label: ReactNode;
  value: ReactNode;
  note?: ReactNode;
  /** Makes the whole cell clickable (stretched link on the value). */
  href?: string;
  icon?: ReactNode;
  /** Dark scoreboard cell for the one number that matters most. */
  highlight?: boolean;
};

const COLS = {
  2: "grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
  4: "grid-cols-2 lg:grid-cols-4",
} as const;

/**
 * One panel instead of many separate boxes: a scoreboard-style card with an
 * accent rail, hairline dividers and large tabular numbers.
 */
export function StatPanel({ items, cols = 4, text = false, className = "", label }: {
  items: StatItem[];
  cols?: keyof typeof COLS;
  /** Use for names and places rather than numbers: smaller value type. */
  text?: boolean;
  className?: string;
  label?: string;
}) {
  // 3 columns and one cell short of a full row: let a highlighted first cell
  // span two rows so the grid has no empty hole.
  const tall = cols === 3 && items.length % 3 === 2 && !!items[0]?.highlight;
  return (
    <div className={`stat-panel ${text ? "stat-panel-text" : ""} ${className}`}>
      <dl aria-label={label} className={`grid ${COLS[cols]} -mb-px -mr-px`}>
        {items.map((it, i) => (
          <div key={i} className={`stat-cell ${it.highlight ? "stat-cell-hl" : ""} ${it.href ? "stat-cell-link" : ""} ${tall && i === 0 ? "stat-cell-tall" : ""}`}>
            <dt className="stat-label">{it.icon}{it.label}</dt>
            <dd className="stat-value">
              {it.href ? <Link href={it.href} className="after:absolute after:inset-0 after:content-['']">{it.value}</Link> : it.value}
            </dd>
            {it.note && <dd className="stat-note">{it.note}</dd>}
          </div>
        ))}
      </dl>
    </div>
  );
}
