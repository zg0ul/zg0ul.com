"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Wordmark } from "./ZMark";
import { contact } from "@/content/profile";

const links = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/resume", label: "Résumé" },
];

export default function SiteNav() {
  const pathname = usePathname();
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
    sheet.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      refocus.current = true;
      setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.removeAttribute("data-menu");
      behind.forEach((el) => el.removeAttribute("inert"));
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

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
          <div className="bar rounded-full px-2.5" data-open={open || undefined}>
            <div className="flex h-15 items-center justify-between gap-4 pl-2">
              <Link
                href="/"
                aria-label="zg0ul, home"
                className="nav-logo text-neon inline-flex min-h-11 items-center"
              >
                <span className="nav-wm">
                  <Wordmark className="mark-draw h-[30px] w-auto" />
                </span>
              </Link>

              <nav aria-label="Primary" className="hidden md:block">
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

              <div className="flex items-center gap-2">
                <Link className="btn btn-p btn-sm" href="/#contact">
                  Let&apos;s talk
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
                  aria-label={open ? "Close menu" : "Open menu"}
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
        <nav aria-label="Menu">
          <ul>
            {links.map((l, i) => (
              <li key={l.href} style={{ "--i": i } as React.CSSProperties}>
                <Link
                  href={l.href}
                  className="mm-link"
                  aria-current={isActive(l.href) ? "page" : undefined}
                >
                  <span className="mm-label">
                    {[...l.label].map((c, k) => (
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
            Say hello
          </p>
          <a className="mm-mail" href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
          <div className="flex flex-wrap gap-2">
            <a className="btn btn-g btn-sm" href={contact.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a className="btn btn-g btn-sm" href={contact.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
