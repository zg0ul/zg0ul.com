import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Readiness: can the site do its job? Unlike /api/health (is the process
// running?), this also asks the project database. Outside uptime monitors call
// it. Coolify's container healthcheck keeps using /api/health, because
// restarting the container can't fix a database outage.
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false } },
    );
    const { error } = await supabase
      .from("projects")
      .select("id")
      .limit(1)
      .abortSignal(AbortSignal.timeout(3000));
    if (error) throw error;
    return NextResponse.json({ status: "ready" }, { headers });
  } catch (error) {
    console.error("Readiness check failed:", error);
    return NextResponse.json(
      { status: "not_ready", failed: "database" },
      { status: 503, headers },
    );
  }
}
