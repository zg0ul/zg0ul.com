import SectionHead from "@/components/site/SectionHead";
import ExperienceRows from "@/components/site/ExperienceRows";
import identity from "@/content/identity.json";

export default function ExperienceList({ ar }: { ar: boolean }) {
  return (
    <section
      id="experience"
      aria-labelledby="xp-title"
      data-dither="0.15"
      className="pt-10 pb-24 md:pb-36"
    >
      <div className="wrap">
        <SectionHead
          num="02"
          label={ar ? "الخبرة" : "Experience"}
          title={ar ? "أين عملت" : "Where I've worked"}
          id="xp-title"
        />
        <ExperienceRows roles={identity[ar ? "ar" : "en"].experience} />
      </div>
    </section>
  );
}
