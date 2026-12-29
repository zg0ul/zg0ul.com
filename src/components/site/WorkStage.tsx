"use client";

import Image from "next/image";
import Link from "next/link";
import { ViewTransition, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Names, { Name } from "@/components/site/Names";
import { textIn, type LocalProject } from "@/lib/case-studies";
import { paint, reveal } from "@/lib/dither";

export type WorkRow = {
  key: string;
  title: string;
  titleLang: LocalProject["titleLang"];
  groups: string[];
  year: string;
  href: string;
  slug: string;
  image?: string | null;
  blurb: string;
  blurbLang: LocalProject["summaryLang"];
  tags?: string[];
};

export default function WorkStage({
  rows,
  ar,
  head,
}: {
  rows: WorkRow[];
  ar: boolean;
  head?: React.ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);
  const [active, setActive] = useState(0);
  const current = useRef(-1);
  // a new set (filter change) re-arms the covers and restarts the pick
  const rowKeys = rows.map((r) => r.key).join("|");
  const shownKeys = useRef("");

  useEffect(() => {
    const mq = matchMedia(
      "(min-width: 1024px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)",
    );
    const sync = () => setPinned(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (!pinned) {
      setActive(0);
      return;
    }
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
      // coming back with the browser's button: the cover is already resolved
      if (cv && el.closest("[data-landing]")) {
        cv.dataset.state = "done";
        return;
      }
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

  const move = (direction: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: (ar ? -1 : 1) * direction * el.clientWidth });
  };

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
          {!pinned && rows.length > 1 && (
            <div className="work-controls">
              <span
                className="text-dim me-auto text-sm tabular-nums"
                aria-live="polite"
                aria-atomic="true"
              >
                {active + 1} / {rows.length}
              </span>
              <button
                type="button"
                aria-label={ar ? "المشروع السابق" : "Previous project"}
                disabled={active === 0}
                onClick={() => move(-1)}
              >
                <ArrowLeft size={18} />
              </button>
              <button
                type="button"
                aria-label={ar ? "المشروع التالي" : "Next project"}
                disabled={active === rows.length - 1}
                onClick={() => move(1)}
              >
                <ArrowRight size={18} />
              </button>
            </div>
          )}
          <div
            key={rowKeys}
            ref={track}
            className="wstage-in"
            onScroll={
              pinned
                ? undefined
                : (event) => {
                    const el = event.currentTarget;
                    setActive(
                      Math.round(Math.abs(el.scrollLeft) / el.clientWidth),
                    );
                  }
            }
          >
            {rows.map((row, i) => {
              const num = String(i + 1).padStart(2, "0");
              const title = (
                <span
                  lang={row.titleLang}
                  dir="auto"
                  className="wst-name"
                  data-shared={`project-title-${row.slug}`}
                >
                  {row.title}
                </span>
              );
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
                      <b>{num}</b> — <Names names={row.groups} year={row.year} />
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
                    {row.blurb && (
                      <p className="wp-blurb" {...textIn(row.blurbLang)}>
                        {row.blurb}
                      </p>
                    )}
                    {row.tags && row.tags.length > 0 && (
                      <ul
                        className="wp-tags"
                        aria-label={ar ? "التقنيات" : "Stack"}
                      >
                        {row.tags.map((t) => (
                          <li key={t}>
                            <Name>{t}</Name>
                          </li>
                        ))}
                      </ul>
                    )}
                    <Link
                      href={row.href}
                      className="wp-link"
                      transitionTypes={["nav-forward"]}
                      onFocus={() => bring(i)}
                    >
                      {ar ? "اقرأ تفاصيل المشروع" : "Read the case study"}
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
                    transitionTypes={["nav-forward"]}
                  >
                    {row.image ? (
                      <ViewTransition
                        name={`project-${row.slug}`}
                        share="morph"
                        default="none"
                      >
                        <span
                          className="wp-cover"
                          data-shared={`project-${row.slug}`}
                        >
                          <Image
                            src={row.image}
                            alt=""
                            fill
                            sizes="(min-width: 1024px) 58vw, 92vw"
                            className="object-cover"
                          />
                          {pinned && <canvas />}
                        </span>
                      </ViewTransition>
                    ) : (
                      <span
                        className="wp-cover project-lettering"
                        lang={row.titleLang}
                        dir="ltr"
                      >
                        {row.title}
                      </span>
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
