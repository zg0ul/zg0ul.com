import SiteLayout from "@/components/site/SiteLayout";
export { rootMetadata as metadata } from "@/components/site/RootLayout";
export default function Layout({ children }: { children: React.ReactNode }) {
  return <SiteLayout ar={true}>{children}</SiteLayout>;
}
