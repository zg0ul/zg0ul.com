import type { NextConfig } from "next";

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
const supabaseHost = new URL(
  process.env.NEXT_PUBLIC_SUPABASE_URL ??
    "https://pmerpfdlvkhayhritnhy.supabase.co",
).host;

// 'unsafe-inline' scripts are needed for Next's inline bootstrap without
// per-request nonces (nonces would force every page to render dynamically).
// Everything else is locked to this origin plus Supabase storage.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://${supabaseHost} https://i.ytimg.com`,
  `media-src 'self' https://${supabaseHost}`,
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isDev || local ? [] : ["upgrade-insecure-requests"]),
  "report-uri /api/security/csp-report",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  ...(local
    ? []
    : [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]),
  ...(["current", "future"].includes(phase)
    ? []
    : [{ key: "X-Robots-Tag", value: "noindex" }]),
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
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
  images: {
    // Only optimize images from our own Supabase storage. (SVGs in /public
    // skip the optimizer automatically, so dangerouslyAllowSVG isn't needed.)
    remotePatterns: local
      ? []
      : [{ protocol: "https", hostname: supabaseHost }],
  },
};

export default nextConfig;
