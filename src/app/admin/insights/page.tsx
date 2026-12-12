import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { BentoCard } from "@/components/ui/bento-card";
import Breakdown, {
  type BreakdownRow,
} from "@/components/admin/insights/Breakdown";
import TrafficChart from "@/components/admin/insights/TrafficChart";
import { checkAdminAuth } from "@/lib/admin-auth";
import {
  PERIODS,
  getStats,
  insightsConfigured,
  insightsTimeZone,
  isPeriod,
  listSites,
  type InsightsStats,
  type InsightsSummary,
  type Period,
} from "@/lib/insights";

export const metadata: Metadata = {
  title: "Insights - Admin Dashboard",
};

const number = new Intl.NumberFormat("en");
const regions = new Intl.DisplayNames(["en"], { type: "region" });

function duration(ms: number | null) {
  if (ms === null) return "–";
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
}

function percent(ratio: number | null) {
  return ratio === null ? "–" : `${Math.round(ratio * 100)}%`;
}

function country(code: string) {
  if (!/^[A-Z]{2}$/.test(code)) return code;
  try {
    return regions.of(code) ?? code;
  } catch {
    return code;
  }
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function InsightsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await checkAdminAuth();
  const query = await searchParams;
  const asked = first(query.period);
  const period: Period = isPeriod(asked) ? asked : "7d";

  if (!insightsConfigured()) {
    return (
      <Shell>
        <Notice title="Not connected yet.">
          Set <code>INSIGHTS_API_URL</code> and{" "}
          <code>INSIGHTS_STATS_TOKEN</code> on the server, then reload. The
          token is the service&apos;s <code>STATS_TOKEN</code>.
        </Notice>
      </Shell>
    );
  }

  const sites = await listSites();
  if (!sites.ok) {
    return (
      <Shell>
        <Notice title="Insights is unavailable.">
          Couldn&apos;t load the site list: {sites.reason}.
        </Notice>
      </Shell>
    );
  }
  if (sites.data.length === 0) {
    return (
      <Shell>
        <Notice title="No sites yet.">
          Register one with{" "}
          <code>pnpm site add &lt;id&gt; &quot;Name&quot; &lt;host...&gt;</code>{" "}
          in the insights service.
        </Notice>
      </Shell>
    );
  }

  const askedSite = first(query.site);
  const site =
    sites.data.find((s) => s.id === askedSite) ??
    sites.data.find((s) => s.id === "zg0ul.com") ??
    sites.data[0]!;
  const stats = await getStats(site.id, period);
  const href = (next: { site?: string; period?: Period }) =>
    `/admin/insights?${new URLSearchParams({
      site: next.site ?? site.id,
      period: next.period ?? period,
    }).toString()}`;

  return (
    <Shell>
      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {sites.data.length > 1 ? (
          <Pills
            label="Site"
            items={sites.data.map((s) => ({
              key: s.id,
              label: s.name,
              href: href({ site: s.id }),
              current: s.id === site.id,
            }))}
          />
        ) : (
          <p className="text-body">{site.name}</p>
        )}
        <Pills
          label="Period"
          items={(Object.keys(PERIODS) as Period[]).map((p) => ({
            key: p,
            label: PERIODS[p].replace("Last ", ""),
            short: p,
            href: href({ period: p }),
            current: p === period,
          }))}
        />
      </div>

      {stats.ok ? (
        <Report stats={stats.data} period={period} />
      ) : (
        <Notice title="Couldn't load the numbers.">
          {stats.reason[0]!.toUpperCase() + stats.reason.slice(1)}. Try again in
          a moment.
        </Notice>
      )}
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="font-display text-foreground mb-1 text-4xl font-bold tracking-[-0.04em]">
          Insights
        </h1>
        <p className="text-dim mb-8">
          Cookieless visits, crawlers removed. Times are in {insightsTimeZone()}
          .
        </p>
        {children}
      </div>
    </main>
  );
}

function Notice({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <BentoCard className="p-6">
      <p className="text-foreground mb-1 font-semibold">{title}</p>
      <p className="text-dim text-sm">{children}</p>
    </BentoCard>
  );
}

