"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// The site's only motion JS:
// - reveals: adds `.in` to `.rv` elements as they scroll into view
// - scroll: progress bar (--p), nav state (html[data-scrolled]), html[data-deep], [data-par] parallax
//   (give [data-par] elements some scale so the shift never shows an edge)
// - custom cursor + bento spotlight, on fine pointers without reduced motion
export default function MotionRuntime() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // The element under the pointer changes on navigation without a pointermove,
  // so drop any hover mode (e.g. the "VIEW" bubble from a clicked card).
  useEffect(() => {
    if (dot.current) dot.current.dataset.mode = "";
    if (ring.current) ring.current.dataset.mode = "";
  }, [pathname]);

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
      // --p lives on the two progress bars only: on <html> it would restyle the
      // whole document every scroll frame.
      const prog = String(max > 0 ? y / max : 0);
      document
        .querySelectorAll<HTMLElement>(".scroll-prog, .nav-prog")
        .forEach((el) => el.style.setProperty("--p", prog));
      root.toggleAttribute("data-scrolled", y > 30);
      root.toggleAttribute("data-deep", y > 420);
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

  useEffect(() => {
    const fineMq = window.matchMedia("(pointer: fine)");
    const calmMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const d = dot.current;
    const r = ring.current;
    if (!d || !r) return;

    // Follows the preference live: turning on reduced motion (or switching
    // to touch) mid-visit brings the native cursor back.
    const root = document.documentElement;
    const on = () => fineMq.matches && !calmMq.matches;
    let px = -1;
    let py = -1;
    const setMode = (target: Element | null) => {
      const hit = target?.closest(
        "[data-cur], a, button, input, textarea, select, label",
      );
      const mode = hit ? hit.getAttribute("data-cur") || "link" : "";
      d.dataset.mode = r.dataset.mode = mode;
    };
    // Scrolling moves content under a still pointer: re-check what is under it.
    // once per frame at most: elementFromPoint forces layout and hit-testing
    let pending = 0;
    const onScroll = () => {
      if (pending || !on() || px < 0) return;
      pending = requestAnimationFrame(() => {
        pending = 0;
        setMode(document.elementFromPoint(px, py));
      });
    };
    const move = (e: PointerEvent) => {
      if (!on() || e.pointerType !== "mouse") return;
      px = e.clientX;
      py = e.clientY;
      const t = `translate(${e.clientX}px, ${e.clientY}px)`;
      d.style.transform = r.style.transform = t;
      d.style.opacity = r.style.opacity = "1";
      const target = e.target instanceof Element ? e.target : null;
      setMode(target);
      const card = target?.closest<HTMLElement>(".bcard");
      if (card) {
        const b = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - b.left}px`);
        card.style.setProperty("--my", `${e.clientY - b.top}px`);
      }
    };
    const hide = () => {
      d.style.opacity = r.style.opacity = "0";
    };
    const apply = () => {
      root.classList.toggle("has-cursor", on());
      if (!on()) hide();
    };
    apply();
    fineMq.addEventListener("change", apply);
    calmMq.addEventListener("change", apply);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    root.addEventListener("mouseleave", hide);
    return () => {
      root.classList.remove("has-cursor");
      fineMq.removeEventListener("change", apply);
      calmMq.removeEventListener("change", apply);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(pending);
      root.removeEventListener("mouseleave", hide);
    };
  }, []);

  return (
    <>
      <div className="scroll-prog" aria-hidden="true" />
      <div ref={dot} className="cur cdot" aria-hidden="true">
        <i />
      </div>
      <div ref={ring} className="cur cring" aria-hidden="true">
        <i>
          <b>VIEW</b>
        </i>
      </div>
    </>
  );
}
