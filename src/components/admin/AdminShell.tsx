"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";
import ZMark from "@/components/site/ZMark";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/insights", label: "Insights" },
  { href: "/admin/analytics", label: "Analytics (old)" },
];

// Top bar for every admin page except the login screen.
export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);

  if (pathname === "/admin/login") return <>{children}</>;

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const logout = async () => {
    setLeaving(true);
    const res = await fetch("/api/admin/logout", { method: "POST" }).catch(
      () => null,
    );
    if (res?.ok) {
      router.replace("/admin/login");
      router.refresh();
    } else {
      toast.error("Couldn't log out. Try again.");
      setLeaving(false);
    }
  };

  return (
    <>
      <header className="border-line sticky top-0 z-40 border-b bg-[rgb(10_11_15/0.85)] backdrop-blur-[14px]">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
          <Link
            href="/admin"
            className="text-neon inline-flex min-h-11 items-center gap-2.5"
          >
            <ZMark className="h-7 w-8" />
            <span className="text-foreground font-mono text-sm">
              zg0ul <span className="text-faint">/ admin</span>
            </span>
          </Link>
          <nav
            aria-label="Admin"
            className="flex flex-1 items-center gap-1 overflow-x-auto"
          >
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className="text-dim hover:text-foreground aria-[current=page]:bg-surface-3 aria-[current=page]:text-foreground inline-flex min-h-10 items-center rounded-full px-4 text-sm whitespace-nowrap transition-colors"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="text-dim hover:text-foreground hidden min-h-10 items-center gap-1.5 text-sm sm:inline-flex"
          >
            View site <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={logout}
            disabled={leaving}
            className="border-line-strong text-body inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm transition-colors hover:border-red-400/60 hover:text-red-300 disabled:opacity-60"
          >
            {leaving ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="size-4" aria-hidden="true" />
            )}
            Log out
          </button>
        </div>
      </header>
      {children}
    </>
  );
}
