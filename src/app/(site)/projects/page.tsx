import ProjectsView from "@/app/(site)/projects/ProjectsView";
import { staticMeta } from "@/lib/og/pages";
export const revalidate = 300;
export const metadata = staticMeta("/projects", false);
export default function Page() {
  return <ProjectsView ar={false} />;
}
