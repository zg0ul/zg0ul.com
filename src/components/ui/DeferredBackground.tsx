"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// Decorative canvas: keep its JS out of the initial bundle and start it
// only once the browser is idle, so it never competes with first paint.
const StarsBackground = dynamic(
  () => import("./stars-background").then((m) => m.StarsBackground),
  { ssr: false },
);

export default function DeferredBackground() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const w = window as typeof window & {
      requestIdleCallback?: (cb: () => void) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const schedule = w.requestIdleCallback ?? ((cb) => window.setTimeout(cb, 200));
    const cancel = w.cancelIdleCallback ?? window.clearTimeout;
    const id = schedule(() => setReady(true));
    return () => cancel(id as number);
  }, []);

  return ready ? <StarsBackground /> : null;
}
