"use client";

import Image from "next/image";
import Link from "next/link";
import { ViewTransition, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight } from "lucide-react";

export interface WorkRow {
  key: string;
  title: string;
  /** e.g. "Web · AI · 2025" */
  meta: string;
  href: string;
  /** Projects: the title and image morph into the case page. */
  slug?: string;
  image?: string | null;
  /** Roles (no case page): the preview shows these facts instead of an image. */
  role?: { title: string; facts: string[] };
}

// Work as an index of names. Desktop (fine pointer, wide): a preview follows
// the cursor and its image resolves from the dither into the real screenshot.
// Phone: each row carries a thumbnail; the row nearest the middle of the
// screen becomes active and its thumbnail resolves the first time.
// Nothing depends on hover: every row is a plain link with its text visible.

const PREVIEW_MQ =
  "(hover: hover) and (pointer: fine) and (min-width: 1024px)";
// Same-origin image-optimizer URL, so the pixels can be read into a canvas.
// Widths must be in Next's device/image sizes; quality 75 is the default allowed one.
const optimized = (src: string, w: number) =>
  `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;

// ---------- dither reveal: a canvas over the real image dissolves cell by cell ----------

interface Prepared {
  w: number;
  h: number;
  dith: Uint8ClampedArray;
  thr: Float32Array;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const prepared = new Map<string, Promise<Prepared | null>>();

function prepare(src: string, w: number, h: number): Promise<Prepared | null> {
  const key = `${src}@${w}x${h}`;
  let p = prepared.get(key);
  if (p) return p;
  p = new Promise((done) => {
    const img = new window.Image();
    img.decoding = "async";
    img.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const x = c.getContext("2d", { willReadFrequently: true })!;
        const s = Math.max(w / img.width, h / img.height);
        x.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s);
        const src = x.getImageData(0, 0, w, h).data;
        // Covers are mostly dark UI: stretch luminance between its 5th and
        // 95th percentiles so the dither keeps the image's structure.
        const hist = new Uint32Array(256);
        for (let i = 0; i < src.length; i += 4)
          hist[(src[i] * 0.3 + src[i + 1] * 0.59 + src[i + 2] * 0.11) | 0]++;
        const pct = (q: number) => {
          let acc = 0;
          for (let v = 0; v < 256; v++) if ((acc += hist[v]) >= w * h * q) return v;
          return 255;
        };
        const lo = pct(0.05);
        const span = Math.max(24, pct(0.95) - lo);
        const dith = new Uint8ClampedArray(w * h * 4);
        const thr = new Float32Array(w * h);
        const cell = Math.max(2, Math.round(3 * Math.min(devicePixelRatio || 1, 2)));
        for (let yy = 0; yy < h; yy++) {
          for (let xx = 0; xx < w; xx++) {
            const cx = (xx / cell) | 0;
            const cy = (yy / cell) | 0;
            const k = yy * w + xx;
            const b = (BAYER[(cy & 3) * 4 + (cx & 3)] + 0.5) / 16;
            thr[k] = b;
            const j = (Math.min(h - 1, cy * cell) * w + Math.min(w - 1, cx * cell)) * 4;
            const lum = (src[j] * 0.3 + src[j + 1] * 0.59 + src[j + 2] * 0.11 - lo) / span;
            const on = lum > b;
            dith[k * 4] = on ? 116 : 14;
            dith[k * 4 + 1] = on ? 197 : 22;
            dith[k * 4 + 2] = on ? 107 : 16;
            dith[k * 4 + 3] = 255;
          }
        }
        done({ w, h, dith, thr });
      } catch {
        done(null);
      }
    };
    img.onerror = () => done(null);
    img.src = optimized(src, 384);
  });
  prepared.set(key, p);
  return p;
}

/** Draws the fully dithered frame; null if the image can't be read. */
async function paint(cv: HTMLCanvasElement, src: string) {
  const r = cv.getBoundingClientRect();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(r.width * dpr));
  const h = Math.max(1, Math.round(r.height * dpr));
  const prep = await prepare(src, w, h);
  if (!prep) return null;
  cv.width = w;
  cv.height = h;
  const out = new ImageData(w, h);
  out.data.set(prep.dith);
  cv.getContext("2d")!.putImageData(out, 0, 0);
  return { prep, out };
}

/** Resolves once the real image under the canvas is loaded and decoded, so
 *  the dissolve never uncovers an empty frame (gives up after 3s). */
const loaded = (img: HTMLImageElement | null | undefined) =>
  !img
    ? Promise.resolve()
    : Promise.race([
        img.decode().catch(() => {}),
        new Promise<void>((done) => setTimeout(done, 3000)),
      ]);

/** Dissolves the dither into the image underneath, cell by cell. */
async function reveal(cv: HTMLCanvasElement, src: string, ms: number, alive: () => boolean) {
  const under = cv.parentElement?.querySelector("img");
  const [painted] = await Promise.all([paint(cv, src), loaded(under)]);
  if (!painted || !alive()) {
    if (!painted) cv.dataset.state = "done";
    return;
  }
  const { prep, out } = painted;
  const o = out.data;
  const ctx = cv.getContext("2d")!;
  cv.dataset.state = "on";
  const t0 = performance.now();
  await new Promise<void>((done) => {
    const step = (now: number) => {
      if (!alive()) return done();
      const t = Math.min(1, (now - t0) / ms);
      const p = t * t * (3 - 2 * t) * 1.02;
      for (let i = 0, n = prep.thr.length; i < n; i++) o[i * 4 + 3] = prep.thr[i] < p ? 0 : 255;
      ctx.putImageData(out, 0, 0);
      if (t < 1) requestAnimationFrame(step);
      else done();
    };
    requestAnimationFrame(step);
  });
  if (alive()) cv.dataset.state = "done";
}

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Server render and hydration assume touch (thumbnails); after that, and on
// every client navigation, the real value is known before the first paint,
// so only one element per project ever carries its view-transition name.
const subscribePreview = (cb: () => void) => {
  const mq = matchMedia(PREVIEW_MQ);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getPreview = () => matchMedia(PREVIEW_MQ).matches;
const getServerPreview = () => false;

export default function WorkIndex({
  rows,
  variant = "index",
}: {
  rows: WorkRow[];
  /** index: names, with a cursor preview on desktop (home).
   *  gallery: every row shows its image at every size (/projects). */
  variant?: "index" | "gallery";
}) {
  const previewDevice = useSyncExternalStore(subscribePreview, getPreview, getServerPreview);
  // The gallery never uses the cursor preview: it runs the scroll-centre
  // activation everywhere, so its thumbnails always carry the cover morph.
  const canPreview = variant === "index" && previewDevice;
  const [active, setActive] = useState<WorkRow | null>(null);
  const preview = useRef<HTMLDivElement>(null);
  const previewCanvas = useRef<HTMLCanvasElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0, vx: 0, on: false });
  const activeKey = useRef<string | null>(null);

  // Desktop preview: glide toward the pointer, tilt with horizontal speed.
  useEffect(() => {
    if (!canPreview) return;
    let raf = 0;
    const el = preview.current!;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const p = pos.current;
      const nx = p.x + (p.tx - p.x) * 0.14;
      const ny = p.y + (p.ty - p.y) * 0.14;
      p.vx += (nx - p.x - p.vx) * 0.2;
      p.x = nx;
      p.y = ny;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const left = p.x + 36 + w > innerWidth ? p.x - w - 36 : p.x + 36;
      const top = Math.max(84, Math.min(innerHeight - h - 16, p.y - h / 2));
      el.style.transform = `translate3d(${left}px,${top}px,0) rotate(${Math.max(-7, Math.min(7, p.vx * 0.45)).toFixed(2)}deg) scale(${p.on ? 1 : 0.88})`;
    };
    raf = requestAnimationFrame(tick);
    const move = (e: PointerEvent) => {
      pos.current.tx = e.clientX;
      pos.current.ty = e.clientY;
    };
    addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
    };
  }, [canPreview]);

  // Swap the preview's content and play the dissolve for image rows.
  useEffect(() => {
    if (!canPreview || !active?.image || !previewCanvas.current) return;
    const key = active.key;
    const cv = previewCanvas.current;
    // cover the new image right away so it never flashes before the dither
    cv.dataset.state = reducedMotion() ? "done" : "";
    if (cv.dataset.state === "done") return;
    reveal(cv, active.image, 560, () => activeKey.current === key);
  }, [active, canPreview]);

  // Phone: thumbnails below the fold start dithered and resolve when their
  // row reaches the middle of the screen; that row is also marked active.
  useEffect(() => {
    // (hydration renders as touch first; skip if this is really a preview device)
    if (canPreview || (variant === "index" && getPreview()) || !list.current) return;
    const rowsEl = Array.from(list.current.querySelectorAll<HTMLElement>("[data-row]"));
    if (!reducedMotion()) {
      for (const r of rowsEl) {
        const cv = r.querySelector<HTMLCanvasElement>("canvas");
        const src = r.dataset.img;
        if (!cv || !src || r.getBoundingClientRect().top < innerHeight) continue;
        cv.dataset.state = "arm";
        paint(cv, src).then((ok) => { if (!ok) cv.dataset.state = "done"; });
      }
    }
    // Exactly one active row: the one whose centre is nearest the screen's,
    // as long as it is within the middle half of the screen.
    let raf = 0;
    let current: HTMLElement | null = null;
    const pick = () => {
      raf = 0;
      const mid = innerHeight / 2;
      let best: HTMLElement | null = null;
      let dist = innerHeight / 4;
      for (const r of rowsEl) {
        const b = r.getBoundingClientRect();
        const d = Math.abs(b.top + b.height / 2 - mid);
        if (d < dist) { dist = d; best = r; }
      }
      if (best === current) return;
      current?.removeAttribute("data-active");
      best?.setAttribute("data-active", "");
      current = best;
      const cv = best?.querySelector<HTMLCanvasElement>("canvas");
      const src = best?.dataset.img;
      if (cv && src && cv.dataset.state === "arm") reveal(cv, src, 700, () => true);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(pick); };
    pick();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      current?.removeAttribute("data-active");
    };
  }, [canPreview, variant]);

  const show = (row: WorkRow, at?: { x: number; y: number }) => {
    if (!canPreview) return;
    const p = pos.current;
    if (!p.on) {
      const start = at ?? { x: p.tx, y: p.ty };
      p.x = p.tx = start.x;
      p.y = p.ty = start.y;
    } else if (at) {
      p.tx = at.x;
      p.ty = at.y;
    }
    p.on = true;
    activeKey.current = row.key;
    setActive(row);
  };
  const hide = () => {
    pos.current.on = false;
    activeKey.current = null;
    setActive(null);
  };

  return (
    <>
      <ul ref={list} className="windex" data-variant={variant} onPointerLeave={hide}>
        {rows.map((row, i) => {
          const title = <span className="wname">{row.title}</span>;
          const thumb = row.image ? (
            <span className="wthumb" aria-hidden="true">
              {/* Lazy: hidden where the cursor preview replaces thumbnails, so it never
                  downloads there; the dissolve waits for decode() before uncovering. */}
              <Image
                src={row.image}
                alt=""
                fill
                sizes={
                  variant === "gallery"
                    ? "(min-width: 1024px) 700px, 92vw"
                    : "(min-width: 1024px) 80vw, 92vw"
                }
                className="object-cover"
              />
              <canvas />
            </span>
          ) : null;
          return (
            <li key={row.key} data-row="" data-img={row.image ?? undefined}>
              <Link
                href={row.href}
                className="wrow"
                data-cur="view"
                transitionTypes={row.slug ? ["nav-forward"] : undefined}
                onPointerEnter={(e) => show(row, { x: e.clientX, y: e.clientY })}
                onFocus={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  show(row, { x: r.right - 520, y: r.top + r.height / 2 });
                }}
                onBlur={hide}
              >
                <span className="wnum">{String(i + 1).padStart(2, "0")}</span>
                {row.slug ? (
                  <ViewTransition name={`project-title-${row.slug}`} share="morph" default="none">
                    {title}
                  </ViewTransition>
                ) : (
                  title
                )}
                <span className="wmeta">{row.meta}</span>
                <span className="warrow" aria-hidden="true">
                  <ArrowUpRight className="size-[18px]" />
                </span>
                {thumb &&
                  (row.slug && !canPreview ? (
                    <ViewTransition name={`project-${row.slug}`} share="morph" default="none">
                      {thumb}
                    </ViewTransition>
                  ) : (
                    thumb
                  ))}
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Portalled: an ancestor with a transform (e.g. a finished entrance
          animation) would otherwise trap this fixed element off-screen. */}
      {canPreview && createPortal(
        <div ref={preview} className="wpreview" data-on={active ? "" : undefined} aria-hidden="true">
          {active?.role ? (
            <div className="wcard">
              <div>
                <p className="wcard-title">{active.title}</p>
                <p className="wcard-role">{active.role.title}</p>
              </div>
              <ul>
                {active.role.facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          ) : active?.image ? (
            // Named for the hovered project only, so clicking grows the preview
            // into the case page's cover. Phone thumbnails are unnamed here
            // (canPreview), so the name is unique on the page.
            <ViewTransition
              key={active.key}
              name={active.slug ? `project-${active.slug}` : undefined}
              share="morph"
              default="none"
            >
              <span className="wpimg">
                {/* eslint-disable-next-line @next/next/no-img-element -- same-origin optimizer URL, swapped per row */}
                <img src={optimized(active.image, 640)} alt="" />
                <canvas ref={previewCanvas} />
              </span>
            </ViewTransition>
          ) : null}
        </div>,
        document.body,
      )}
    </>
  );
}
