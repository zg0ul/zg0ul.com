import Link from "next/link";
import { ArrowRight } from "lucide-react";
import LetterRise from "@/components/site/LetterRise";
import ZMark from "@/components/site/ZMark";

export default function NotFound() {
  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-4 text-center">
      <div
        className="halo top-1/2 left-1/2 size-[640px] -translate-x-1/2 -translate-y-1/2"
        aria-hidden="true"
      />
      <Link
        href="/"
        aria-label="zg0ul, home"
        className="text-neon relative mb-10"
      >
        <ZMark className="h-10 w-12" />
      </Link>
      <p className="kicker relative mb-4">Error 404</p>
      <LetterRise
        as="h1"
        hero
        lines="Lost the thread."
        step={0.035}
        className="font-display relative text-[clamp(48px,9vw,112px)] leading-[0.9] font-[750] tracking-[-0.055em]"
      />
      <p className="text-dim relative mt-6 max-w-md text-lg">
        This page doesn&apos;t exist, or it moved.
      </p>
      <div className="relative mt-10 flex flex-wrap justify-center gap-3">
        <Link className="btn btn-p" href="/">
          Back home
          <ArrowRight className="size-4" strokeWidth={2.2} aria-hidden="true" />
        </Link>
        <Link className="btn btn-g" href="/projects">
          See projects
        </Link>
      </div>
    </main>
  );
}
