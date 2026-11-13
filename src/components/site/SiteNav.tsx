"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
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

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      className="site-nav hero-in"
      style={{ "--d": "0.05s" } as React.CSSProperties}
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
                className="text-foreground inline-flex size-11 items-center justify-center rounded-full md:hidden"
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? "Close menu" : "Open menu"}
                onClick={() => setOpen((o) => !o)}
              >
                {open ? <X className="size-5" /> : <Menu className="size-5" />}
              </button>
            </div>
          </div>

          {open && (
            <nav
              id="mobile-menu"
              aria-label="Primary"
              className="border-line border-t px-2 pt-2 pb-4 md:hidden"
            >
              <ul className="flex flex-col">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={isActive(l.href) ? "page" : undefined}
                      className="font-display aria-[current=page]:text-neon flex min-h-12 items-center text-2xl font-semibold tracking-tight"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
