"use client";

import { useEffect, useRef } from "react";

// Wraps a LetterRise heading so it condenses out of the dither: a canvas draws
// the heading's own letters (read from the .ch spans' real positions, fonts
// and colours) as coarse green cells that shrink to sharp type, then hands
// over to the real text. The heading is always the content: without JS the
// text simply shows; a load-triggered heading is revealed by CSS after 2.5s
// if this never finishes, and a scroll-triggered one stays visible until JS arms it.

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

export default function ResolveHeading({
  trigger = "load",
  ms = 1000,
  children,
}: {
  /** load: on page load (hero). view: when it scrolls into view. */
  trigger?: "load" | "view";
  ms?: number;
  children: React.ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current;
    const c = cv.current;
    if (!el || !c) return;
    const done = () => { el.dataset.state = "done"; };
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      el.closest("[data-arrival]")
    )
      return done();

    let raf = 0;
    let alive = true;
    const run = async () => {
      if (document.fonts) await document.fonts.ready;
      if (!alive) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const box = el.getBoundingClientRect();
      const W = Math.round(box.width * dpr);
      const H = Math.round(box.height * dpr);
      if (!W || !H) return done();
      c.width = W;
      c.height = H;
      // the heading's letters, drawn where the browser actually laid them out
      const src = document.createElement("canvas");
      src.width = W;
      src.height = H;
      const sx = src.getContext("2d")!;
      sx.textBaseline = "middle";
      sx.textAlign = "left";
      for (const ch of el.querySelectorAll<HTMLElement>(".ch")) {
        const r = ch.getBoundingClientRect();
        const cs = getComputedStyle(ch);
        sx.font = `${cs.fontWeight} ${parseFloat(cs.fontSize) * dpr}px ${cs.fontFamily}`;
        sx.fillStyle = cs.color;
        sx.fillText(ch.textContent ?? "", (r.left - box.left) * dpr, (r.top - box.top + r.height / 2) * dpr);
      }
      const small = document.createElement("canvas");
      const smx = small.getContext("2d", { willReadFrequently: true })!;
      const ctx = c.getContext("2d")!;
      el.dataset.state = "on";
      const t0 = performance.now();
      const frame = (now: number) => {
        if (!alive) return;
        const t = Math.min(1, (now - t0) / ms);
        // ease-in-out: the cells shrink as fast at the end as at the start, so
        // the dither never lingers in a long tail after the text is readable
        const p = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        ctx.clearRect(0, 0, W, H);
        const cell = Math.max(2, Math.round((2 + 26 * (1 - p)) * dpr));
        const cw = Math.ceil(W / cell);
        const chh = Math.ceil(H / cell);
        small.width = cw;
        small.height = chh;
        smx.drawImage(src, 0, 0, cw, chh);
        const d = smx.getImageData(0, 0, cw, chh).data;
        const gap = cell > 6 ? Math.round(cell * 0.18) : 0;
        const lo = new Path2D();
        const hi = new Path2D();
        for (let y = 0; y < chh; y++)
          for (let x = 0; x < cw; x++) {
            const a = d[(y * cw + x) * 4 + 3] / 255;
            if (a > BAYER[(x & 3) + ((y & 3) << 2)]) (a > 0.8 ? hi : lo).rect(x * cell, y * cell, cell - gap, cell - gap);
          }
        ctx.globalAlpha = Math.min(1, t * 4);
        ctx.fillStyle = "#74c56b";
        ctx.fill(lo);
        ctx.fillStyle = "#c9f0c2";
        ctx.fill(hi);
        const crisp = Math.min(1, Math.max(0, (p - 0.6) / 0.3));
        if (crisp > 0) {
          ctx.globalAlpha = crisp;
          ctx.drawImage(src, 0, 0);
        }
        ctx.globalAlpha = 1;
        if (t < 1) raf = requestAnimationFrame(frame);
        else done();
      };
      raf = requestAnimationFrame(frame);
    };

    let io: IntersectionObserver | null = null;
    if (trigger === "load") {
      run().catch(done);
    } else {
      el.dataset.state = "armed"; // hidden only once JS is known to be running
      io = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          io?.disconnect();
          run().catch(done);
        },
        { threshold: 0.4 },
      );
      io.observe(el);
    }
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io?.disconnect();
      if (el.dataset.state !== "done") done();
    };
  }, [trigger, ms]);

  return (
    <div ref={root} className="resolve" data-state={trigger === "load" ? "pending" : "idle"}>
      {children}
      <canvas ref={cv} aria-hidden="true" />
    </div>
  );
}
