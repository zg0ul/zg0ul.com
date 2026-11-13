import SiteNav from "@/components/site/SiteNav";
import SiteFooter from "@/components/site/SiteFooter";
import Splash from "@/components/site/Splash";
import MotionRuntime from "@/components/site/MotionRuntime";

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Splash />
      <SiteNav />
      <main id="main" className="overflow-x-clip">
        {children}
      </main>
      <SiteFooter />
      <MotionRuntime />
    </>
  );
}
