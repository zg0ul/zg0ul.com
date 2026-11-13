"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import ZMark from "./ZMark";

const links = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/resume", label: "Résumé" },
];

export default function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  // While the mobile menu is open: lock page scroll, close on Escape.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.setAttribute("data-menu", "");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      root.removeAttribute("data-menu");
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      <div
        className="menu-backdrop md:hidden"
        data-open={open || undefined}
        aria-hidden="true"
        onClick={() => setOpen(false)}
      />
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
            className="bar rounded-[28px] px-2.5 md:rounded-full"
            data-open={open || undefined}
          >
            <div className="flex h-15 items-center justify-between gap-4 pl-2">
              <Link
                href="/"
                aria-label="zg0ul, home"
                className="text-neon inline-flex min-h-11 items-center gap-2.5"
              >
                <ZMark className="h-[34px] w-10" />
                <span className="text-foreground font-mono text-base font-medium">
                  zg0ul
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
                  type="button"
                  className="burger md:hidden"
                  data-open={open || undefined}
                  aria-expanded={open}
                  aria-controls="mobile-menu"
                  aria-label={open ? "Close menu" : "Open menu"}
                  onClick={() => setOpen((o) => !o)}
                >
                  <i />
                  <i />
                </button>
              </div>
            </div>

            <div
              id="mobile-menu"
              className="menu-panel md:hidden"
              data-open={open || undefined}
              inert={!open}
            >
              <nav aria-label="Primary" className="min-h-0 overflow-hidden">
                <ul className="border-line flex flex-col border-t px-2 pt-3 pb-5">
                  {links.map((l, i) => (
                    <li
                      key={l.href}
                      style={{ "--i": i } as React.CSSProperties}
                    >
                      <Link
                        href={l.href}
                        aria-current={isActive(l.href) ? "page" : undefined}
                        className="font-display aria-[current=page]:text-neon flex min-h-13 items-center justify-between text-[32px] font-semibold tracking-[-0.03em]"
                      >
                        {l.label}
                        <span className="text-faint font-mono text-xs font-normal tracking-normal">
                          0{i + 1}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