function Pills({
  label,
  items,
}: {
  label: string;
  items: {
    key: string;
    label: string;
    /** Shown instead of the label on narrow screens. */
    short?: string;
    href: string;
    current: boolean;
  }[];
}) {
  return (
    <nav
      aria-label={label}
      className="border-line bg-surface flex w-fit max-w-full overflow-x-auto rounded-full border p-1"
    >
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          aria-current={item.current ? "page" : undefined}
          className="text-dim hover:text-foreground aria-[current=page]:bg-surface-3 aria-[current=page]:text-foreground inline-flex min-h-9 items-center rounded-full px-4 text-sm whitespace-nowrap transition-colors"
        >
          {item.short ? (
            <>
              <span className="sm:hidden">{item.short}</span>
              <span className="hidden sm:inline">{item.label}</span>
            </>
          ) : (
            item.label
          )}
        </Link>
      ))}
    </nav>
  );
}

type Tile = {
  label: string;
  value: string;
  /** Change against the previous period, as text, and whether up is good. */
  change: { text: string; direction: "up" | "down" | "flat" } | null;
};

function relativeChange(now: number, before: number): Tile["change"] {
  if (before === 0) return null;
  const ratio = (now - before) / before;
  const rounded = Math.round(ratio * 100);
  return {
    text: `${rounded > 0 ? "+" : ""}${rounded}%`,
    direction: rounded > 0 ? "up" : rounded < 0 ? "down" : "flat",
  };
}

function pointChange(
  now: number | null,
  before: number | null,
): Tile["change"] {
  if (now === null || before === null) return null;
  const points = Math.round((now - before) * 100);
  return {
    text: `${points > 0 ? "+" : ""}${points} pts`,
    direction: points > 0 ? "up" : points < 0 ? "down" : "flat",
  };
}

function tiles(now: InsightsSummary, before: InsightsSummary): Tile[] {
  return [
    {
      label: "Visitors",
      value: number.format(now.visitors),
      change: relativeChange(now.visitors, before.visitors),
    },
    {
      label: "Visits",
      value: number.format(now.visits),
      change: relativeChange(now.visits, before.visits),
    },
    {
      label: "Pageviews",
      value: number.format(now.pageviews),
      change: relativeChange(now.pageviews, before.pageviews),
    },
    {
      label: "Bounce rate",
      value: percent(now.bounceRate),
      change: pointChange(now.bounceRate, before.bounceRate),
    },
    {
      label: "Typical visit",
      value: duration(now.medianVisitMs),
      change:
        now.medianVisitMs !== null && before.medianVisitMs !== null
          ? relativeChange(now.medianVisitMs, before.medianVisitMs)
          : null,
    },
    {
      label: "Pages per visit",
      value: now.pagesPerVisit === null ? "–" : now.pagesPerVisit.toFixed(1),
      change:
        now.pagesPerVisit !== null && before.pagesPerVisit !== null
          ? relativeChange(now.pagesPerVisit, before.pagesPerVisit)
          : null,
    },
  ];
}

const ARROWS = { up: ArrowUpRight, down: ArrowDownRight, flat: Minus };

