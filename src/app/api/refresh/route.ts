import { setTimeout as wait } from "node:timers/promises";
import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { imageNames } from "@/lib/case-studies";
import { getProjects, PROJECTS_TAG } from "@/lib/projects";

let shown = "";

async function refresh() {
  const projects = await getProjects(true);
  const latest = JSON.stringify(projects);
  if (latest === shown) return;
  // Asking this site for a picture stores it here. Do that before any page
  // names it, so the pages never depend on the dashboard being up.
  const site = `http://127.0.0.1:${process.env.PORT ?? 3000}`;
  await Promise.all(
    imageNames(projects).map(async (name) => {
      const { ok } = await fetch(`${site}/case-images/${name}`, {
        method: "HEAD",
        cache: "no-store",
        signal: AbortSignal.timeout(30_000),
      });
      if (!ok) throw new Error("Could not store " + name);
    }),
  );
  revalidateTag(PROJECTS_TAG, { expire: 0 });
  shown = latest;
}

// One refresh at a time, and at most one a second. Everyone who asks in the
// meantime shares the next one, which starts after their change was published.
let gate: Promise<unknown> = Promise.resolve();
let next: Promise<void> | undefined;
const queued = () =>
  (next ??= gate.then(() => {
    next = undefined;
    const run = refresh();
    gate = run.catch(() => {}).then(() => wait(1000));
    return run;
  }));

// The dashboard calls this after publishing, so visitors don't wait for the
// five-minute refresh. It needs no secret: a caller can only make the site
// look again, and the pages are rebuilt only when the list has changed.
export async function POST() {
  const headers = { "Cache-Control": "no-store" };
  try {
    await queued();
    return NextResponse.json({ status: "fresh" }, { headers });
  } catch (error) {
    console.error("Refresh failed:", error);
    return NextResponse.json({ status: "failed" }, { status: 503, headers });
  }
}
