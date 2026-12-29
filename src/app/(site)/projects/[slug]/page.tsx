import ProjectView, {
  projectMetadata,
  projectParams,
} from "@/app/(site)/projects/[slug]/ProjectView";
export const revalidate = 300;
export const dynamicParams = true;
export const dynamic = "force-static";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return projectParams();
}
export function generateMetadata({ params }: Props) {
  return projectMetadata(params, false);
}
export default function Page({ params }: Props) {
  return <ProjectView params={params} ar={false} />;
}
