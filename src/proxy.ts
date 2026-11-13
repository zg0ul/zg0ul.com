import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/admin/auth";

// First gate for /admin: logged-out visitors go to the login page. Pages and
// API routes still verify the session themselves (checkAdminAuth / checkAdminAPIAuth).
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const authed = verifySession(request.cookies.get(SESSION_COOKIE)?.value);

  let res: NextResponse;
  if (pathname === "/admin/login") {
    res = authed
      ? NextResponse.redirect(new URL("/admin", request.url))
      : NextResponse.next();
  } else {
    res = authed
      ? NextResponse.next()
      : NextResponse.redirect(new URL("/admin/login", request.url));
  }
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = {
  matcher: ["/admin/:path*"],
};
