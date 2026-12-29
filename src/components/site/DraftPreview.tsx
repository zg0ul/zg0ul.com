"use client";

import { useEffect, useState } from "react";
import ProjectPage from "@/components/site/ProjectPage";
import { inLanguage, readDraft, type Project } from "@/lib/case-studies";

// Shows a draft exactly as the site would. The dashboard holds this page in a
// frame and hands it the text inside the owner's browser, so a draft is never
// sent to this site's server. Text from any other page is ignored.
export default function DraftPreview({
  ar,
  dashboard,
}: {
  ar: boolean;
  dashboard: string;
}) {
  const [draft, setDraft] = useState<Project>();

  useEffect(() => {
    const { parent } = window;
    if (parent === window) return;
    const receive = ({ origin, source, data }: MessageEvent) => {
      if (origin === dashboard && source === parent && data?.type === "draft")
        setDraft(readDraft(data.content));
    };
    addEventListener("message", receive);
    parent.postMessage({ type: "preview-ready" }, dashboard);
    return () => removeEventListener("message", receive);
  }, [dashboard]);

  // Following a link would replace the preview with another page. Links to a
  // section and links that open a new tab still work.
  const stay = (event: React.MouseEvent) => {
    const link = (event.target as Element).closest("a");
    if (link && link.target !== "_blank" && !link.hash) event.preventDefault();
  };

  return (
    <main className="draft-preview" onClickCapture={stay}>
      {draft && (
        <ProjectPage project={inLanguage(draft, ar)} next={null} ar={ar} />
      )}
    </main>
  );
}
