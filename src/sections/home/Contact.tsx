import LetterRise from "@/components/site/LetterRise";
import ContactForm from "@/components/site/ContactForm";
import { contact } from "@/content/profile";

export default function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="ct-title"
      className="relative scroll-mt-24 overflow-hidden pt-16 pb-20 md:pb-30"
    >
      <div
        className="halo -bottom-80 left-1/2 h-[600px] w-[min(900px,140vw)] -translate-x-1/2"
        aria-hidden="true"
      />
      <div className="wrap rv relative text-center">
        <p className="kicker up mb-5.5">04 — Contact</p>
        <LetterRise
          id="ct-title"
          lines={["Let's build", "something good."]}
          accentLines={[1]}
          step={0.035}
          start={0}
          className="font-display text-[clamp(52px,9vw,132px)] leading-[0.9] font-[750] tracking-[-0.055em]"
        />
        <p
          className="up text-dim mx-auto mt-8 max-w-xl text-lg"
          style={{ "--d": "0.4s" } as React.CSSProperties}
        >
          Tell me what you want to build and when you need it.
        </p>
        <div
          className="up mx-auto mt-12 max-w-3xl"
          style={{ "--d": "0.5s" } as React.CSSProperties}
        >
          <ContactForm email={contact.email} />
        </div>
        <div
          className="up mt-10 flex flex-wrap justify-center gap-3"
          style={{ "--d": "0.65s" } as React.CSSProperties}
        >
          <a className="btn btn-g" href={contact.github}>
            GitHub
          </a>
          <a className="btn btn-g" href={contact.linkedin}>
            LinkedIn
          </a>
          <a className="btn btn-g" href={contact.resumePdf} download>
            Résumé
          </a>
        </div>
      </div>
    </section>
  );
}
