"use client";

import { useEffect, useRef } from "react";

// Three tiny looping scenes drawn in the site's dither cells: a web page
// assembling under a cursor, a phone list scrolling with a tap, and a pixel
// cat getting tagged by a scan. They run at ~11fps only while on screen and
// with the tab visible; reduced motion draws one finished frame.

type Kind = "web" | "phone" | "ai";
const SCENES: { kind: Kind; label: string }[] = [
  { kind: "web", label: "Web platforms" },
  { kind: "phone", label: "Mobile apps" },
  { kind: "ai", label: "AI tools" },
];
const COLS = 40;
const G1 = "#74c56b";
const G2 = "rgba(116,197,107,.35)";
const C = "#f4f5f2";
const D = "rgba(244,245,242,.18)";
const BG = "#0e1015";
const CAT = ["..#.....#..", ".###...###.", ".#########.", "##.##.##.##", "###########", "####.#.####", ".#########.", "..#######..", "...##.##..."];
// a frame from each loop that reads as "done", for reduced motion
const STILL: Record<Kind, number> = { web: 20, phone: 8, ai: 30 };

function draw(cv: HTMLCanvasElement, kind: Kind, f: number) {
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  const W = cv.width;
  const H = cv.height;
  const c = W / COLS;
  const rows = Math.floor(H / c);
  const gap = Math.max(1, c * 0.14);
  ctx.clearRect(0, 0, W, H);
  const px = (x: number, y: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x * c), Math.round(y * c), Math.ceil(c - gap), Math.ceil(c - gap));
  };
  const box = (x: number, y: number, w: number, h: number, col: string) => {
    for (let i = 0; i < w; i++) { px(x + i, y, col); px(x + i, y + h - 1, col); }
    for (let j = 1; j < h - 1; j++) { px(x, y + j, col); px(x + w - 1, y + j, col); }
  };
  const fill = (x: number, y: number, w: number, h: number, col: string) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col);
  };
  const oy = Math.floor((rows - 28) / 2);

  if (kind === "web") {
    const s = f % 40;
    box(4, oy, 32, 26, D);
    fill(5, oy + 1, 30, 1, D);
    px(6, oy + 1, G1); px(8, oy + 1, C);
    if (s > 3) fill(7, oy + 4, 14, 2, C);
    if (s > 6) fill(7, oy + 7, 22, 1, D);
    if (s > 8) fill(7, oy + 9, 18, 1, D);
    if (s > 11) fill(7, oy + 12, 8, 3, G1);
    for (let k = 0; k < 3; k++) if (s > 14 + k * 3) box(7 + k * 9, oy + 17, 8, 6, k === 1 ? G1 : D);
    // cursor glides to the button, then clicks it
    const cx = s < 22 ? 30 - Math.min(18, ((s - 4) * 1.2) | 0) : 12;
    const cy = s < 22 ? oy + 22 - Math.min(9, ((s - 4) * 0.6) | 0) : oy + 13;
    if (s > 4) for (const [a, b] of [[0, 0], [0, 1], [0, 2], [0, 3], [1, 1], [1, 2], [2, 2]]) px(cx + a, cy + b, C);
    if (s > 24 && s < 30) box(10, oy + 11, 7 + ((s - 24) % 3), 5, G2);
  } else if (kind === "phone") {
    box(13, oy, 14, 27, D);
    fill(18, oy + 1, 4, 1, D);
    const sh = f % 14;
    for (let k = 0; k < 6; k++) {
      const y = oy + 3 + k * 4 - (sh % 4);
      if (y < oy + 2 || y > oy + 22) continue;
      px(15, y, k % 2 ? G1 : C);
      fill(17, y, 7 - (k % 3), 1, D);
      fill(17, y + 1, 4, 1, D);
    }
    fill(14, oy + 23, 12, 3, BG);
    fill(15, oy + 24, 10, 1, D);
    const t = f % 18;
    if (t < 6) box(20 - t, oy + 13 - t, 1 + t * 2, 1 + t * 2, t < 2 ? C : G2);
  } else {
    const x0 = 14;
    const y0 = oy + 9;
    for (let y = 0; y < 26; y++) for (let x = 4; x < 36; x++) if ((x * 7 + y * 13) % 11 === 0) px(x, oy + y, D);
    CAT.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        if (ch === "#") px(x0 + x, y0 + y, y === 3 && (x === 2 || x === 5 || x === 8) ? BG : C);
      }),
    );
    const s = f % 36;
    if (s < 22) fill(4, oy + (((s * 1.2) | 0) % 28), 32, 1, G2);
    else {
      box(x0 - 2, y0 - 2, 15, 13, G1);
      ctx.fillStyle = BG;
      ctx.fillRect((x0 - 2) * c, (y0 - 5) * c, 9 * c, 3 * c);
      ctx.fillStyle = G1;
      ctx.font = `600 ${c * 2.2}px ui-monospace, monospace`;
      ctx.textBaseline = "top";
      ctx.textAlign="left";
      ctx.fillText(document.documentElement.lang==="ar"?"قط":"cat", (x0 - 1.4) * c, (y0 - 4.6) * c);
    }
  }
}

export default function PixelScenes({ar}:{ar:boolean}) {
  const root = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const canvases = Array.from(el.querySelectorAll<HTMLCanvasElement>("canvas"));
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let timer = 0;
    let onScreen = false;

    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      for (const cv of canvases) {
        cv.width = Math.round(cv.offsetWidth * dpr);
        cv.height = Math.round(cv.offsetHeight * dpr);
      }
    };
    const paintAll = (f: (k: Kind) => number) =>
      canvases.forEach((cv) => draw(cv, cv.dataset.kind as Kind, f(cv.dataset.kind as Kind)));
    const stop = () => { clearInterval(timer); timer = 0; };
    const start = () => {
      stop();
      if (reduce.matches) { paintAll((k) => STILL[k]); return; }
      if (!onScreen || document.hidden) return;
      timer = window.setInterval(() => { frame++; paintAll(() => frame); }, 90);
    };

    size();
    paintAll((k) => STILL[k]);
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; start(); });
    io.observe(el);
    const onResize = () => { size(); paintAll((k) => (reduce.matches ? STILL[k] : frame)); };
    addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", start);
    reduce.addEventListener("change", start);
    return () => {
      stop();
      io.disconnect();
      removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", start);
      reduce.removeEventListener("change", start);
    };
  }, []);

  return (
    <ul ref={root} className="pscenes">
      {SCENES.map((s) => (
        <li key={s.kind}>
          <canvas data-kind={s.kind} aria-hidden="true" />
          <span>{ar?{web:"منصات ويب",phone:"تطبيقات موبايل",ai:"أدوات ذكاء اصطناعي"}[s.kind]:s.label}</span>
        </li>
      ))}
    </ul>
  );
}
