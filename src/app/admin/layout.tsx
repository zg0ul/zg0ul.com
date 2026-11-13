import Header from "@/sections/Navbar";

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
