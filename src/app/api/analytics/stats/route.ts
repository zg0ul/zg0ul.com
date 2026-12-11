/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  checkAdminAPIAuth,
  createUnauthorizedResponse,
} from "@/lib/admin-api-auth";

const DAY = 24 * 60 * 60 * 1000;
const PERIODS: Record<string, number> = {
  "24h": DAY,
  "7d": 7 * DAY,
  "30d": 30 * DAY,
  "90d": 90 * DAY,
  "1y": 365 * DAY,
};
// Supabase returns at most this many rows per request by default, so larger
// ranges are read page by page instead of being cut off silently.
const PAGE_SIZE = 1000;

type Supabase = ReturnType<typeof createAdminClient>;

async function readAll(
  supabase: Supabase,
  table: string,
  columns: string,
  from: Date,
  to: Date,
): Promise<any[]> {
  const rows: any[] = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data, error } = await supabase
      .from(table)
      .select(columns)
      .gte("created_at", from.toISOString())
      .lt("created_at", to.toISOString())
      .order("created_at", { ascending: true })
      .range(offset, offset + PAGE_SIZE - 1);
    if (error) throw new Error(`${table}: ${error.message}`);
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE_SIZE) return rows;
  }
}

/** Percentage change, or null when there is nothing to compare against. */
function change(current: number, previous: number | null) {
  if (previous === null || previous === 0) return null;
  return Math.round(((current - previous) / previous) * 10000) / 100;
}

function summarize(views: any[]) {
  const visitors = new Set(views.map((v) => v.visitor_id));
  const bounces = views.filter((v) => v.is_bounce).length;
  const durations = views
    .map((v) => v.duration)
    .filter((d): d is number => typeof d === "number" && d > 0);
  return {
    views: views.length,
    visitors,
    bounceRate: views.length > 0 ? (bounces / views.length) * 100 : 0,
    avgDuration:
      durations.length > 0
        ? durations.reduce((sum, d) => sum + d, 0) / durations.length
        : 0,
  };
}

