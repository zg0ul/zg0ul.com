import type { ReactNode } from "react";
import { BentoCard } from "@/components/ui/bento-card";

export interface BreakdownRow {
  key: string;
  label: ReactNode;
  /** Sets the bar length; also the first number column. */
  value: number;
  /** Extra number columns after the main one, already formatted. */
  extra?: ReactNode[];
  /** Smaller lines under the row, such as event properties. */
  sub?: { key: string; label: ReactNode; value: number }[];
}

const number = new Intl.NumberFormat("en");
const SHOWN = 8;

function Rows({ rows, max }: { rows: BreakdownRow[]; max: number }) {
  return rows.map((row) => (
    <li key={row.key}>
      <div className="relative flex min-h-9 items-center gap-3 px-2 text-sm">
        <span
          aria-hidden="true"
          className="bg-neon/12 absolute inset-y-1 left-0 rounded-md"
          style={{ width: `${max > 0 ? (row.value / max) * 100 : 0}%` }}
        />
        <span className="text-body relative min-w-0 flex-1 truncate">
          {row.label}
        </span>
        <span className="text-foreground relative w-14 text-right tabular-nums">
          {number.format(row.value)}
        </span>
        {row.extra?.map((cell, i) => (
          <span
            key={i}
            className="text-dim relative w-16 text-right tabular-nums"
          >
            {cell}
          </span>
        ))}
      </div>
      {row.sub && row.sub.length > 0 && (
        <ul className="text-faint mb-1 grid text-xs">
          {row.sub.map((line) => (
            <li key={line.key} className="flex min-h-6 items-center gap-3 px-2">
              <span className="min-w-0 flex-1 truncate pl-3">{line.label}</span>
              <span className="w-14 text-right tabular-nums">
                {number.format(line.value)}
              </span>
              {row.extra?.map((_, i) => (
                <span key={i} className="w-16" />
              ))}
            </li>
          ))}
        </ul>
      )}
    </li>
  ));
}

/** A ranked list with a bar behind each row, top rows first. */
export default function Breakdown({
  title,
  columns,
  rows,
  empty = "Nothing yet.",
}: {
  title: string;
  /** Header for the main number, then one per extra column. */
  columns: string[];
  rows: BreakdownRow[];
  empty?: string;
}) {
  const max = rows.reduce((m, r) => Math.max(m, r.value), 0);
  const [main, ...extra] = columns;
  return (
    <BentoCard className="content-start p-5">
      <div className="text-faint mb-2 flex items-baseline gap-3 px-2 text-xs">
        <h2 className="text-foreground flex-1 text-base font-semibold">
          {title}
        </h2>
        <span className="w-14 text-right">{main}</span>
        {extra.map((c) => (
          <span key={c} className="w-16 text-right">
            {c}
          </span>
        ))}
      </div>
      {rows.length === 0 ? (
        <p className="text-dim px-2 py-3 text-sm">{empty}</p>
      ) : (
        <>
          <ul className="grid gap-0.5">
            <Rows rows={rows.slice(0, SHOWN)} max={max} />
          </ul>
          {rows.length > SHOWN && (
            <details className="mt-1">
              <summary className="text-dim hover:text-foreground cursor-pointer px-2 py-1 text-sm">
                {rows.length - SHOWN} more
              </summary>
              <ul className="grid gap-0.5">
                <Rows rows={rows.slice(SHOWN)} max={max} />
              </ul>
            </details>
          )}
        </>
      )}
    </BentoCard>
  );
}
