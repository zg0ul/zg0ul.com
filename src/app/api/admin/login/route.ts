import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  checkCredentials,
  createSession,
  isLoginLocked,
  sessionCookieOptions,
} from "@/lib/admin/auth";
import { clientIp } from "@/lib/request";

const MIN_RESPONSE_MS = 600; // every response takes the same minimum time

const field = (v: unknown, max: number) =>
  typeof v === "string" && v.length > 0 && v.length <= max ? v : null;

export async function POST(request: NextRequest) {
  const started = Date.now();
  const done = async (res: NextResponse) => {
    const wait = MIN_RESPONSE_MS - (Date.now() - started);
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    return res;
  };

  // Same-origin form posts only.
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") {
    return done(NextResponse.json({ error: "Forbidden" }, { status: 403 }));
  }

  const ip = clientIp(request.headers);
  if (isLoginLocked(ip)) {
    return done(
      NextResponse.json(
        { error: "Too many attempts. Try again in 15 minutes." },
        { status: 429 },
      ),
    );
  }

  const body = await request.json().catch(() => null);
  const email = field(body?.email, 254);
  const password = field(body?.password, 256);
  const code = field(body?.code, 10);

  const ok =
    email && password && code
      ? await checkCredentials({ email, password, code }, ip)
      : false;

  if (!ok) {
    return done(
      NextResponse.json({ error: "Invalid credentials" }, { status: 401 }),
    );
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, createSession(), sessionCookieOptions);
  return done(res);
}
