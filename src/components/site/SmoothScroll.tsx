"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

let lenis: Lenis | null = null;

// Inertial wheel scrolling (Lenis) for mouse and trackpad. Touch keeps the
// native scroll, and reduced motion turns it off. Lenis drives the real window
// scroll, so sticky stages, IntersectionObservers and scrollY readers all work
// unchanged.
export default function SmoothScroll() {
  const pathname = usePathname();

  // Arriving on /#contact: Next scrolls to the hash before the pinned stages
  // switch on (they grow the page after hydration), so the target moves away.
  // Re-aim once that layout has settled.
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (el && Math.abs(el.getBoundingClientRect().top) > 120) el.scrollIntoView({ behavior: "instant" });
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  useEffect(() => {
    const ok = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!ok.matches) return;
    const root = document.documentElement;
    // anchors stay with Next's Link: handling them here too double-scrolls
    lenis = new Lenis({ lerp: 0.1, autoRaf: true });
    // the phone menu locks the page
    const mo = new MutationObserver(() => {
      if (root.hasAttribute("data-menu")) lenis?.stop();
      else lenis?.start();
    });
    mo.observe(root, { attributes: true, attributeFilter: ["data-menu"] });
    return () => {
      mo.disconnect();
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  return null;
}
