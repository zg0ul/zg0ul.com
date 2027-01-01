import type { NextConfig } from "next";
import { DASHBOARD } from "./src/lib/case-studies";

const local = process.env.M02_LOCAL === "1";
// Classic is the primary site, so an ordinary build is indexable without extra
// settings. "future" and non-indexable previews have to be asked for by name.
const phase = process.env.PORTFOLIO_PHASE || "current";
const rc = local && process.env.M021_RC === "1";
if (rc && phase !== "current" && phase !== "future")
  throw new Error("A release check requires a current or future phase");
const dist =
  process.env.CLASSIC_DIST || (rc ? `.next-rc-${phase}` : ".next-m02");
const isDev = process.env.NODE_ENV !== "production";

// 'unsafe-inline' scripts are needed for Next's inline bootstrap without
// per-request nonces (nonces would force every page to render dynamically).
// Everything else is locked to this origin.
const csp = (framedBy: string) => [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://i.ytimg.com",
  "media-src 'self'",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "frame-src 'none'",
  `frame-ancestors ${framedBy}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isDev || local ? [] : ["upgrade-insecure-requests"]),
  "report-uri /api/security/csp-report",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp("'none'") },
  ...(local
    ? []
    : [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]),
  ...(["current", "future"].includes(phase)
    ? []
    : [{ key: "X-Robots-Tag", value: "noindex" }]),
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

const nextConfig: NextConfig = {
  ...(local
    ? {
        distDir: dist,
        typescript: {
          tsconfigPath: rc
            ? dist.replace(".next-", "tsconfig.") + ".json"
            : "tsconfig.classic.json",
        },
      }
    : { output: "standalone" as const }),
  experimental: { globalNotFound: true },
  env: {
    NEXT_PUBLIC_CLASSIC_LOCAL: local ? "1" : "0",
    // Compiled in, so the build and the server can't disagree.
    PORTFOLIO_PHASE: phase,
  },
  reactStrictMode: true,
  devIndicators: false,
  // Dev only: hosts allowed to load dev assets, e.g. a phone on the LAN
  // (DEV_ORIGINS=192.168.1.20 pnpm dev -H 0.0.0.0).
  allowedDevOrigins: process.env.DEV_ORIGINS?.split(",").filter(Boolean),
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Reusing the production image on a preview host must not expose a
      // second indexable copy. Keep public crawl access so bots see noindex.
      {
        source: "/:path*",
        has: [{ type: "host", value: "(?:staging|preview|new)\\.zg0ul\\.com" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      // Only the dashboard may frame a page, and only the draft preview.
      {
        source: "/((?!(?:ar/)?preview$).*)",
        headers: [{ key: "X-Frame-Options", value: "DENY" }],
      },
      {
        source: "/:locale(ar)?/preview",
        headers: [
          { key: "Content-Security-Policy", value: csp(DASHBOARD) },
          { key: "X-Robots-Tag", value: "noindex" },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [{ key: "Cache-Control", value: "no-store" }],
      },
      {
        source: "/api/admin/:path*",
        headers: [{ key: "Cache-Control", value: "no-store" }],
      },
    ];
  },
  // Development only: forward the visit counter to a local service, e.g.
  // INSIGHTS_DEV_URL=http://127.0.0.1:8790. In production Traefik routes /_i/*
  // before requests reach Next.
  async rewrites() {
    const insights = process.env.INSIGHTS_DEV_URL;
    return isDev && !local && insights
      ? [{ source: "/_i/:path*", destination: `${insights}/_i/:path*` }]
      : [];
  },
  async redirects() {
    // Awards moved into the About page.
    return [
      { source: "/awards", destination: "/about#awards", permanent: true },
      {
        source: "/ar/awards",
        destination: "/ar/about#awards",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
