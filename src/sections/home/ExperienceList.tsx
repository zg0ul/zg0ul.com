import SectionHead from "@/components/site/SectionHead";
import ExperienceRows from "@/components/site/ExperienceRows";
import { experience } from "@/content/profile";

export default function ExperienceList() {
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
          label="Experience"
          title="Where I've worked"
          id="xp-title"
        />
        <ExperienceRows roles={experience} />
      </div>
    </section>
  );
}
