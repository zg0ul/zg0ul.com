import { newest } from "./case-studies.ts";

// The newest answers that arrived in one piece. Pages and API routes are
// bundled apart, so a variable in this file would exist once for each of them.
const memory = globalThis as {
  dashboard?: Record<string, { version: string } | undefined>;
};

async function read<T extends { version: string }>(
  url: string,
  parse: (answer: unknown) => T,
  fresh: boolean,
) {
  const response = await fetch(url, {
    // An older dashboard, or a mistake in its sign-in, answers with a redirect.
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
    next: { tags: [url], revalidate: fresh ? 0 : 300 },
  });
  if (!response.ok)
    throw new Error(`The dashboard answered ${response.status}`);
  const answer = parse(await response.json());
  // Look at the memory only now: another read may have finished meanwhile.
  const latest = newest(memory.dashboard?.[url] as T | undefined, answer);
  memory.dashboard = { ...memory.dashboard, [url]: latest };
  return latest;
}

// What the dashboard published at this address, which is also its cache tag.
// A fresh read reports a failure. Pages use the last good answer instead,
// because a refresh drops their stored copies and they may be rebuilt during an
// outage.
export async function readDashboard<T extends { version: string }>(
  url: string,
  parse: (answer: unknown) => T,
  fresh = false,
) {
  try {
    return await read(url, parse, fresh);
  } catch (error) {
    const known = memory.dashboard?.[url] as T | undefined;
    if (fresh || !known) throw error;
    console.error("Showing the last answer that arrived from " + url, error);
    return known;
  }
}
