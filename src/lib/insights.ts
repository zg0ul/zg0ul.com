// Server-only client for the Insights stats API (github.com/zg0ul/insights).
// INSIGHTS_API_URL and INSIGHTS_STATS_TOKEN have no NEXT_PUBLIC_ prefix, so
// they never reach the browser. Import this from server components only.

export interface InsightsSite {
  id: string;
  name: string;
}

export interface InsightsSummary {
  pageviews: number;
  visitors: number;
  visits: number;
  bounces: number;
  bounceRate: number | null;
  pagesPerVisit: number | null;
  medianVisitMs: number | null;
}

export interface InsightsBreakdown {
  name: string;
  visitors: number;
}

export interface InsightsStats {
  site: string;
  from: string;
  to: string;
  tz: string;
  bucket: "hour" | "day";
  summary: InsightsSummary;
  previous: InsightsSummary;
  series: { bucket: string; pageviews: number; visitors: number }[];
  pages: {
    path: string;
    pageviews: number;
    visitors: number;
    medianMs: number;
  }[];
  entries: { path: string; visits: number; bounces: number }[];
  sources: { name: string; visits: number }[];
  countries: InsightsBreakdown[];
  devices: InsightsBreakdown[];
  browsers: InsightsBreakdown[];
  os: InsightsBreakdown[];
  events: { name: string; count: number; visitors: number }[];
  eventProps: { name: string; key: string; value: string; count: number }[];
}

export type InsightsResult<T> =
  { ok: true; data: T } | { ok: false; reason: string };

export const PERIODS = {
  "24h": "Last 24 hours",
  "7d": "Last 7 days",
  "30d": "Last 30 days",
  "90d": "Last 90 days",
  "12m": "Last 12 months",
} as const;

export type Period = keyof typeof PERIODS;

export function isPeriod(value: unknown): value is Period {
  return typeof value === "string" && Object.hasOwn(PERIODS, value);
}

/** Time zone for day boundaries and chart labels. */
export function insightsTimeZone(): string {
  const tz = process.env.INSIGHTS_TIME_ZONE;
  if (tz) {
    try {
      new Intl.DateTimeFormat("en", { timeZone: tz });
      return tz;
    } catch {
      // Unknown zone: fall through to the default.
    }
  }
  return "Asia/Amman";
}

export function insightsConfigured(): boolean {
  return Boolean(
    process.env.INSIGHTS_API_URL && process.env.INSIGHTS_STATS_TOKEN,
  );
}

async function call<T>(path: string): Promise<InsightsResult<T>> {
  const base = process.env.INSIGHTS_API_URL;
  const token = process.env.INSIGHTS_STATS_TOKEN;
  if (!base || !token) return { ok: false, reason: "not configured" };
  try {
    const res = await fetch(new URL(`/api/v1${path}`, base), {
      headers: { authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      return {
        ok: false,
        reason: `the service answered ${res.status}${body?.error ? ` (${body.error})` : ""}`,
      };
    }
    return { ok: true, data: (await res.json()) as T };
  } catch (error) {
    const timedOut =
      error instanceof DOMException && error.name === "TimeoutError";
    return {
      ok: false,
      reason: timedOut
        ? "the service took longer than 8 seconds"
        : "the service can't be reached",
    };
  }
}

export async function listSites(): Promise<InsightsResult<InsightsSite[]>> {
  const res = await call<{ sites: InsightsSite[] }>("/sites");
  return res.ok ? { ok: true, data: res.data.sites } : res;
}

export function getStats(
  site: string,
  period: Period,
  now = new Date(),
): Promise<InsightsResult<InsightsStats>> {
  const tz = insightsTimeZone();
  const { from, to } = periodRange(period, now, tz);
  const query = new URLSearchParams({
    site,
    from: from.toISOString(),
    to: to.toISOString(),
    tz,
  });
  return call<InsightsStats>(`/stats?${query.toString()}`);
}

/**
 * "24h" is a rolling window. The others start at midnight in `tz`, so the
 * first day on the chart is a whole day: 7d is today plus the 6 days before.
 */
export function periodRange(
  period: Period,
  now: Date,
  tz: string,
): { from: Date; to: Date } {
  if (period === "24h") {
    return { from: new Date(now.getTime() - 86_400_000), to: now };
  }
  const days = { "7d": 7, "30d": 30, "90d": 90, "12m": 365 }[period];
  const today = zonedParts(now.getTime(), tz);
  return {
    from: zonedMidnight(today.year, today.month, today.day - (days - 1), tz),
    to: now,
  };
}

function zonedParts(at: number, tz: string) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    })
      .formatToParts(at)
      .map((p) => [p.type, Number(p.value)]),
  ) as Record<"year" | "month" | "day" | "hour" | "minute" | "second", number>;
  return parts;
}

/** Milliseconds `tz` is ahead of UTC at the instant `at`. */
function zoneOffset(at: number, tz: string): number {
  const p = zonedParts(at, tz);
  const asUtc = Date.UTC(
    p.year,
    p.month - 1,
    p.day,
    p.hour,
    p.minute,
    p.second,
  );
  return asUtc - Math.floor(at / 1000) * 1000;
}

/** The instant of midnight on a calendar day in `tz` (day may overflow). */
function zonedMidnight(year: number, month: number, day: number, tz: string) {
  const wall = Date.UTC(year, month - 1, day);
  // Twice, so a DST change between the guess and the answer is accounted for.
  const first = wall - zoneOffset(wall, tz);
  return new Date(wall - zoneOffset(first, tz));
}
