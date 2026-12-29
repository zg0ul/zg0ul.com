import ResumeView from "@/app/(site)/resume/ResumeView";
import { staticMeta } from "@/lib/og/pages";
export const revalidate = 300;
export const metadata = staticMeta("/resume", false);
export default function Page() {
  return <ResumeView ar={false} />;
}
