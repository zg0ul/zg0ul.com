"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight } from "lucide-react";
import { Wordmark } from "./ZMark";
import { cityPath } from "@/lib/classic-navigation";
import { contact } from "@/content/profile";

const navigation = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/resume", label: "Résumé" },
];

function onHashChange(update:()=>void) {
  window.addEventListener("hashchange",update);
  return ()=>window.removeEventListener("hashchange",update);
}

export default function SiteNav({ city }: { city: string | null }) {
  const pathname = usePathname();
  const hash=useSyncExternalStore(onHashChange,()=>window.location.hash,()=>"");
  const cityHref=city ? city+cityPath(pathname,hash) : undefined;
  const ar = pathname.split("/")[1] === "ar";
  const root = ar ? "/ar" : "/";
  const links = navigation.map((link, i) =>
    ar
      ? {
          href: i === 0 ? root : root + link.href,
          label: ["الرئيسية", "أعمالي", "نبذة", "السيرة الذاتية"][i],
        }
      : link,
  );
  const [open, setOpen] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  // Return focus to the burger only when the menu was dismissed in place
  // (Escape or the burger); a navigation moves focus on its own.
  const refocus = useRef(false);

  useEffect(() => setOpen(false), [pathname]);

  // While the phone menu is open: lock page scroll, make the page behind it
  // inert (so Tab stays in the header and menu), close on Escape.
  useEffect(() => {
    if (!open) {
      if (refocus.current) burger.current?.focus();
      refocus.current = false;
      return;
    }
    const root = document.documentElement;
    const behind = [
      document.getElementById("main"),
      document.querySelector("body > footer, #main ~ footer"),
    ].filter(Boolean) as HTMLElement[];
    root.setAttribute("data-menu", "");
    behind.forEach((el) => el.setAttribute("inert", ""));
    sheet.current
      ?.querySelector<HTMLElement>("a")
      ?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      refocus.current = true;
      setOpen(false);
    };
    const desktop = matchMedia("(min-width: 48rem)");
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    window.addEventListener("keydown", onKey);
    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      root.removeAttribute("data-menu");
      behind.forEach((el) => el.removeAttribute("inert"));
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) =>
    href === root ? pathname === root : pathname.startsWith(href);

  return (
    <>
      <header
        className="site-nav hero-in"
        style={
          {
            "--d": "0.05s",
            viewTransitionName: "site-header",
          } as React.CSSProperties
        }
      >
        <div className="wrap">
          <div
            className="bar rounded-full px-2.5"
            data-open={open || undefined}
          >
            <div className="flex h-15 items-center justify-between gap-1 ps-1">
              <Link
                href={root}
                aria-label={ar ? "الصفحة الرئيسية" : "zg0ul, home"}
                className="nav-logo text-neon inline-flex min-h-11 items-center"
              >
                <span className="nav-wm">
                  <Wordmark className="mark-draw h-[30px] w-auto" />
                </span>
              </Link>

              <nav
                aria-label={ar ? "التنقّل الرئيسي" : "Primary"}
                className="hidden md:block"
              >
                <ul className="flex items-center">
                  {links.map((l) => (
                    <li key={l.href}>
                      <Link
                        className="nl"
                        href={l.href}
                        aria-current={isActive(l.href) ? "page" : undefined}
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="flex items-center gap-1">
                <Switches cityHref={cityHref} />
                <Link className="btn btn-p btn-sm" href={root + "#contact"}>
                  {ar ? "تواصل" : "Let's talk"}
                  <ArrowRight
                    className="size-[15px]"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                </Link>
                <button
                  ref={burger}
                  type="button"
                  className="burger md:hidden"
                  data-open={open || undefined}
                  aria-expanded={open}
                  aria-controls="mobile-menu"
                  aria-label={
                    ar
                      ? open
                        ? "أغلق القائمة"
                        : "افتح القائمة"
                      : open
                        ? "Close menu"
                        : "Open menu"
                  }
                  onClick={() => {
                    refocus.current = open;
                    setOpen((o) => !o);
                  }}
                >
                  <i />
                  <i />
                </button>
              </div>
            </div>
            <i className="nav-prog" aria-hidden="true" />
          </div>
        </div>
      </header>

      {/* Outside the header: the bar's backdrop-filter would otherwise become
          the containing block of this fixed sheet. */}
      <div
        ref={sheet}
        id="mobile-menu"
        className="menu-sheet md:hidden"
        data-open={open || undefined}
        inert={!open}
      >
        <nav aria-label={ar ? "القائمة" : "Menu"}>
          <ul>
            {links.map((l, i) => (
              <li key={l.href} style={{ "--i": i } as React.CSSProperties}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="mm-link"
                  aria-current={isActive(l.href) ? "page" : undefined}
                >
                  <span className="mm-label">
                    {(ar ? [l.label] : [...l.label]).map((c, k) => (
                      <span
                        key={k}
                        className="mm-ch"
                        style={{ "--c": k } as React.CSSProperties}
                      >
                        {c}
                      </span>
                    ))}
                  </span>
                  <span className="mm-num" aria-hidden="true">
                    0{i + 1}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mm-foot">
          <p className="text-dim text-[13px] tracking-[0.07em] uppercase">
            {ar ? "راسلني" : "Say hello"}
          </p>
          <a dir="ltr" className="mm-mail" href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
          <div className="flex flex-wrap gap-2">
            {cityHref && <a
              className="btn btn-g btn-sm"
              href={cityHref}
            >
              {ar ? "المدينة التفاعلية" : "Interactive city"}
            </a>}
            <a
              className="btn btn-g btn-sm"
              href={contact.github}
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
            <a
              className="btn btn-g btn-sm"
              href={contact.linkedin}
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </>
  );
}

export function Switches({
  cityHref,
  standalone = false,
}: {
  cityHref?: string;
  standalone?: boolean;
}) {
  const path = usePathname();
  const ar = path.split("/")[1] === "ar";
  const other = ar ? path.slice(3) || "/" : path === "/" ? "/ar" : "/ar" + path;
  return (
    <>
      {cityHref && <a
        href={cityHref}
        className={standalone ? "nl" : "nl hidden md:inline-flex"}
      >
        {ar ? "المدينة" : "City"}
      </a>}
      <a
        className="nl lang-link"
        lang={ar ? "en" : "ar"}
        hrefLang={ar ? "en" : "ar"}
        href={other}
        onClick={(event) => {
          event.currentTarget.href = other + location.search + location.hash;
        }}
      >
        {ar ? "EN" : "العربية"}
      </a>
    </>
  );
}
