import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SectionHead from "@/components/site/SectionHead";
import WorkIndex, { type WorkRow } from "@/components/site/WorkIndex";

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
      data-dither="0.6"
      className="scroll-mt-24 pt-10 pb-24 md:pb-36"
    >
      <div className="wrap">
        <SectionHead
          num="01"
          label="Selected work"
          title="Things I've built"
          id="work-title"
          className="mb-10 md:mb-14"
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
        <WorkIndex rows={rows} />
      </div>
    </section>
  );
}
