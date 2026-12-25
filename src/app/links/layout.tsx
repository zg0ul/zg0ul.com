import DitherField from "@/components/site/DitherField";
import JsonLd from "@/components/site/JsonLd";
import MotionRuntime from "@/components/site/MotionRuntime";
import { siteGraph } from "@/lib/seo/jsonld";

// Outside the (site) group on purpose: visitors arrive from a social bio to
// pick one link, so this page has the brand but no nav or footer.
export default function LinksLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <JsonLd data={siteGraph()} />
      <DitherField />
      {children}
      <MotionRuntime />
    </>
  );
}
