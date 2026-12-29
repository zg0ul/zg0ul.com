"use client";

import { useEffect, useRef } from "react";
import { paint, reveal } from "@/lib/dither";

// Wraps a next/image (passed as children) with a canvas that shows it as
// dither, then resolves it the first time it is half on screen. The image is
// the content; without JS, off-screen on load, or under reduced motion the
// canvas never shows.
export default function DitherReveal({
  src,
  ms = 900,
  layout = "fill",
  className,
  children,
}: {
  /** Same src as the image inside, so the canvas can read its pixels. */
  src: string;
  ms?: number;
  /** fill: covers a positioned parent (next/image fill). flow: wraps an image in normal flow. */
  layout?: "fill" | "flow";
  className?: string;
  children: React.ReactNode;
}) {
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = cv.current;
    if (!c || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (c.closest("[data-arrival]")) return; // coming back: already resolved
    // Measure the wrapper: the canvas is display:none until armed, so its own rect reads 0.
    const box = c.parentElement!;
    const r = box.getBoundingClientRect();
    // already half visible on load: leave it be (a not-yet-loaded flow image has
    // no height; it counts as off screen only if its top is below the fold)
    if (r.height ? (innerHeight - r.top) / r.height >= 0.5 : r.top < innerHeight) return;
    let alive = true;
    c.dataset.state = "arm"; // CSS backs the canvas with the surface colour until painted
    // a lazy image has no size until it loads; paint the dither once it does
    const img = box.querySelector("img");
    const sized = img && !img.complete
      ? new Promise<void>((done) => {
          img.addEventListener("load", () => done(), { once: true });
          img.addEventListener("error", () => done(), { once: true });
        })
      : Promise.resolve();
    sized
      .then(() => (alive ? paint(c, src) : null))
      .then((ok) => { if (alive && ok === null) c.dataset.state = "done"; });
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        reveal(c, src, ms, () => alive);
      },
      { threshold: 0.5 },
    );
    io.observe(box);
    return () => {
      alive = false;
      io.disconnect();
    };
  }, [src, ms]);

  return (
    <span className={`dreveal ${layout === "flow" ? "dreveal-flow" : ""} ${className ?? ""}`}>
      {children}
      <canvas ref={cv} aria-hidden="true" />
    </span>
  );
}
