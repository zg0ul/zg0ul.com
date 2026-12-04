"use client";

import Image from "next/image";
import Link from "next/link";
import { ViewTransition, useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { paint, reveal } from "@/lib/dither";

export type WorkRow = {
  key: string;
  title: string;
  meta: string;
  href: string;
  slug: string;
  image?: string | null;
  blurb?: string;
  tags?: string[];
};

// Projects as a stage: one per screen, under a heading that stays pinned with it. Without JS (and under reduced
// motion) it is a plain stacked list, every panel visible and every link
// reachable. With JS it pins: scroll only picks which panel is active, and the
// swap (text, then the cover resolving out of the dither) plays on its own
// clock, so stopping mid-scroll never leaves a half-drawn frame.

export default function WorkStage({
  rows,
  head,
}: {
  rows: WorkRow[];
  head?: React.ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);
  const [active, setActive] = useState(0);
  const current = useRef(-1);
  // a new set (filter change) re-arms the covers and restarts the pick
  const rowKeys = rows.map((r) => r.key).join("|");
  const shownKeys = useRef("");

  useEffect(() => {
    // too short a screen (a landscape phone) can't hold a panel: keep the stacked list
    const mq = matchMedia(
      "(min-height: 600px) and (prefers-reduced-motion: no-preference)",
    );
    const sync = () => setPinned(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!pinned || !el) return;
    // filter changed while deep in the stage: start the new set at its first project
    if (shownKeys.current && shownKeys.current !== rowKeys) {
      const top = el.getBoundingClientRect().top;
      if (top < 0) scrollTo({ top: scrollY + top, behavior: "instant" });
    }
    shownKeys.current = rowKeys;
    const panels = Array.from(el.querySelectorAll<HTMLElement>("[data-panel]"));
    const canvasOf = (i: number) =>
      panels[i]?.querySelector<HTMLCanvasElement>("canvas") ?? null;

    // Every cover waits as dither; it resolves each time its panel takes the stage.
    const arm = (i: number) => {
      const cv = canvasOf(i);
      const src = panels[i]?.dataset.img;
      if (!cv || !src) return;
      cv.dataset.state = "arm";
      paint(cv, src).then((ok) => {
        if (!ok) cv.dataset.state = "done";
      });
    };
    panels.forEach((_, i) => arm(i));

    let raf = 0;
    const pick = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const run = r.height - innerHeight;
      const p = run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0;
      const idx = Math.min(rows.length - 1, Math.floor(p * rows.length));
      // on the active tick only: on the stage root it would restyle every panel each frame
      el.querySelector<HTMLElement>(
        '.wst-ticks i[data-s="now"]',
      )?.style.setProperty("--fill", String(p * rows.length - idx));
      if (idx === current.current) return;
      const prev = current.current;
      current.current = idx;
      setActive(idx);
      if (prev >= 0) arm(prev);
      const cv = canvasOf(idx);
      const src = panels[idx]?.dataset.img;
      // short pause so the outgoing panel clears before the cover starts resolving
      if (cv && src)
        setTimeout(() => {
          if (current.current === idx)
            reveal(cv, src, 750, () => current.current === idx);
        }, 180);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(pick);
    };
    pick();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      current.current = -1;
    };
  }, [pinned, rowKeys, rows.length]);

  // Keyboard: focusing a panel's link scrolls its slot onto the stage.
  const bring = (i: number) => {
    const el = root.current;
    if (!pinned || !el || current.current === i) return;
    const r = el.getBoundingClientRect();
    const slot = (r.height - innerHeight) / rows.length;
    scrollTo({ top: scrollY + r.top + slot * i + 2, behavior: "instant" });
  };

  return (
    <div
      ref={root}
      className="wstage"
      data-pinned={pinned ? "" : undefined}
      style={{ "--n": rows.length } as React.CSSProperties}
    >
      <div className="wstage-pin">
        <div className="wrap wstage-frame">
          {head}
          <div className="wstage-in">
            {rows.map((row, i) => {
              const num = String(i + 1).padStart(2, "0");
              const title = <span className="wst-name">{row.title}</span>;
              return (
                <article
                  key={row.key}
                  className="wpanel"
                  data-panel=""
                  data-img={row.image ?? undefined}
                  data-active={!pinned || i === active ? "" : undefined}
                  aria-label={row.title}
                >
                  <div className="wp-text">
                    <p className="wp-meta">
                      <b>{num}</b> — {row.meta}
                    </p>
                    <h3 className="wp-title">
                      <ViewTransition
                        name={`project-title-${row.slug}`}
                        share="morph"
                        default="none"
                      >
                        {title}
                      </ViewTransition>
                    </h3>
                    {row.blurb && <p className="wp-blurb">{row.blurb}</p>}
                    {row.tags && row.tags.length > 0 && (
                      <ul className="wp-tags" aria-label="Stack">
                        {row.tags.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                    )}
                    <Link
                      href={row.href}
                      className="wp-link"
                      transitionTypes={["nav-forward"]}
                      onFocus={() => bring(i)}
                    >
                      Read the case study
                      <span className="sr-only">: {row.title}</span>
                      <ArrowUpRight
                        className="size-4"
                        strokeWidth={2.2}
                        aria-hidden="true"
                      />
                    </Link>
                  </div>

                  <Link
                    href={row.href}
                    className="wp-visual"
                    tabIndex={-1}
                    aria-hidden="true"
                    data-cur="view"
                    transitionTypes={["nav-forward"]}
                  >
                    {row.image ? (
                      <ViewTransition
                        name={`project-${row.slug}`}
                        share="morph"
                        default="none"
                      >
                        <span className="wp-cover">
                          <Image
                            src={row.image}
                            alt=""
                            fill
                            sizes="(min-width: 1024px) 58vw, 92vw"
                            className="object-cover"
                          />
                          <canvas />
                        </span>
                      </ViewTransition>
                    ) : (
                      <span className="wp-cover" />
                    )}
                  </Link>
                </article>
              );
            })}

            {pinned && (
              <div className="wstage-rail" aria-hidden="true">
                <span>{String(active + 1).padStart(2, "0")}</span>
                <span className="wst-of">
                  / {String(rows.length).padStart(2, "0")}
                </span>
                <span className="wst-ticks">
                  {rows.map((r, i) => (
                    <i
                      key={r.key}
                      data-s={
                        i < active ? "done" : i === active ? "now" : undefined
                      }
                    />
                  ))}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
