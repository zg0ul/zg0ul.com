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
      <a
        href="#main"
        className="bg-neon text-background sr-only z-[110] rounded-full px-5 py-3 font-medium focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Skip to content
      </a>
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
