import RootLayout from "./RootLayout";
import { city, cityRooms } from "@/lib/og/meta";
import SiteNav from "@/components/site/SiteNav";
import SiteFooter from "@/components/site/SiteFooter";
import DitherField from "@/components/site/DitherField";
import MotionRuntime from "@/components/site/MotionRuntime";
import SmoothScroll from "@/components/site/SmoothScroll";
import InsightsScript from "@/components/site/InsightsScript";
import JsonLd from "@/components/site/JsonLd";
import { siteGraph } from "@/lib/seo/jsonld";

export default function SiteLayout({
  children,
  ar,
}: Readonly<{
  ar: boolean;
  children: React.ReactNode;
}>) {
  return (
    <RootLayout ar={ar}>
      <JsonLd data={siteGraph(ar)} />
      <a
        href="#main"
        className="bg-neon text-background sr-only z-[110] rounded-full px-5 py-3 font-medium focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        {ar ? "انتقل إلى المحتوى" : "Skip to content"}
      </a>
      <DitherField />
      <SiteNav city={cityRooms ? city : null} />
      <main id="main" className="overflow-x-clip">
        {children}
      </main>
      <SiteFooter ar={ar} />
      <MotionRuntime />
      <SmoothScroll />
      <InsightsScript />
    </RootLayout>
  );
}
