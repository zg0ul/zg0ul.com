import { NextResponse } from "next/server";
import { getProjects } from "@/lib/projects";

// Readiness: can the site do its job? Unlike /api/health (is the process
// running?), this also asks the dashboard for the case studies. Outside uptime
// monitors call it. Coolify's container healthcheck keeps using /api/health,
// because restarting the container can't fix the dashboard.
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    await getProjects(true);
    return NextResponse.json({ status: "ready" }, { headers });
  } catch (error) {
    console.error("Readiness check failed:", error);
    return NextResponse.json(
      { status: "not_ready", failed: "case studies" },
      { status: 503, headers },
    );
  }
}
