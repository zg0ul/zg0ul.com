"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function Error({ reset }: { reset: () => void }) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-4 text-center">
      <p className="kicker mb-4">Something broke</p>
      <h1 className="font-display text-[clamp(44px,7vw,88px)] leading-[0.92] font-[750] tracking-[-0.055em]">
        That wasn&apos;t supposed to happen.
      </h1>
      <p className="text-body mt-6 max-w-md text-lg">
        Try again, and if it keeps happening, email me at{" "}
        <a
          className="text-neon underline underline-offset-4"
          href="mailto:mohammad@zg0ul.com"
        >
          mohammad@zg0ul.com
        </a>
        .
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-p">
          <RotateCcw className="size-4" aria-hidden="true" />
          Try again
        </button>
        <Link className="btn btn-g" href="/">
          Back home
        </Link>
      </div>
    </main>
  );
}
