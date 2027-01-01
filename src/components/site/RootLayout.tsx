import type { Metadata } from "next";
import "@/app/globals.css";

import NextTopLoader from "nextjs-toploader";
import { Toaster } from "sonner";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import { Bai_Jamjuree, Chakra_Petch, Geist_Mono } from "next/font/google";
import { Suspense } from "react";

// Chakra Petch is the brand face (display, UI, labels); Bai Jamjuree, its
// sibling from the same foundry, sets long case-study prose. Neither is variable.
const chakra = Chakra_Petch({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-chakra",
});
const bai = Bai_Jamjuree({
  preload: false,
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  variable: "--font-bai",
});
const geistMono = Geist_Mono({
  preload: false,
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

// Runs before first paint: enables JS-only motion states, and lets the nav
// mark draw itself once per session (never with reduced motion).
const bootScript = `(function(){var d=document.documentElement;d.classList.add("js");try{if(!sessionStorage.getItem("zg-mark")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){d.classList.add("mark-in");sessionStorage.setItem("zg-mark","1")}}catch(e){}})()`;

export const rootMetadata: Metadata = {
  metadataBase: new URL(
    process.env.PORTFOLIO_PHASE === "future"
      ? "https://classic.zg0ul.com"
      : "https://zg0ul.com",
  ),
  creator: "Mohammad Zgoul",
  icons: { icon: "/icon.png" },
  robots: ["current", "future"].includes(process.env.PORTFOLIO_PHASE ?? "")
    ? {
        googleBot: {
          "max-video-preview": -1,
          "max-image-preview": "large",
          "max-snippet": -1,
        },
      }
    : { index: false },
};

export default function RootLayout({
  children,
  ar = false,
  preview = false,
}: Readonly<{
  children: React.ReactNode;
  ar?: boolean;
  /** Drawn inside the dashboard: finished at once, and not counted as a visit. */
  preview?: boolean;
}>) {
  return (
    <html
      lang={ar ? "ar" : "en"}
      dir={ar ? "rtl" : "ltr"}
      className={`bg-background ${chakra.variable} ${bai.variable} ${geistMono.variable} antialiased`}
      data-theme="dark"
      // Lets Next disable smooth scrolling during route changes (else pages land mid-scroll).
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <link rel="icon" href="/icon.png" sizes="any" />
      <body>
        {!preview && (
          <>
            <script dangerouslySetInnerHTML={{ __html: bootScript }} />
            <NextTopLoader
              color="#74c56b"
              initialPosition={0.2}
              easing="ease"
              speed={300}
              showSpinner={false}
              height={2}
              shadow={false}
              zIndex={100}
            />
            {process.env.M02_LOCAL !== "1" && (
              <Suspense fallback={null}>
                <AnalyticsTracker />
              </Suspense>
            )}
          </>
        )}
        {children}
        <Toaster
          dir={ar ? "rtl" : "ltr"}
          position={ar ? "top-left" : "top-right"}
          richColors
          closeButton
        />
      </body>
    </html>
  );
}
