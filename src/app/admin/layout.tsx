import type { Metadata } from "next";
import RootLayout from "@/components/site/RootLayout";
import AdminShell from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <RootLayout>
      <AdminShell>{children}</AdminShell>
    </RootLayout>
  );
}
