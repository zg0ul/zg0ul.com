"use client";

import { createContext, useLayoutEffect, useState } from "react";
import { usePathname } from "next/navigation";

// The browser's Back and Forward buttons. React skips <ViewTransition> for them
// (it must swap the page synchronously so scroll can be restored), which left a
// blank page replaying its entrance. So a page reached that way starts finished
// (site.css "returning"), and whatever both pages mark with the same
// data-shared name, a project's cover and title, flies to its new place.

type Part = { name: string; node: HTMLElement; box: DOMRect; font: number; radius: number };
type Leaving = { path: string; swiped: boolean; parts: Part[] };
let leaving: Leaving | null = null;
let last = "";

const MS = 520;

/** How the visitor got to this page, and the path they came from. */
export const Arrival = createContext<{ how?: "back" | "swipe" | "up"; from: string }>({ from: "" });

const seen = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  return (
    r.width > 0 && r.bottom > 0 && r.top < innerHeight &&
    el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  );
};

function capture(el: HTMLElement): Part {
  const cs = getComputedStyle(el);
  const box = el.getBoundingClientRect();
  const node = el.cloneNode(true) as HTMLElement;
  node.removeAttribute("id");
  node.removeAttribute("data-shared");
  node.querySelectorAll("canvas").forEach((c) => c.remove());
  node.querySelectorAll("img").forEach((i) => (i.decoding = "sync"));
  node.setAttribute("aria-hidden", "true");
  Object.assign(node.style, {
    position: "fixed", zIndex: "30", margin: "0", maxWidth: "none", aspectRatio: "auto",
    pointerEvents: "none", visibility: "visible", transition: "color 0.3s",
    font: cs.font, letterSpacing: cs.letterSpacing, color: cs.color,
    left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`,
  });
  return { name: el.dataset.shared!, node, box, font: parseFloat(cs.fontSize), radius: parseFloat(cs.borderRadius) || 0 };
}

function leave(e: PopStateEvent) {
  if (location.pathname === last) return; // only the #hash changed
  // the browser restores the scroll position; smooth scrolling would replay the trip
  document.documentElement.style.scrollBehavior = "auto";
  const swiped = e.hasUAVisualTransition;
  const still = swiped || matchMedia("(prefers-reduced-motion: reduce)").matches;
  leaving = {
    path: location.pathname,
    swiped,
    parts: still ? [] : [...document.querySelectorAll<HTMLElement>("[data-shared]")].filter(seen).map(capture),
  };
}
// Here and not in an effect: window listeners run in the order they were added,
// and this one has to read the old page before the router's swaps it.
if (typeof window !== "undefined") addEventListener("popstate", leave);

// Moves the captured parts onto their matches in `page`. The target is read
// again on every frame, so restored or live scrolling never leaves it behind.
function fly(parts: Part[], page: HTMLElement) {
  const find = (p: Part) => [...page.querySelectorAll<HTMLElement>(`[data-shared="${p.name}"]`)];
  let flying = parts
    .filter((p) => find(p).length)
    .map((p) => ({ ...p, to: undefined as HTMLElement | undefined }));
  // a whole list matching is the same page in the other language, not one project
  if (flying.length > 2) flying = [];
  flying.forEach((p) => document.body.append(p.node));

  const land = (p: (typeof flying)[number]) => {
    p.node.remove();
    p.to?.style.removeProperty("visibility");
    flying = flying.filter((q) => q !== p);
  };
  const mix = (a: number, b: number, k: number) => a + (b - a) * k;
  const rtl = document.documentElement.dir === "rtl";
  const t0 = performance.now();
  let raf = 0;
  const frame = (now: number) => {
    const t = Math.min(1, Math.max(0, now - t0) / MS);
    const k = 1 - (1 - t) ** 4;
    for (const p of flying) {
      if (!p.to) {
        p.to = find(p).find(seen);
        if (!p.to && t > 0.3) land(p);
        if (!p.to) continue;
        const [from, to] = [p.node, p.to].map((el) => el.querySelector("img"));
        if (from && to) from.className = to.className;
        p.to.style.visibility = "hidden";
        p.node.style.color = getComputedStyle(p.to).color;
      }
      const a = p.box;
      const b = p.to.getBoundingClientRect();
      const css = p.node.style;
      if (p.node.querySelector("img")) {
        css.left = `${mix(a.left, b.left, k)}px`;
        css.top = `${mix(a.top, b.top, k)}px`;
        css.width = `${mix(a.width, b.width, k)}px`;
        css.height = `${mix(a.height, b.height, k)}px`;
        css.borderRadius = `${mix(p.radius, parseFloat(getComputedStyle(p.to).borderRadius) || 0, k)}px`;
      } else {
        const scale = parseFloat(getComputedStyle(p.to).fontSize) / p.font;
        const x = rtl ? b.right - a.right : b.left - a.left;
        const y = b.top + b.height / 2 - a.top - a.height / 2;
        css.transformOrigin = rtl ? "right" : "left";
        css.transform = `translate(${x * k}px, ${y * k}px) scale(${mix(1, scale, k)})`;
      }
      if (t === 1) land(p);
    }
    if (flying.length) raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    flying.forEach(land);
  };
}

// Keyed by path: Next keeps the template mounted between /projects and
// /projects/[slug], and each arrival needs a fresh start.
export default function PageArrival({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return <Page key={path} path={path}>{children}</Page>;
}

function Page({ path, children }: { path: string; children: React.ReactNode }) {
  const [arrival] = useState(() => {
    const via = leaving?.path === path ? leaving : null;
    // the breadcrumb, from a project up to the list it came from
    const up = path.endsWith("/projects") && last.startsWith(`${path}/`);
    const how = via ? (via.swiped ? "swipe" : "back") : up ? "up" : undefined;
    return { how, from: last, parts: via?.parts ?? [] } as const;
  });
  const [page, setPage] = useState<HTMLElement | null>(null);

  useLayoutEffect(() => {
    last = path;
  }, [path]);

  useLayoutEffect(() => {
    leaving = null;
    if (!page || !arrival.how || arrival.how === "up") return;
    page.dataset.landing = "";
    const stop = fly(arrival.parts, page);
    const settle = () => {
      delete page.dataset.landing;
      document.documentElement.style.removeProperty("scroll-behavior");
    };
    const timer = setTimeout(settle, MS + 80);
    return () => {
      clearTimeout(timer);
      stop();
      settle();
    };
  }, [arrival, page]);

  return (
    <Arrival value={arrival}>
      <div ref={setPage} data-arrival={arrival.how}>
        {children}
      </div>
    </Arrival>
  );
}
