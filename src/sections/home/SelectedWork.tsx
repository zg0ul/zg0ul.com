import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SectionHead from "@/components/site/SectionHead";
import WorkStage from "@/components/site/WorkStage";
import type { WorkRow } from "@/components/site/WorkStage";

export default function SelectedWork({
  rows,
  total,
}: {
  rows: WorkRow[];
  total: number;
}) {
  return (
    <section
      id="work"
      aria-labelledby="work-title"
      data-dither="0.25"
      className="pt-10 pb-24 md:pb-36"
    >
      <WorkStage
        rows={rows}
        head={
          <SectionHead
            num="01"
            label="Selected work"
            title="Things I've built"
            id="work-title"
            className="wstage-head"
            aside={
              <Link className="btn btn-g" href="/projects">
                All {total} projects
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
