import AboutView from "@/app/(site)/about/AboutView";
import { staticMeta } from "@/lib/og/pages";
export const revalidate = 300;
export const metadata = staticMeta("/about", false);
export default function Page() {
  return <AboutView ar={false} />;
}
