import SiteNav from "@/components/site/SiteNav";
import SiteFooter from "@/components/site/SiteFooter";
import DitherField from "@/components/site/DitherField";
import MotionRuntime from "@/components/site/MotionRuntime";
import SmoothScroll from "@/components/site/SmoothScroll";
import JsonLd from "@/components/site/JsonLd";
import { siteGraph } from "@/lib/seo/jsonld";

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
    </>
  );
}
