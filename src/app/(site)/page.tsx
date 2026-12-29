import HomeView from "@/app/(site)/HomeView";
import { staticMeta } from "@/lib/og/pages";
export const revalidate = 300;
export const metadata = staticMeta("/", false);
export default function Page() {
  return <HomeView ar={false} />;
}
