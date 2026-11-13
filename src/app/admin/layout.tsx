import type { Metadata } from "next";
import Header from "@/sections/Navbar";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// Admin keeps the pre-redesign shell until its restyle (todo.md, phase 7).
export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Header />
      {children}
    </>
  );
}
