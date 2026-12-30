import RootLayout from "./RootLayout";
import DitherField from "@/components/site/DitherField";
import InsightsScript from "@/components/site/InsightsScript";
import JsonLd from "@/components/site/JsonLd";
import MotionRuntime from "@/components/site/MotionRuntime";
import { siteGraph } from "@/lib/seo/jsonld";

// Outside the (site) group on purpose: visitors arrive from a social bio to
// pick one link, so this page has the brand but no nav or footer.
export default function LinksLayout({
  children,
  ar,
}: Readonly<{ ar: boolean; children: React.ReactNode }>) {
  return (
    <RootLayout ar={ar}>
      <JsonLd data={siteGraph(ar)} />
      <DitherField />
      {children}
      <MotionRuntime />
      <InsightsScript />
    </RootLayout>
  );
}
