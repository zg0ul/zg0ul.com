"use client";

import { useEffect } from "react";

// The site's only motion JS:
// - reveals: adds `.in` to `.rv` elements as they scroll into view
// - scroll: progress bar (--p), nav state (html[data-scrolled]), [data-par] parallax
//   (give [data-par] elements some scale so the shift never shows an edge)
// - the contact card's spotlight. The cursor is plain CSS (site.css "cursor").
export default function MotionRuntime() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -14% 0px" },
    );
    const scan = () =>
      document.querySelectorAll(".rv:not(.in)").forEach((el) => io.observe(el));
    scan();
    // Catches client navigations and re-rendered lists (e.g. project filters).
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    let raf = 0;
    const update = () => {
      raf = 0;
      // Read everything first, then write: a write before a read forces a
      // synchronous restyle of whatever the write invalidated.
      const y = window.scrollY;
      const max = root.scrollHeight - window.innerHeight;
      const mid = window.innerHeight / 2;
      const par = Array.from(
        document.querySelectorAll<HTMLElement>("[data-par]"),
      ).map((el) => {
        const r = (el.parentElement ?? el).getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return null;
        // Elements are scaled ~1.12, so cap the shift at 5% of their height (no gaps).
        const cap = r.height * 0.05;
        const raw =
          (r.top + r.height / 2 - mid) * parseFloat(el.dataset.par ?? "0");
        return [el, Math.max(-cap, Math.min(cap, raw))] as const;
      });
      const prog = String(max > 0 ? y / max : 0);
      document
        .querySelector<HTMLElement>(".nav-prog")
        ?.style.setProperty("--p", prog);
      root.toggleAttribute("data-scrolled", y > 30);
      for (const item of par)
        if (item)
          item[0].style.transform = `translate3d(0, ${(-item[1]).toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // The contact card's spotlight follows the pointer.
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !(e.target instanceof Element)) return;
      const card = e.target.closest<HTMLElement>(".bcard");
      if (!card) return;
      const b = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - b.left}px`);
      card.style.setProperty("--my", `${e.clientY - b.top}px`);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return null;
}
