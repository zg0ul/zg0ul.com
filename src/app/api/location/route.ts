import { NextRequest, NextResponse } from "next/server";
import { clientIp } from "@/lib/request";

// Approximate visitor location for analytics, looked up for the requester's IP.
export async function GET(request: NextRequest) {
  const country = request.headers.get("cf-ipcountry"); // set by Cloudflare
  const ip = clientIp(request.headers);
  if (ip === "unknown" || ip === "127.0.0.1" || ip === "::1") {
    return NextResponse.json(country ? { country } : {});
  }
  try {
    const res = await fetch(
      `https://ipapi.co/${encodeURIComponent(ip)}/json/`,
      {
        // ipapi.co rejects requests without a User-Agent. Free tier: ~1k lookups/day.
        headers: { "User-Agent": "zg0ul.com analytics" },
        signal: AbortSignal.timeout(3000),
      },
    );
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    return NextResponse.json({
      country: data.country_name ?? country ?? undefined,
      city: data.city,
      region: data.region,
      timezone: data.timezone,
    });
  } catch {
    return NextResponse.json(country ? { country } : {});
  }
}
