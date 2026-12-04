"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { roleAnchor, type Role } from "@/content/profile";

const cols = "md:grid-cols-[180px_1fr_1.25fr_44px]";

// Experience list; each row expands to the full role details.
// A link to "#xp-<company>" (e.g. from the work list) opens that row.
export default function ExperienceRows({ roles }: { roles: Role[] }) {
  const [open, setOpen] = useState<number[]>([]);
  const [flash, setFlash] = useState<number | null>(null);
  const toggle = (i: number) =>
    setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]));

  useEffect(() => {
    const openFor = (hash: string) => {
      const i = roles.findIndex((r) => `#${roleAnchor(r.company)}` === hash);
      if (i < 0) return;
      setOpen((o) => (o.includes(i) ? o : [...o, i]));
      setFlash(i);
      window.setTimeout(() => setFlash(null), 1600);
    };
    openFor(location.hash);
    const onHash = () => openFor(location.hash);
    // Clicking a link to the hash already in the URL fires no hashchange.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href*='#xp-']");
      if (a) openFor(new URL((a as HTMLAnchorElement).href).hash);
    };
    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick);
    };
  }, [roles]);

  return (
    <ol className="border-line border-b">
      {roles.map((r, i) => {
        const isOpen = open.includes(i);
        return (
          <li
            key={r.company}
            id={roleAnchor(r.company)}
            className="xp rv up border-line border-t"
            data-open={isOpen || undefined}
            data-flash={flash === i || undefined}
            style={{ "--d": `${i * 0.06}s` } as React.CSSProperties}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`xp-${i}`}
              onClick={() => toggle(i)}
              className={`grid w-full gap-x-8 gap-y-2 px-2 py-7 text-left md:items-baseline md:px-6 ${cols}`}
            >
              <span
                className={`text-[15px] tabular-nums ${i === 0 ? "text-neon" : "text-dim"}`}
              >
                {r.period}
              </span>
              <span className="block">
                <span className="co font-display block text-[clamp(24px,2.4vw,30px)] font-semibold tracking-[-0.03em]">
                  {r.company}
                </span>
                <span className="text-body mt-1 block text-[15px]">
                  {r.title}
                  {r.meta && ` · ${r.meta}`}
                </span>
              </span>
              <span className="text-body pr-12 text-base leading-relaxed md:pr-0">
                {r.short}
              </span>
              <span
                className="xp-toggle border-line-strong absolute top-7 right-2 inline-flex size-11 items-center justify-center rounded-full border md:static md:justify-self-end"
                aria-hidden="true"
              >
                <Plus className="size-4" />
              </span>
            </button>

            <div
              id={`xp-${i}`}
              className="xp-panel"
              data-open={isOpen || undefined}
              inert={!isOpen}
            >
              <div className="min-h-0 overflow-hidden">
                <div className={`grid gap-x-8 px-2 pb-8 md:px-6 ${cols}`}>
                  <span className="hidden md:block" />
                  <div className="md:col-span-2">
                    <ul className="text-body flex flex-col gap-2.5 text-[15px] leading-relaxed">
                      {r.bullets.map((b) => (
                        <li key={b} className="flex gap-3">
                          <span
                            className="bg-neon mt-2.5 size-1.5 flex-none rounded-full"
                            aria-hidden="true"
                          />
                          {b}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {r.stack.map((t) => (
                        <span key={t} className="pill">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
