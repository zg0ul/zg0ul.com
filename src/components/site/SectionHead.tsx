import { cn } from "@/lib/utils";
import LetterRise from "./LetterRise";

interface SectionHeadProps {
  num: string;
  label: string;
  title: string;
  id: string;
  className?: string;
  /** Extra content on the right (e.g. a link button). */
  aside?: React.ReactNode;
}

// "01 — Label" kicker + letter-rise title; animates when scrolled into view.
export default function SectionHead({
  num,
  label,
  title,
  id,
  className,
  aside,
}: SectionHeadProps) {
  return (
    <div
      className={cn(
        "rv mb-12 flex flex-wrap items-end justify-between gap-6",
        className,
      )}
    >
      <div>
        <p className="kicker up mb-4.5">
          {num} — {label}
        </p>
        <LetterRise
          as="h2"
          id={id}
          lines={title}
          className="font-display text-[clamp(48px,7.5vw,96px)] leading-[0.92] font-bold tracking-[-0.04em]"
        />
      </div>
      {aside && (
        <div className="up" style={{ "--d": "0.3s" } as React.CSSProperties}>
          {aside}
        </div>
      )}
    </div>
  );
}
