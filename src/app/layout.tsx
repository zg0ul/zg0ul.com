import type { Metadata } from "next";
import "@/app/globals.css";

import NextTopLoader from "nextjs-toploader";
import { Toaster } from "sonner";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
});
const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

// Runs before first paint: enables JS-only motion states, and plays the intro
// splash once per session on the home page (never with reduced motion).
const bootScript = `(function(){var d=document.documentElement;d.classList.add("js");try{if(location.pathname==="/"&&!sessionStorage.getItem("zg-intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){d.classList.add("intro");sessionStorage.setItem("zg-intro","1");setTimeout(function(){d.classList.remove("intro")},5000)}}catch(e){}})()`;

export const metadata: Metadata = {
  metadataBase: new URL("https://zg0ul.com"),
  title: {
    template: "%s | Mohammad Zgoul - Software Engineer",
    default: "Mohammad Zgoul - Software Engineer",
  },
  description:
    "Mechatronics engineer turned software developer specializing in Flutter, AI, and full-stack web development. Based in Amman, Jordan.",
  keywords: [
    "Mohammad Zgoul",
    "zg0ul",
    "Software Engineer",
    "Flutter Developer",
    "Full Stack Developer",
    "AI Engineer",
    "Mechatronics",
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
    title: "Mohammad Zgoul - Software Engineer & Flutter Developer",
    description:
      "Mechatronics engineer turned software developer specializing in Flutter, AI, and full-stack web development.",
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
      "Mechatronics engineer turned software developer specializing in Flutter, AI, and full-stack web development.",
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
      className={`bg-background ${bricolage.variable} ${geist.variable} ${geistMono.variable} antialiased`}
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
