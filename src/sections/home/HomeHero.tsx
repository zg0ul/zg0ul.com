import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import LetterRise from "@/components/site/LetterRise";
import Marquee from "@/components/site/Marquee";
import { contact, marqueeRows } from "@/content/profile";
import portrait from "../../../public/assets/images/portrait.jpeg";

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

export default function HomeHero() {
  return (
    <>
      <section
        id="top"
        aria-label="Intro"
        className="relative flex min-h-[calc(100svh-96px)] items-center"
      >
        <div className="grid-bg" aria-hidden="true" />
        <div
          className="halo top-[-60px] right-10 size-[min(760px,120vw)]"
          aria-hidden="true"
        />
        <div className="wrap relative flex w-full flex-col items-start justify-between gap-12 pt-2 pb-20 lg:flex-row lg:items-center">
          <div className="min-w-0 flex-1">
            <p
              className="hero-in border-line text-body mb-7 inline-flex h-9 items-center gap-3 rounded-full border bg-[rgb(14_16_21/0.6)] pr-4 pl-3.5 text-sm"
              style={d(0.1)}
            >
              <span className="ping" aria-hidden="true" />
              Building mobile apps at Goldentik
            </p>
            <LetterRise
              as="h1"
              hero
              lines={["Mohammad", "Zgoul."]}
              step={0.045}
              start={0}
              className="font-display text-[clamp(60px,9vw,128px)] leading-[0.86] font-bold tracking-[-0.055em]"
            />
            <p
              className="hero-in text-dim mt-9 max-w-[560px] text-[clamp(18px,1.6vw,21px)] leading-normal"
              style={d(0.75)}
            >
              Software engineer from Amman. I build{" "}
              <span className="text-foreground">mobile apps</span>,{" "}
              <span className="text-foreground">web platforms</span>,{" "}
              <span className="text-foreground">computer-vision systems</span>,
              and the occasional robot.
            </p>
            <div className="hero-in mt-10 flex flex-wrap gap-3" style={d(0.9)}>
              <Link className="btn btn-p" href="#work">
                See my work
                <ArrowRight
                  className="size-4"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              </Link>
              <a className="btn btn-g" href={contact.resumePdf} download>
                Download résumé
              </a>
            </div>
          </div>

          <div
            className="hero-in relative mx-auto h-[400px] w-[300px] flex-none sm:h-[500px] sm:w-[400px] lg:mx-0"
            style={d(0.45)}
          >
            <div className="portrait border-line-strong absolute inset-[20px_10px_30px_30px] overflow-hidden rounded-[32px] border shadow-[0_50px_90px_-40px_rgb(0_0_0/0.95)]">
              <Image
                src={portrait}
                alt="Portrait of Mohammad Zgoul"
                fill
                priority
                sizes="400px"
                placeholder="blur"
                className="object-cover"
              />
            </div>
            <span className="chip bob top-[72px] -left-6 sm:-left-[34px]">
              <span
                className="bg-neon size-2 rounded-[2px]"
                aria-hidden="true"
              />
              Flutter · React Native
            </span>
            <span className="chip bob top-[210px] -right-4 [animation-delay:-2s] sm:-right-[22px]">
              <span
                className="bg-neon size-2 rounded-full"
                aria-hidden="true"
              />
              Computer vision
            </span>
            <span className="chip bob bottom-1 left-0 [animation-delay:-3.5s]">
              <span className="text-neon font-mono">3×</span>on the podium
            </span>
          </div>
        </div>
        <div
          className="scrollcue hero-in text-faint absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2.5 font-mono text-[11px] tracking-[0.14em] uppercase md:flex"
          style={d(1.2)}
          aria-hidden="true"
        >
          Scroll
          <i />
        </div>
      </section>

      <section
        aria-label="Tools I use"
        className="hero-in pt-2 pb-20 md:pb-28"
        style={d(1)}
      >
        <Marquee rows={marqueeRows} />
      </section>
    </>
  );
}
