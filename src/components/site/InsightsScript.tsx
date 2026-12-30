import Script from "next/script";

// Counts visits, clicks, devices and places without cookies, for the private
// dashboard (github.com/zg0ul/insights). In production Traefik sends /_i/* to
// the service. In development it loads only when INSIGHTS_DEV_URL is set, and
// next.config.ts forwards /_i/* there. data-clicks records every link and
// button by its visible label, never what a visitor types.
const enabled =
  process.env.M02_LOCAL !== "1" &&
  (process.env.NODE_ENV === "production" ||
    Boolean(process.env.INSIGHTS_DEV_URL));

export default function InsightsScript() {
  return enabled ? (
    <Script src="/_i/s.js" data-site="zg0ul.com" data-clicks="" />
  ) : null;
}
