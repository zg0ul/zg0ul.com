import Link from "next/link";
import { ArrowRight } from "lucide-react";
import LetterRise from "@/components/site/LetterRise";
import ResolveHeading from "@/components/site/ResolveHeading";
import identity from "@/content/identity.json";

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

export default function HomeHero({ ar }: { ar: boolean }) {
  return (
    <section
      id="top"
      aria-label={ar ? "مقدمة" : "Intro"}
      data-dither="1"
      className="relative flex min-h-[calc(100svh-96px)] items-start lg:items-center"
    >
      <div className="hero-exit wrap relative grid w-full gap-12 pt-6 pb-14 lg:pt-2 lg:pb-24">
        <div className="min-w-0" data-hero-copy="">
          <p
            className="hero-in border-line text-body mb-7 inline-flex h-9 items-center gap-3 rounded-full border bg-[rgb(10_11_15/0.6)] pr-4 pl-3.5 text-sm"
            style={d(0.1)}
          >
            <span className="ping" aria-hidden="true" />
            <bdi lang={ar ? "en" : "ar"}>
              {ar ? identity.name : identity.arabicName}
            </bdi>{" "}
            · <bdi>zg0ul</bdi> · {ar ? "الأردن" : "Jordan"}
          </p>
          <ResolveHeading>
            <LetterRise
              as="h1"
              hero
              lines={ar ? ["محمد", "الزغول."] : ["Mohammad", "Zgoul."]}
              step={0.045}
              start={0}
              className="font-display text-[clamp(58px,11.5vw,188px)] leading-[0.86] font-bold tracking-[-0.04em]"
            />
          </ResolveHeading>
          <p
            className="hero-in text-dim mt-9 max-w-[34ch] text-[clamp(18px,1.6vw,21px)] leading-normal"
            style={d(0.75)}
          >
            {ar ? (
              <>
                مهندس برمجيات. أبني{" "}
                <span className="text-foreground">منصات ويب</span> و
                <span className="text-foreground">تطبيقات موبايل</span> و
                <span className="text-foreground">أدوات ذكاء اصطناعي</span>.
              </>
            ) : (
              <>
                Full-stack engineer. I build{" "}
                <span className="text-foreground">web platforms</span>,{" "}
                <span className="text-foreground">mobile apps</span> and the{" "}
                <span className="text-foreground">AI inside them</span>.
              </>
            )}
          </p>
          <div className="hero-in mt-10 flex flex-wrap gap-3" style={d(0.9)}>
            <Link className="btn btn-p" href="#work">
              {ar ? "شاهد أعمالي" : "See my work"}
              <ArrowRight
                className="size-4"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </Link>
            <Link className="btn btn-g" href={ar ? "/ar/resume" : "/resume"}>
              {ar ? "السيرة الذاتية" : "Read résumé"}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
