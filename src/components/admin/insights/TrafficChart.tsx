"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Point = { bucket: string; pageviews: number; visitors: number };
type Metric = "visitors" | "pageviews";

const METRICS: Record<Metric, string> = {
  visitors: "Visitors",
  pageviews: "Pageviews",
};

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

// Buckets arrive as "YYYY-MM-DDTHH:MI" wall-clock times in the report's zone,
// so they are formatted from the text, never through the browser's zone.
function label(bucket: string, unit: "hour" | "day", long = false) {
  const month = MONTHS[Number(bucket.slice(5, 7)) - 1] ?? "";
  const day = Number(bucket.slice(8, 10));
  const time = bucket.slice(11, 16);
  if (unit === "hour") return long ? `${month} ${day}, ${time}` : time;
  return `${month} ${day}`;
}

const number = new Intl.NumberFormat("en");

/**
 * One series at a time in the brand green, switched with the tabs above it.
 * Visitors and pageviews differ in scale, so they never share an axis.
 */
export default function TrafficChart({
  series,
  unit,
}: {
  series: Point[];
  unit: "hour" | "day";
}) {
  const [metric, setMetric] = useState<Metric>("visitors");
  const total = series.reduce((sum, p) => sum + p[metric], 0);
  const empty = total === 0;

  return (
    <div className="p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Chart metric"
          className="border-line bg-surface-2 inline-flex rounded-full border p-1"
        >
          {(Object.keys(METRICS) as Metric[]).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={metric === m}
              onClick={() => setMetric(m)}
              className="text-dim hover:text-foreground aria-selected:bg-surface-3 aria-selected:text-foreground min-h-9 rounded-full px-4 text-sm transition-colors"
            >
              {METRICS[m]}
            </button>
          ))}
        </div>
        <p className="text-faint text-sm">
          {unit === "hour" ? "Per hour" : "Per day"}
          {metric === "visitors" &&
            ". A visitor is counted once in each bar they appear in"}
        </p>
      </div>

      <div className="h-64 sm:h-72">
        {empty ? (
          <div className="border-line text-dim flex h-full items-center justify-center rounded-2xl border border-dashed text-sm">
            No {METRICS[metric].toLowerCase()} in this period yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={series}
              margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
            >
              <defs>
                <linearGradient id="insights-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#74c56b" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#74c56b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                vertical={false}
                stroke="rgb(244 245 242 / 0.08)"
              />
              <XAxis
                dataKey="bucket"
                tickFormatter={(b: string) => label(b, unit)}
                tick={{ fill: "#8f928c", fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke: "rgb(244 245 242 / 0.16)" }}
                minTickGap={24}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "#8f928c", fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                width={40}
              />
              <Tooltip
                cursor={{ stroke: "rgb(244 245 242 / 0.24)" }}
                content={({ active, payload }) => {
                  const point = payload?.[0]?.payload as Point | undefined;
                  if (!active || !point) return null;
                  return (
                    <div className="border-line-strong bg-surface-3 rounded-xl border px-3 py-2 text-sm shadow-lg">
                      <p className="text-faint">
                        {label(point.bucket, unit, true)}
                      </p>
                      <p className="text-foreground tabular-nums">
                        {number.format(point[metric])}{" "}
                        <span className="text-dim">
                          {METRICS[metric].toLowerCase()}
                        </span>
                      </p>
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey={metric}
                stroke="#74c56b"
                strokeWidth={2}
                fill="url(#insights-fill)"
                activeDot={{ r: 4, stroke: "#0e1015", strokeWidth: 2 }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      <details className="mt-4">
        <summary className="text-dim hover:text-foreground cursor-pointer text-sm">
          Show as a table
        </summary>
        <div className="mt-3 max-h-72 overflow-auto">
          <table className="w-full text-sm">
            <thead className="text-faint text-left">
              <tr>
                <th className="py-1 font-normal">
                  {unit === "hour" ? "Hour" : "Day"}
                </th>
                <th className="py-1 text-right font-normal">Visitors</th>
                <th className="py-1 text-right font-normal">Pageviews</th>
              </tr>
            </thead>
            <tbody className="text-body tabular-nums">
              {series.map((p) => (
                <tr key={p.bucket} className="border-line border-t">
                  <td className="py-1">{label(p.bucket, unit, true)}</td>
                  <td className="py-1 text-right">
                    {number.format(p.visitors)}
                  </td>
                  <td className="py-1 text-right">
                    {number.format(p.pageviews)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
