import LinksLayout from "@/components/site/LinksLayout";
export { rootMetadata as metadata } from "@/components/site/RootLayout";
export default function Layout({ children }: { children: React.ReactNode }) {
  return <LinksLayout ar={false}>{children}</LinksLayout>;
}
