import RootLayout from "@/components/site/RootLayout";
export const metadata = { title: "Preview", robots: { index: false } };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <RootLayout ar={true} preview>
      {children}
    </RootLayout>
  );
}
