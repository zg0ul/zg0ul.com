"use client";

import { useEffect, useRef, useState } from "react";

// The toolbox as a 3D word wheel that turns with scroll while the section is
// pinned. Continuous motion, so tying it to scroll is fine (there's no half
// state to get stuck in). Without JS, on phones, or with reduced motion it's a
// plain wrapped list.

const STEP = 22; // degrees between words

export default function ToolDrum({ tools, children }: { tools: string[]; children?: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    // Every width with motion allowed and room for the pinned stage; reduced
    // motion and short landscape screens get the plain wrapped list.
    const mq = matchMedia("(min-height: 560px) and (prefers-reduced-motion: no-preference)");
    const sync = () => setOn(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!on || !el) return;
    const drum = el.querySelector<HTMLElement>(".drum-in")!;
    const words = Array.from(el.querySelectorAll<HTMLElement>(".drum-w"));
    let raf = 0;
    let visible = false;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const run = r.height - innerHeight;
      const p = run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0;
      const deg = p * (words.length - 1) * STEP;
      drum.style.setProperty("--d", deg.toFixed(2));
      words.forEach((w, i) => {
        const a = Math.abs(i * STEP - deg);
        // opacity only: a per-word blur re-rasterises every word on every frame
        w.style.opacity = Math.max(0, 1 - a / 80).toFixed(3);
      });
    };
    const onScroll = () => { if (visible && !raf) raf = requestAnimationFrame(update); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) onScroll(); });
    io.observe(el);
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, [on]);

  return (
    <div ref={root} className="drum-wrap" data-on={on ? "" : undefined}>
      <div className="drum-pin wrap">
        <div className="drum" aria-hidden={on ? "true" : undefined}>
          <div className="drum-in">
            {tools.map((t, i) => (
              <span key={t} className="drum-w" style={{ "--i": i } as React.CSSProperties}>
                {t}
              </span>
            ))}
          </div>
        </div>
        {on && <p className="sr-only">{tools.join(", ")}</p>}
        <div className="drum-side">{children}</div>
      </div>
    </div>
  );
}