function Report({ stats, period }: { stats: InsightsStats; period: Period }) {
  const propsByEvent = Map.groupBy(stats.eventProps, (p) => p.name);
  const sum = stats.summary;
  const previousLabel = PERIODS[period].replace("Last ", "");

  const pages: BreakdownRow[] = stats.pages.map((p) => ({
    key: p.path,
    label: p.path,
    value: p.visitors,
    extra: [number.format(p.pageviews), duration(p.medianMs)],
  }));
  const entries: BreakdownRow[] = stats.entries.map((e) => ({
    key: e.path,
    label: e.path,
    value: e.visits,
    extra: [percent(e.visits > 0 ? e.bounces / e.visits : null)],
  }));
  const sources: BreakdownRow[] = stats.sources.map((s) => ({
    key: s.name,
    label: s.name === "(direct)" ? "Direct or unknown" : s.name,
    value: s.visits,
  }));
  const simple = (
    rows: { name: string; visitors: number }[],
    name = (n: string) => n,
  ) =>
    rows.map((r) => ({ key: r.name, label: name(r.name), value: r.visitors }));
  const events: BreakdownRow[] = stats.events.map((e) => {
    const props = propsByEvent.get(e.name) ?? [];
    return {
      key: e.name,
      label: e.name,
      value: e.count,
      extra: [number.format(e.visitors)],
      sub: props.slice(0, 6).map((p) => ({
        key: `${p.key}=${p.value}`,
        label: (
          <>
            {p.key}: <span className="text-dim">{p.value}</span>
          </>
        ),
        value: p.count,
      })),
    };
  });

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {tiles(sum, stats.previous).map((tile) => {
          const Arrow = tile.change ? ARROWS[tile.change.direction] : null;
          return (
            <BentoCard key={tile.label} className="gap-1 p-5">
              <p className="text-dim text-sm">{tile.label}</p>
              <p className="font-display text-foreground text-3xl font-bold tracking-[-0.03em] tabular-nums">
                {tile.value}
              </p>
              <p className="text-faint flex items-center gap-1 text-xs tabular-nums">
                {tile.change && Arrow ? (
                  <>
                    <Arrow className="size-3.5" aria-hidden="true" />
                    {tile.change.text}
                    <span>
                      vs previous
                      <span className="sr-only"> {previousLabel}</span>
                    </span>
                  </>
                ) : (
                  <>No earlier data</>
                )}
              </p>
            </BentoCard>
          );
        })}
      </div>

      <BentoCard>
        <TrafficChart series={stats.series} unit={stats.bucket} />
      </BentoCard>

      <div className="grid gap-4 lg:grid-cols-2">
        <Breakdown
          title="Pages"
          columns={["Visitors", "Views", "Time"]}
          rows={pages}
        />
        <Breakdown title="Sources" columns={["Visits"]} rows={sources} />
        <Breakdown
          title="Entry pages"
          columns={["Visits", "Bounce"]}
          rows={entries}
        />
        <Breakdown
          title="Countries"
          columns={["Visitors"]}
          rows={simple(stats.countries, country)}
        />
        <Breakdown
          title="Devices"
          columns={["Visitors"]}
          rows={simple(stats.devices, (d) => d[0]!.toUpperCase() + d.slice(1))}
        />
        <Breakdown
          title="Browsers"
          columns={["Visitors"]}
          rows={simple(stats.browsers)}
        />
        <Breakdown
          title="Operating systems"
          columns={["Visitors"]}
          rows={simple(stats.os)}
        />
        <Breakdown
          title="Events"
          columns={["Count", "Visitors"]}
          rows={events}
          empty="No clicks on outbound links, downloads or named events yet."
        />
      </div>

      <details className="text-dim mt-2 text-sm">
        <summary className="hover:text-foreground cursor-pointer">
          How these are counted
        </summary>
        <ul className="mt-3 grid max-w-3xl gap-1.5">
          <li>
            <span className="text-body">Visitor:</span> the same browser on the
            same network in the same calendar month. Codes reset monthly, so a
            range across two months counts a returning person once per month.
          </li>
          <li>
            <span className="text-body">Visit:</span> a visitor&apos;s pageviews
            with no gap longer than 30 minutes.
          </li>
          <li>
            <span className="text-body">Bounce:</span> a visit with one pageview
            and under 10 seconds on screen.
          </li>
          <li>
            <span className="text-body">Time:</span> the median time a page was
            visible and in use. It stops after 2 minutes without input.
          </li>
          <li>
            <span className="text-body">Not counted:</span> crawlers, browsers
            that send Global Privacy Control or Do Not Track, and your own
            visits after opening the site once with{" "}
            <code>?insights-ignore=1</code>.
          </li>
        </ul>
      </details>
      <p className="text-faint text-xs">
        <a
          href="https://db-ip.com"
          target="_blank"
          rel="noreferrer"
          className="hover:text-foreground underline underline-offset-2"
        >
          IP Geolocation by DB-IP
        </a>
      </p>
    </div>
  );
}
