import type { NextConfig } from "next";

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
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
  "report-uri /api/security/csp-report",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

const nextConfig: NextConfig = {
  output: "standalone",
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
  // Development only: forward the Insights script and events to a local
  // analytics service (INSIGHTS_DEV_URL=http://127.0.0.1:8790). Production
  // routes /_i/* to the service in Traefik, before requests reach Next.
  async rewrites() {
    const insights = process.env.INSIGHTS_DEV_URL;
    return isDev && insights
      ? [{ source: "/_i/:path*", destination: `${insights}/_i/:path*` }]
      : [];
  },
  async redirects() {
    // Awards moved into the About page.
    return [
      { source: "/awards", destination: "/about#awards", permanent: true },
    ];
  },
  images: {
    // Only optimize images from our own Supabase storage. (SVGs in /public
    // skip the optimizer automatically, so dangerouslyAllowSVG isn't needed.)
    remotePatterns: [{ protocol: "https", hostname: supabaseHost }],
  },
};

export default nextConfig;
