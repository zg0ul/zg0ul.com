// Local production-mode preview only. Neither the regular .next build nor
// its generated type references should change when running these checks.
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import fs from "node:fs";
const rc = process.env.M021_RC === "1";
const phase = process.env.PORTFOLIO_PHASE || "preview";
if (rc && !["current", "future"].includes(phase))
  throw new Error("Set PORTFOLIO_PHASE=current or future for release checks");
// CLASSIC_DIST keeps a review build apart from the ones already being served.
const dist =
  process.env.CLASSIC_DIST || (rc ? `.next-rc-${phase}` : ".next-m02");
const fixture = rc
  ? fs.readFileSync("scripts/fixtures/public-projects.json", "utf8")
  : null;
const [
  ,
  ,
  command,
  port = rc ? (phase === "current" ? "4622" : "4632") : "4522",
] = process.argv;
if (!["build", "start"].includes(command) || !/^\d+$/.test(port))
  throw new Error("Use build or start [port]");
if (rc && command === "build") {
  // Next mutates its custom tsconfig during compilation. Give each local
  // phase its own generated copy and incremental TypeScript cache.
  const config = fs.readFileSync("tsconfig.classic.json", "utf8");
  fs.writeFileSync(
    dist.replace(".next-", "tsconfig.") + ".json",
    config.replaceAll(".next-m02", dist),
  );
}
const args =
  command === "build"
    ? ["build", "--webpack"]
    : ["start", "-H", "127.0.0.1", "-p", port];
const result = spawnSync(
  process.execPath,
  ["node_modules/next/dist/bin/next", ...args],
  {
    stdio: "inherit",
    env: {
      PATH: process.env.PATH,
      HOME: process.env.HOME,
      NODE_OPTIONS: `--require="${resolve("scripts/classic-isolation.cjs")}"`,
      NEXT_FONT_GOOGLE_MOCKED_RESPONSES: resolve("scripts/classic-fonts.cjs"),
      NEXT_TELEMETRY_DISABLED: "1",
      M02_LOCAL: "1",
      PORTFOLIO_PHASE: phase,
      CLASSIC_DIST: dist,
      ...(fixture && { M021_RC: "1", M021_PUBLIC_FIXTURE: fixture }),
      NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:1",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "local",
      SUPABASE_SERVICE_ROLE_KEY: "local",
    },
  },
);
process.exitCode = result.status ?? 1;

// Public URL-matched thumbnails only. The fixture and font licenses stay
// outside the public webroot and never enter production builds.
if (command === "build" && result.status === 0) {
  fs.cpSync("scripts/fixtures/covers", dist + "/static/classic-covers", {
    recursive: true,
  });
}
