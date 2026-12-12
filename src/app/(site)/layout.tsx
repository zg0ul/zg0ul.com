import Script from "next/script";
import SiteNav from "@/components/site/SiteNav";
import SiteFooter from "@/components/site/SiteFooter";
import DitherField from "@/components/site/DitherField";
import MotionRuntime from "@/components/site/MotionRuntime";
import SmoothScroll from "@/components/site/SmoothScroll";
import JsonLd from "@/components/site/JsonLd";
import { siteGraph } from "@/lib/seo/jsonld";

// Insights (github.com/zg0ul/insights). In production Traefik sends /_i/* to
// the analytics service. In development it loads only when INSIGHTS_DEV_URL
// is set, and next.config.ts forwards /_i/* there.
const insights =
  process.env.NODE_ENV === "production" ||
  Boolean(process.env.INSIGHTS_DEV_URL);

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <JsonLd data={siteGraph()} />
      <a
        href="#main"
        className="bg-neon text-background sr-only z-[110] rounded-full px-5 py-3 font-medium focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Skip to content
      </a>
      <DitherField />
      <SiteNav />
      <main id="main" className="overflow-x-clip">
        {children}
      </main>
      <SiteFooter />
      <MotionRuntime />
      <SmoothScroll />
      {insights && <Script src="/_i/s.js" data-site="zg0ul.com" />}
    </>
  );
}
