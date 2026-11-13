import LetterRise from "./LetterRise";
import { contact } from "@/content/profile";

// Closing call to action on inner pages; Home has the full contact section.
export default function CtaBand() {
  return (
    <section
      aria-labelledby="cta-title"
      className="relative overflow-hidden pt-10 pb-20 md:pb-30"
    >
      <div
        className="halo -bottom-80 left-1/2 h-[560px] w-[min(900px,140vw)] -translate-x-1/2"
        aria-hidden="true"
      />
      <div className="wrap rv relative text-center">
        <LetterRise
          id="cta-title"
          lines={["Got something", "in mind?"]}
          accentLines={[1]}
          step={0.03}
          className="font-display text-[clamp(48px,8vw,104px)] leading-[0.92] font-[750] tracking-[-0.055em]"
        />
        <p
          className="up mt-9"
          style={{ "--d": "0.45s" } as React.CSSProperties}
        >
          <a
            className="mail font-display text-[clamp(24px,3vw,36px)] font-semibold tracking-[-0.03em]"
            href={`mailto:${contact.email}`}
          >
            {contact.email}
          </a>
        </p>
      </div>
    </section>
  );
}
