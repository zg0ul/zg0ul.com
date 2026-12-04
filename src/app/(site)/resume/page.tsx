import type { Metadata } from "next";
import { pageMeta } from "@/lib/og/meta";
import Image from "next/image";
import { Download } from "lucide-react";
import LetterRise from "@/components/site/LetterRise";
import { contact } from "@/content/profile";
import { resumePages } from "@/content/resume-pages";

const description =
  "Résumé of Mohammad Zgoul, full-stack engineer in Amman: experience at Goldentik, Maluk and SAGER, education, awards and skills. PDF download included.";

export const metadata: Metadata = pageMeta("Résumé", description, "/resume");

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

const sheet =
  "w-full max-w-[880px] overflow-hidden rounded-md bg-white shadow-[0_60px_120px_-40px_rgb(0_0_0/0.95),0_0_0_1px_rgb(240_235_216/0.08)]";

// Shows the actual résumé PDF as page images (regenerate with `pnpm resume:render`).
export default function ResumePage() {
  return (
    <>
      <section
        aria-labelledby="rs-title"
        data-dither="1"
        className="relative pt-14 pb-18"
      >
        <div className="wrap relative flex flex-wrap items-end justify-between gap-10">
          <div>
            <p className="kicker hero-in mb-5" style={d(0.1)}>
              Résumé · {resumePages.length} pages
            </p>
            <LetterRise
              as="h1"
              id="rs-title"
              hero
              lines="Résumé."
              step={0.05}
              start={0.1}
              className="font-display text-[clamp(76px,15vw,220px)] leading-[0.82] font-[750] tracking-[-0.045em]"
            />
          </div>
          <div className="hero-in flex flex-wrap gap-3 pb-3" style={d(0.6)}>
            <a className="btn btn-p" href={contact.resumePdf} download>
              Download PDF
              <Download
                className="size-4"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </a>
            <a className="btn btn-g" href={contact.linkedin}>
              LinkedIn ↗
            </a>
          </div>
        </div>
      </section>

      <section
        aria-label="Résumé pages"
        className="pb-24 [perspective:1600px] md:pb-36"
      >
        <div className="wrap flex flex-col items-center gap-8">
          <p className="sr-only">
            The pages below are images of the PDF. For a text version, use the
            Download PDF button.
          </p>
          {resumePages.map((page, i) => (
            // First sheet rises in with the page; later ones reveal on scroll.
            <div
              key={page.src}
              className={`${i === 0 ? "paper-in origin-top" : "rv up"} ${sheet}`}
            >
              <Image
                src={page.src}
                width={page.width}
                height={page.height}
                alt={`Résumé of Mohammad Zgoul, page ${i + 1} of ${resumePages.length}`}
                sizes="(min-width: 960px) 880px, 100vw"
                priority={i === 0}
                className="h-auto w-full"
              />
            </div>
          ))}
        </div>
      </section>

      <div className="dl-pill border-line flex items-center gap-5 rounded-full border bg-[rgb(14_16_21/0.85)] py-2 pr-2 pl-5.5 shadow-[0_20px_40px_-20px_rgb(0_0_0/0.9)] backdrop-blur-[14px]">
        <span className="text-dim hidden text-[13px] sm:inline">
          Mohammad-Zgoul-Resume.pdf
        </span>
        <a
          className="btn btn-p min-h-10 px-4.5 text-[13px]"
          href={contact.resumePdf}
          download="Mohammad-Zgoul-Resume.pdf"
        >
          Download
        </a>
      </div>
    </>
  );
}
