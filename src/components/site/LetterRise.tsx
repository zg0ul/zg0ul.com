import { Fragment } from "react";
import { cn } from "@/lib/utils";

type Tag = "h1" | "h2" | "h3" | "p" | "span";

interface LetterRiseProps {
  /** One string per visual line. */
  lines: string | string[];
  as?: Tag;
  id?: string;
  className?: string;
  /** Seconds between letters. */
  step?: number;
  /** Seconds before the first letter. */
  start?: number;
  /** Plays on page load (after the intro splash) instead of on scroll-in. */
  hero?: boolean;
  /** Line indexes rendered in the accent color. A trailing "." is always accented. */
  accentLines?: number[];
}

// Server component: letters are split at render time and animated by CSS
// (see .ch in styles/site.css). Screen readers get the plain text via aria-label;
// words are separated by real spaces so the heading's text content (what
// crawlers index) reads "Mohammad Zgoul", not "MohammadZgoul".
// Non-hero headings animate when an ancestor `.rv` gets `.in`.
export default function LetterRise({
  lines,
  as: Tag = "h2",
  id,
  className,
  step = 0.028,
  start = 0.05,
  hero = false,
  accentLines = [],
}: LetterRiseProps) {
  const all = Array.isArray(lines) ? lines : [lines];
  let k = 0;

  return (
    <Tag
      id={id}
      aria-label={all.join(" ")}
      className={cn(hero && "play", className)}
    >
      {all.map((line, li) => (
        <span
          key={li}
          aria-hidden="true"
          className={all.length > 1 ? "block" : undefined}
        >
          {li > 0 && " "}
          {line.split(" ").map((word, wi) => (
            <Fragment key={wi}>
              {wi > 0 && " "}
              <span className="w">
                {(/\p{Script=Arabic}/u.test(word) ? [word] : [...word]).map(
                  (ch, ci) => {
                    const d = (start + k++ * step).toFixed(3);
                    const accent = ch === "." || accentLines.includes(li);
                    return (
                      <span
                        key={ci}
                        className="ch"
                        style={{
                          animationDelay: hero
                            ? `calc(var(--base) + ${d}s)`
                            : `${d}s`,
                          color: accent ? "var(--color-neon)" : undefined,
                        }}
                      >
                        {ch}
                      </span>
                    );
                  },
                )}
              </span>
            </Fragment>
          ))}
        </span>
      ))}
    </Tag>
  );
}
