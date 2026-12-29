"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function Error({ reset }: { reset: () => void }) {
  const ar = usePathname().split("/")[1] === "ar";
  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-4 text-center">
      <p className="kicker mb-4">{ar ? "حدث خطأ" : "Something broke"}</p>
      <h1 className="font-display text-[clamp(44px,7vw,88px)] leading-[0.92] font-[750] tracking-[-0.04em]">
        {ar ? "تعذّر عرض الصفحة." : "That wasn't supposed to happen."}
      </h1>
      <p className="text-body mt-6 max-w-md text-lg">
        {ar
          ? "حاول مرة أخرى. إذا استمرت المشكلة، راسلني على "
          : "Try again, and if it keeps happening, email me at "}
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
          {ar ? "أعد المحاولة" : "Try again"}
        </button>
        <Link className="btn btn-g" href={ar ? "/ar" : "/"}>
          {ar ? "الرئيسية" : "Back home"}
        </Link>
      </div>
    </main>
  );
}
