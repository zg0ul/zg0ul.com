import { setTimeout as wait } from "node:timers/promises";
import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { CASES_URL, imageNames } from "@/lib/case-studies";
import { iconNames, LINKS_URL } from "@/lib/links";
import { getProjects } from "@/lib/projects";
import { getLinks } from "@/lib/published-links";

const shown = new Map<string, string>();

async function show(url: string, latest: string, pictures: string[]) {
  if (latest === shown.get(url)) return;
  // Asking this site for a picture stores it here. Do that before any page
  // names it, so the pages never depend on the dashboard being up.
  const site = `http://127.0.0.1:${process.env.PORT ?? 3000}`;
  await Promise.all(
    pictures.map(async (name) => {
      const { ok } = await fetch(`${site}/case-images/${name}`, {
        method: "HEAD",
        cache: "no-store",
        signal: AbortSignal.timeout(30_000),
      });
      if (!ok) throw new Error("Could not store " + name);
    }),
  );
  revalidateTag(url, { expire: 0 });
  shown.set(url, latest);
}

// Trouble with the links must not hold back a case study, or the reverse.
async function refresh() {
  const results = await Promise.allSettled([
    getProjects(true).then((projects) =>
      show(CASES_URL, JSON.stringify(projects), imageNames(projects)),
    ),
    getLinks(true).then((links) =>
      show(LINKS_URL, JSON.stringify(links), iconNames(links)),
    ),
  ]);
  const failed = results.find((result) => result.status === "rejected");
  if (failed) throw failed.reason;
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
// look again, and the pages are rebuilt only when something has changed.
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
