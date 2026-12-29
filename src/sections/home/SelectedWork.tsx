import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SectionHead from "@/components/site/SectionHead";
import WorkStage from "@/components/site/WorkStage";
import type { WorkRow } from "@/components/site/WorkStage";

export default function SelectedWork({
  rows,
  ar,
  total,
}: {
  rows: WorkRow[];
  ar: boolean;
  total: number;
}) {
  return (
    <section
      id="work"
      aria-labelledby="work-title"
      data-dither="0.25"
      className="pb-24 md:pb-36 lg:pt-10"
    >
      <WorkStage
        ar={ar}
        rows={rows}
        head={
          <SectionHead
            num="01"
            label={ar ? "أعمال مختارة" : "Selected work"}
            title={ar ? "من مشاريعي" : "Things I've built"}
            id="work-title"
            className="wstage-head"
            aside={
              <Link
                className="btn btn-g bg-background"
                href={ar ? "/ar/projects" : "/projects"}
              >
                {ar ? `كل المشاريع (${total})` : `All ${total} projects`}
                <ArrowRight
                  className="size-4"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              </Link>
            }
          />
        }
      />
    </section>
  );
}
