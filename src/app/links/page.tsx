import LinksView from "@/app/links/LinksView";
import { staticMeta } from "@/lib/og/pages";
export const revalidate = 300;
export const metadata = staticMeta("/links", false);
export default function Page() {
  return <LinksView ar={false} />;
}