export async function GET(request: NextRequest) {
  try {
    if (!(await checkAdminAPIAuth())) {
      return createUnauthorizedResponse();
    }

    const { searchParams } = new URL(request.url);
    const requested = searchParams.get("period") || "7d";
    const period =
      requested === "all" || requested in PERIODS ? requested : "7d";
    const supabase = createAdminClient();

    // The previous window is the same length and ends where this one starts.
    // "All time" has nothing before it, so it has no comparison.
    const endDate = new Date();
    const span = PERIODS[period];
    const startDate = span
      ? new Date(endDate.getTime() - span)
      : new Date("2020-01-01T00:00:00Z");
    const prevStartDate = span ? new Date(startDate.getTime() - span) : null;

    const [currentPageViews, previousPageViews, currentEvents, projectViews] =
      await Promise.all([
        readAll(supabase, "page_views", "*", startDate, endDate),
        prevStartDate
          ? readAll(
              supabase,
              "page_views",
              "visitor_id, is_bounce, duration",
              prevStartDate,
              startDate,
            )
          : Promise.resolve(null),
        readAll(supabase, "analytics_events", "*", startDate, endDate),
        readAll(supabase, "project_views", "*", startDate, endDate),
      ]);

    // Core metrics
    const current = summarize(currentPageViews);
    const previous = previousPageViews ? summarize(previousPageViews) : null;
    const totalViews = current.views;
    const uniqueVisitors = current.visitors.size;
    const bounceRate = current.bounceRate;
    const avgDuration = current.avgDuration;

    // Popular pages
    const pageStats = currentPageViews.reduce((acc: any, view) => {
      if (!acc[view.page_path]) {
        acc[view.page_path] = {
          views: 0,
          totalDuration: 0,
          validDurations: 0,
          bounces: 0,
        };
      }
      acc[view.page_path].views++;
      if (view.duration > 0) {
        acc[view.page_path].totalDuration += view.duration;
        acc[view.page_path].validDurations++;
      }
      if (view.is_bounce) acc[view.page_path].bounces++;
      return acc;
    }, {});

    const popularPages = Object.entries(pageStats)
      .map(([path, stats]: [string, any]) => ({
        path,
        views: stats.views,
        avgDuration:
          stats.validDurations > 0
            ? Math.round(stats.totalDuration / stats.validDurations)
            : 0,
        bounceRate: Math.round((stats.bounces / stats.views) * 100),
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 20);

    // Geography
    const countryStats = currentPageViews.reduce((acc: any, view) => {
      if (view.country) {
        if (!acc[view.country]) {
          acc[view.country] = {
            views: 0,
            visitors: new Set(),
            totalDuration: 0,
            validDurations: 0,
          };
        }
        acc[view.country].views++;
        acc[view.country].visitors.add(view.visitor_id);
        if (view.duration > 0) {
          acc[view.country].totalDuration += view.duration;
          acc[view.country].validDurations++;
        }
      }
      return acc;
    }, {});

    const topCountries = Object.entries(countryStats)
      .map(([country, stats]: [string, any]) => ({
        country,
        views: stats.views,
        visitors: stats.visitors.size,
        avgDuration:
          stats.validDurations > 0
            ? Math.round(stats.totalDuration / stats.validDurations)
            : 0,
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 10);

    const cityStats = currentPageViews.reduce((acc: any, view) => {
      if (view.city && view.country) {
        const key = `${view.city}, ${view.country}`;
        if (!acc[key]) {
          acc[key] = {
            city: view.city,
            country: view.country,
            views: 0,
            visitors: new Set(),
          };
        }
        acc[key].views++;
        acc[key].visitors.add(view.visitor_id);
      }
      return acc;
    }, {});

    const topCities = Object.values(cityStats)
      .map((stats: any) => ({
        city: stats.city,
        country: stats.country,
        views: stats.views,
        visitors: stats.visitors.size,
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 10);

    // Devices, browsers and operating systems
    const deviceStats = currentPageViews.reduce((acc: any, view) => {
      if (view.device_type) {
        if (!acc[view.device_type]) {
          acc[view.device_type] = {
            count: 0,
            totalDuration: 0,
            validDurations: 0,
          };
        }
        acc[view.device_type].count++;
        if (view.duration > 0) {
          acc[view.device_type].totalDuration += view.duration;
          acc[view.device_type].validDurations++;
        }
      }
      return acc;
    }, {});

    const totalDeviceViews = Object.values(deviceStats).reduce(
      (sum: number, stats: any) => sum + stats.count,
      0,
    );
    const deviceTypes = Object.entries(deviceStats)
      .map(([type, stats]: [string, any]) => ({
        type,
        count: stats.count,
        percentage:
          totalDeviceViews > 0
            ? Math.round((stats.count / totalDeviceViews) * 100)
            : 0,
        avgDuration:
          stats.validDurations > 0
            ? Math.round(stats.totalDuration / stats.validDurations)
            : 0,
      }))
      .sort((a, b) => b.count - a.count);

    const countBy = (key: "browser" | "os") => {
      const counts = currentPageViews.reduce((acc: any, view) => {
        if (view[key]) acc[view[key]] = (acc[view[key]] || 0) + 1;
        return acc;
      }, {});
      const total = Object.values(counts).reduce(
        (sum: number, n: any) => sum + n,
        0,
      );
      return Object.entries(counts)
        .map(([name, count]: [string, any]) => ({
          name,
          count,
          percentage: total > 0 ? Math.round((count / total) * 100) : 0,
        }))
        .sort((a, b) => b.count - a.count);
    };

    const browsers = countBy("browser")
      .slice(0, 10)
      .map(({ name, ...rest }) => ({ browser: name, ...rest }));
    const operatingSystems = countBy("os").map(({ name, ...rest }) => ({
      os: name,
      ...rest,
    }));

    // Referrers
    const referrerStats = currentPageViews.reduce((acc: any, view) => {
      if (view.referrer) {
        let source = view.referrer;
        try {
          source = new URL(view.referrer).hostname;
        } catch {
          // Keep the raw value when it isn't a URL.
        }
        if (!acc[source]) acc[source] = { views: 0, visitors: new Set() };
        acc[source].views++;
        acc[source].visitors.add(view.visitor_id);
      }
      return acc;
    }, {});

    const topReferrers = Object.entries(referrerStats)
      .map(([referrer, stats]: [string, any]) => ({
        referrer,
        views: stats.views,
        visitors: stats.visitors.size,
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 10);

    // UTM campaigns
    const utmStats = currentPageViews.reduce((acc: any, view) => {
      if (view.utm_campaign) {
        const key = `${view.utm_campaign}-${view.utm_source}-${view.utm_medium}`;
        if (!acc[key]) {
          acc[key] = {
            campaign: view.utm_campaign,
            source: view.utm_source || "unknown",
            medium: view.utm_medium || "unknown",
            views: 0,
          };
        }
        acc[key].views++;
      }
      return acc;
    }, {});

    const utmCampaigns = Object.values(utmStats)
      .sort((a: any, b: any) => b.views - a.views)
      .slice(0, 10);

    // Traffic source shares
    const share = (count: number) =>
      totalViews > 0 ? Math.round((count / totalViews) * 100) : 0;
    const referrerMatches = (v: any, hosts: string[]) =>
      Boolean(v.referrer) && hosts.some((h) => v.referrer.includes(h));
    const directTraffic = share(
      currentPageViews.filter((v) => !v.referrer).length,
    );
    const searchTraffic = share(
      currentPageViews.filter((v) =>
        referrerMatches(v, ["google.", "bing.", "yahoo.", "duckduckgo."]),
      ).length,
    );
    const socialTraffic = share(
      currentPageViews.filter((v) =>
        referrerMatches(v, [
          "facebook.",
          "twitter.",
          "linkedin.",
          "instagram.",
          "github.",
        ]),
      ).length,
    );

    // Hour and weekday, in UTC so the result doesn't depend on the server's time zone
    const hourlyStats = currentPageViews.reduce((acc: any, view) => {
      const hour = new Date(view.created_at).getUTCHours();
      if (!acc[hour]) acc[hour] = { views: 0, visitors: new Set() };
      acc[hour].views++;
      acc[hour].visitors.add(view.visitor_id);
      return acc;
    }, {});

    const hourlyData = Array.from({ length: 24 }, (_, hour) => ({
      hour,
      views: hourlyStats[hour]?.views || 0,
      visitors: hourlyStats[hour]?.visitors.size || 0,
    }));

    const dayNames = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    const weeklyStats = currentPageViews.reduce((acc: any, view) => {
      const day = dayNames[new Date(view.created_at).getUTCDay()];
      if (!acc[day]) acc[day] = { views: 0, visitors: new Set() };
      acc[day].views++;
      acc[day].visitors.add(view.visitor_id);
      return acc;
    }, {});

    const weeklyData = [...dayNames.slice(1), dayNames[0]].map((day) => ({
      day,
      views: weeklyStats[day]?.views || 0,
      visitors: weeklyStats[day]?.visitors.size || 0,
    }));

    // Projects
    const projectStats = projectViews.reduce((acc: any, view) => {
      if (!acc[view.project_slug]) {
        acc[view.project_slug] = {
          slug: view.project_slug,
          title: view.project_title,
          views: 0,
          visitors: new Set(),
        };
      }
      acc[view.project_slug].views++;
      acc[view.project_slug].visitors.add(view.visitor_id);
      return acc;
    }, {});

    const topProjects = Object.values(projectStats)
      .map((project: any) => ({
        slug: project.slug,
        title: project.title,
        views: project.views,
        uniqueVisitors: project.visitors.size,
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 10);

    // Daily chart
    const dailyStats = currentPageViews.reduce((acc: any, view) => {
      const date = view.created_at.split("T")[0];
      if (!acc[date]) {
        acc[date] = {
          views: 0,
          visitors: new Set(),
          bounces: 0,
          totalDuration: 0,
          validDurations: 0,
        };
      }
      acc[date].views++;
      acc[date].visitors.add(view.visitor_id);
      if (view.is_bounce) acc[date].bounces++;
      if (view.duration > 0) {
        acc[date].totalDuration += view.duration;
        acc[date].validDurations++;
      }
      return acc;
    }, {});

    const chartData = Object.entries(dailyStats)
      .map(([date, stats]: [string, any]) => ({
        date,
        views: stats.views,
        visitors: stats.visitors.size,
        bounceRate:
          stats.views > 0 ? Math.round((stats.bounces / stats.views) * 100) : 0,
        avgDuration:
          stats.validDurations > 0
            ? Math.round(stats.totalDuration / stats.validDurations)
            : 0,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Events
    const eventStats = currentEvents.reduce((acc: any, event) => {
      if (!acc[event.event_name]) {
        acc[event.event_name] = { count: 0, uniqueUsers: new Set() };
      }
      acc[event.event_name].count++;
      acc[event.event_name].uniqueUsers.add(event.visitor_id);
      return acc;
    }, {});

    const topEvents = Object.entries(eventStats)
      .map(([event, stats]: [string, any]) => ({
        event,
        count: stats.count,
        uniqueUsers: stats.uniqueUsers.size,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const downloadStats = currentEvents
      .filter((e) => e.event_name === "download")
      .reduce((acc: any, event) => {
        const fileName = event.properties?.file_name || "unknown";
        const fileType = event.properties?.file_type || "unknown";
        if (!acc[fileName])
          acc[fileName] = { fileName, fileType, downloads: 0 };
        acc[fileName].downloads++;
        return acc;
      }, {});

    const downloads = Object.values(downloadStats)
      .sort((a: any, b: any) => b.downloads - a.downloads)
      .slice(0, 10);

    const linkStats = currentEvents
      .filter((e) => e.event_name === "external_link_click")
      .reduce((acc: any, event) => {
        const url = event.properties?.url || "unknown";
        const domain = event.properties?.domain || "unknown";
        if (!acc[url]) acc[url] = { url, domain, clicks: 0 };
        acc[url].clicks++;
        return acc;
      }, {});

    const externalLinks = Object.values(linkStats)
      .sort((a: any, b: any) => b.clicks - a.clicks)
      .slice(0, 10);

    const formStats = currentEvents
      .filter((e) => e.event_name === "form_submission")
      .reduce((acc: any, event) => {
        const formName = event.properties?.form_name || "unknown";
        if (!acc[formName]) {
          acc[formName] = { form: formName, submissions: 0, successes: 0 };
        }
        acc[formName].submissions++;
        if (event.properties?.success) acc[formName].successes++;
        return acc;
      }, {});

    const formSubmissions = Object.values(formStats)
      .map((form: any) => ({
        form: form.form,
        submissions: form.submissions,
        successRate:
          form.submissions > 0
            ? Math.round((form.successes / form.submissions) * 100)
            : 0,
      }))
      .sort((a, b) => b.submissions - a.submissions);

    const totalEvents = currentEvents.length;
    const conversionEvents = currentEvents.filter((e) =>
      ["form_submission", "download", "external_link_click"].includes(
        e.event_name,
      ),
    ).length;
    const conversionRate =
      totalViews > 0 ? Math.round((conversionEvents / totalViews) * 100) : 0;

    // Returning = visitors in this period who were also seen in the previous one.
    // Unknown for "all time", which has no previous period.
    const returningVisitors = previous
      ? [...current.visitors].filter((id) => previous.visitors.has(id)).length
      : null;
    const returningVisitorRate =
      returningVisitors === null
        ? null
        : uniqueVisitors > 0
          ? Math.round((returningVisitors / uniqueVisitors) * 100)
          : 0;
    const newVsReturning =
      returningVisitors === null || returningVisitorRate === null
        ? []
        : [
            {
              type: "New" as const,
              count: uniqueVisitors - returningVisitors,
              percentage: 100 - returningVisitorRate,
            },
            {
              type: "Returning" as const,
              count: returningVisitors,
              percentage: returningVisitorRate,
            },
          ];

    const stats = {
      // Core metrics
      totalViews,
      uniqueVisitors,
      bounceRate: Math.round(bounceRate),
      avgDuration: Math.round(avgDuration),
      totalEvents,
      conversionRate,
      returningVisitorRate,

      // Change against the previous period; null when there is none to compare
      viewsChange: change(totalViews, previous?.views ?? null),
      visitorsChange: change(uniqueVisitors, previous?.visitors.size ?? null),
      bounceRateChange: change(bounceRate, previous?.bounceRate ?? null),
      durationChange: change(avgDuration, previous?.avgDuration ?? null),

      popularPages,
      topCountries,
      topCities,
      topReferrers,
      directTraffic,
      searchTraffic,
      socialTraffic,
      utmCampaigns,
      deviceTypes,
      browsers,
      operatingSystems,
      chartData,
      hourlyData,
      weeklyData,
      topProjects,
      newVsReturning,
      topEvents,
      downloads,
      externalLinks,
      formSubmissions,

      period,
      dateRange: {
        start: startDate.toISOString().split("T")[0],
        end: endDate.toISOString().split("T")[0],
      },
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error("Analytics stats error:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 },
    );
  }
}
