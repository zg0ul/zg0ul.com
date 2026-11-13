import { cookies, headers } from "next/headers";
import { SESSION_COOKIE, verifySession } from "@/lib/admin/auth";

// Guard for admin API routes. Besides a valid session it rejects cross-site
// requests (Sec-Fetch-Site), on top of the SameSite=Strict cookie.
export async function checkAdminAPIAuth(): Promise<boolean> {
  const site = (await headers()).get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return false;
  return verifySession((await cookies()).get(SESSION_COOKIE)?.value);
}

export function createUnauthorizedResponse() {
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}
