import { ArrowUpRight } from "lucide-react";
import SectionHead from "@/components/site/SectionHead";

import identity from "@/content/identity.json";

export default function Numbers({ ar }: { ar: boolean }) {
  return (
    <section
      aria-labelledby="nm-title"
      data-dither="0.4"
      className="pt-10 pb-24 md:pb-36"
    >
      <div className="wrap">
        <SectionHead
          num="03"
          label={ar ? "من الشيفرة إلى التطبيق" : "In practice"}
          title={ar ? "جرّب بنفسك" : "Try it yourself"}
          id="nm-title"
        />
        <p className="text-body max-w-[60ch] text-xl">
          {identity[ar ? "ar" : "en"].recruiter}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a
            className="btn btn-g"
            href="https://github.com/zg0ul/searchable-images"
            target="_blank"
            rel="noreferrer"
          >
            {ar ? "شيفرة البحث في الصور" : "Inspect image search"}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
          <a
            className="btn btn-g"
            href="https://suuuperxo.zg0ul.com"
            target="_blank"
            rel="noreferrer"
          >
            {ar ? "جرّب لعبة suuuperXO" : "Try suuuperXO"}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
