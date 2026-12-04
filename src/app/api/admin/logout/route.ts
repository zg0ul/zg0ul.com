import { NextResponse } from "next/server";
import {
  checkAdminAPIAuth,
  createUnauthorizedResponse,
} from "@/lib/admin-api-auth";
import {
  SESSION_COOKIE,
  revokeAllSessions,
  sessionCookieOptions,
} from "@/lib/admin/auth";

// POST only (a GET logout can be triggered by any page via an <img> or link).
export async function POST() {
  if (!(await checkAdminAPIAuth())) return createUnauthorizedResponse();
  revokeAllSessions();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
  return res;
}
