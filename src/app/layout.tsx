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
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  variable: "--font-bai",
});
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

// Runs before first paint: enables JS-only motion states, and lets the nav
// mark draw itself once per session (never with reduced motion).
const bootScript = `(function(){var d=document.documentElement;d.classList.add("js");try{if(!sessionStorage.getItem("zg-mark")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){d.classList.add("mark-in");sessionStorage.setItem("zg-mark","1")}}catch(e){}})()`;

export const metadata: Metadata = {
  metadataBase: new URL("https://zg0ul.com"),
  title: {
    template: "%s | Mohammad Zgoul - Software Engineer",
    default: "Mohammad Zgoul - Software Engineer",
  },
  description:
    "Full-stack engineer in Amman building web platforms, mobile apps and the AI inside them, from the database to the pixel.",
  keywords: [
    "Mohammad Zgoul",
    "zg0ul",
    "Software Engineer",
    "Full Stack Developer",
    "Flutter Developer",
    "AI Engineer",
    "Next.js",
    "React",
    "Amman Jordan",
    "Portfolio",
  ],
  authors: [{ name: "Mohammad Zgoul", url: "https://zg0ul.com" }],
  creator: "Mohammad Zgoul",
  publisher: "Mohammad Zgoul",
  icons: {
    icon: "/icon.png",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://zg0ul.com",
    siteName: "Mohammad Zgoul - Software Engineer",
    title: "Mohammad Zgoul - Software Engineer",
    description:
      "Full-stack engineer building web platforms, mobile apps and the AI inside them.",
    images: [
      {
        url: "https://pmerpfdlvkhayhritnhy.supabase.co/storage/v1/object/public/images//portfolio-thumbnail.jpg",
        width: 960,
        height: 540,
        alt: "Mohammad Zgoul - Software Engineer Portfolio",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mohammad Zgoul - Software Engineer",
    description:
      "Full-stack engineer building web platforms, mobile apps and the AI inside them.",
    creator: "@zg0ul",
    images: [
      "https://pmerpfdlvkhayhritnhy.supabase.co/storage/v1/object/public/images//portfolio-thumbnail.jpg",
    ], // Use absolute URL
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "https://zg0ul.com",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`bg-background ${chakra.variable} ${bai.variable} ${geistMono.variable} antialiased`}
      data-theme="dark"
      // Lets Next disable smooth scrolling during route changes (else pages land mid-scroll).
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <link rel="icon" href="/icon.png" sizes="any" />
      <body>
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
        <Suspense fallback={null}>
          <AnalyticsTracker />
        </Suspense>
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
