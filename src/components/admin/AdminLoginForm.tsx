"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";

const field =
  "w-full rounded-2xl border border-line bg-surface-2 px-5 py-4 text-base text-foreground placeholder:text-faint outline-none transition-colors focus:border-neon";

export default function AdminLoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form)),
      });
      if (res.ok) {
        router.replace("/admin");
        router.refresh();
        return;
      }
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Sign-in failed");
    } catch {
      setError("Network error. Try again.");
    }
    setPending(false);
  };

  return (
    <form
      onSubmit={onSubmit}
      className="bcard w-full max-w-md md:p-10"
      noValidate
    >
      <p className="kicker mb-3">Admin</p>
      <h1 className="font-display mb-8 text-4xl font-bold tracking-[-0.04em]">
        Sign in
      </h1>
      <div className="grid gap-4">
        <div>
          <label htmlFor="email" className="label mb-2 block">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            className={field}
          />
        </div>
        <div>
          <label htmlFor="password" className="label mb-2 block">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className={field}
          />
        </div>
        <div>
          <label htmlFor="code" className="label mb-2 block">
            Authenticator code
          </label>
          <input
            id="code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            placeholder="123456"
            className={`${field} font-mono tracking-[0.3em]`}
          />
        </div>
        <p role="alert" className="min-h-5 text-sm text-red-300">
          {error}
        </p>
        <button
          type="submit"
          disabled={pending}
          className="btn btn-p justify-center disabled:opacity-60"
        >
          {pending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : null}
          {pending ? "Signing in…" : "Sign in"}
          {!pending && (
            <ArrowRight
              className="size-4"
              strokeWidth={2.2}
              aria-hidden="true"
            />
          )}
        </button>
      </div>
    </form>
  );
}
