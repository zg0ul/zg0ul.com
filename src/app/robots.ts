import type { MetadataRoute } from "next";

// Policy (decided 2026-12-04): every crawler may read the public site, including
// AI search bots (OAI-SearchBot, Claude-SearchBot, PerplexityBot) and AI training
// bots (GPTBot, ClaudeBot, Google-Extended, CCBot). Everything here is public by
// design; to opt out of training later, add a group per training bot with
// `disallow: "/"`. Search bots and Googlebot must stay allowed.
// /admin and /api are not content (admin also sends X-Robots-Tag: noindex).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
    sitemap:
      process.env.PORTFOLIO_PHASE === "current"
        ? "https://zg0ul.com/sitemap.xml"
        : undefined,
  };
}
