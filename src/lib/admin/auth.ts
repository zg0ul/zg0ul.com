// Admin authentication: password (scrypt) + TOTP code, then a signed session cookie.
// Node built-ins only. Server-side code; never import from client components.
//
// Env (generate with `pnpm admin:setup`):
//   ADMIN_EMAIL            login email
//   ADMIN_PASSWORD_HASH    scrypt:N:r:p:<salt>:<hash>   (base64url parts)
//   ADMIN_TOTP_SECRET      base32 secret for the authenticator app
//   ADMIN_SESSION_SECRET   random key that signs session cookies
//
// Revocation state lives in memory (single container behind nginx). Logout
// invalidates every session issued before it. A restart forgets that, so for a
// guaranteed kill-switch rotate ADMIN_SESSION_SECRET: sessions are bound to it
// and to the password hash, so changing either signs everyone out.

import {
  createHmac,
  randomBytes,
  scrypt as scryptCb,
  timingSafeEqual,
  type ScryptOptions,
} from "node:crypto";

export const SESSION_COOKIE =
  process.env.NODE_ENV === "production" ? "__Host-zg_admin" : "zg_admin";
export const SESSION_TTL_SECONDS = 8 * 60 * 60;

const TOTP_STEP = 30;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS_PER_IP = 5;
const MAX_FAILS_GLOBAL = 30; // across all IPs, so spoofed IP headers can't bypass the limit

// Shared across route bundles and the proxy (same Node process).
type State = {
  notBefore: number; // sessions issued at or before this time (ms) are revoked
  lastTotpCounter: number; // replay protection for one-time codes
  fails: Map<string, number[]>;
};
const g = globalThis as typeof globalThis & { __zgAdmin?: State };
const state: State = (g.__zgAdmin ??= {
  notBefore: 0,
  lastTotpCounter: 0,
  fails: new Map(),
});

function env(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing environment variable ${name}`);
  return v;
}

const b64url = (b: Buffer) => b.toString("base64url");
const safeEqual = (a: Buffer, b: Buffer) =>
  a.length === b.length && timingSafeEqual(a, b);

function scrypt(
  password: string,
  salt: Buffer,
  keylen: number,
  opts: ScryptOptions,
) {
  return new Promise<Buffer>((resolve, reject) =>
    scryptCb(password, salt, keylen, opts, (err, key) =>
      err ? reject(err) : resolve(key),
    ),
  );
}

// ---------- password ----------

export async function hashPassword(password: string): Promise<string> {
  const N = 16384,
    r = 8,
    p = 1;
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 32, {
    N,
    r,
    p,
    maxmem: 64 * 1024 * 1024,
  });
  return ["scrypt", N, r, p, b64url(salt), b64url(hash)].join(":");
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const [algo, N, r, p, salt, hash] = stored.split(":");
  if (algo !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "base64url");
  const actual = await scrypt(
    password,
    Buffer.from(salt, "base64url"),
    expected.length,
    {
      N: Number(N),
      r: Number(r),
      p: Number(p),
      maxmem: 64 * 1024 * 1024,
    },
  );
  return safeEqual(actual, expected);
}

// ---------- TOTP (RFC 6238: SHA-1, 6 digits, 30 s) ----------

function base32Decode(input: string): Buffer {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = 0,
    value = 0;
  const out: number[] = [];
  for (const ch of input.replace(/=+$/, "").toUpperCase()) {
    const idx = alphabet.indexOf(ch);
    if (idx < 0) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

export function base32Encode(buf: Buffer): string {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = 0,
    value = 0,
    out = "";
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += alphabet[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += alphabet[(value << (5 - bits)) & 31];
  return out;
}

export function totpAt(secret: string, counter: number): string {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter));
  const mac = createHmac("sha1", base32Decode(secret)).update(msg).digest();
  const offset = mac[mac.length - 1] & 0xf;
  const code = (mac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000;
  return code.toString().padStart(6, "0");
}

/** Accepts the current code or one step either side; each code works once. */
function verifyTotp(code: string, secret: string): boolean {
  if (!/^\d{6}$/.test(code)) return false;
  const now = Math.floor(Date.now() / 1000 / TOTP_STEP);
  for (const c of [now - 1, now, now + 1]) {
    if (c <= state.lastTotpCounter) continue;
    if (safeEqual(Buffer.from(totpAt(secret, c)), Buffer.from(code))) {
      state.lastTotpCounter = c;
      return true;
    }
  }
  return false;
}

// ---------- rate limiting ----------

function recentFails(key: string, now: number) {
  const list = (state.fails.get(key) ?? []).filter(
    (t) => now - t < LOGIN_WINDOW_MS,
  );
  state.fails.set(key, list);
  return list;
}

export function isLoginLocked(ip: string): boolean {
  const now = Date.now();
  return (
    recentFails(ip, now).length >= MAX_FAILS_PER_IP ||
    recentFails("*", now).length >= MAX_FAILS_GLOBAL
  );
}

function recordFail(ip: string) {
  const now = Date.now();
  for (const key of [ip, "*"])
    state.fails.set(key, [...recentFails(key, now), now]);
  // ponytail: prune empty IP buckets here; fine for one admin, swap for a store if this ever scales.
  for (const [k, v] of state.fails) if (!v.length) state.fails.delete(k);
}

// ---------- login ----------

export async function checkCredentials(
  input: { email: string; password: string; code: string },
  ip: string,
): Promise<boolean> {
  const email = env("ADMIN_EMAIL").toLowerCase();
  // Email and password are always both checked (scrypt dominates the timing).
  // The one-time code is only consumed once they pass, so a wrong password can't burn it.
  const emailOk = safeEqual(
    Buffer.from(input.email.trim().toLowerCase().padEnd(254)),
    Buffer.from(email.padEnd(254)),
  );
  const passwordOk = await verifyPassword(
    input.password,
    env("ADMIN_PASSWORD_HASH"),
  );
  const codeOk =
    emailOk &&
    passwordOk &&
    verifyTotp(input.code.trim(), env("ADMIN_TOTP_SECRET"));
  const ok = emailOk && passwordOk && codeOk;
  if (ok) state.fails.delete(ip);
  else recordFail(ip);
  return ok;
}

// ---------- sessions ----------

// Binding the signing key to the password hash means a password change signs everyone out.
const signingKey = () =>
  createHmac("sha256", env("ADMIN_SESSION_SECRET"))
    .update(env("ADMIN_PASSWORD_HASH"))
    .digest();

const sign = (payload: string) =>
  b64url(createHmac("sha256", signingKey()).update(payload).digest());

export function createSession(): string {
  // Always stamp after the last revocation, even within the same millisecond.
  const now = Math.max(Date.now(), state.notBefore + 1);
  const payload = b64url(
    Buffer.from(
      JSON.stringify({
        sid: b64url(randomBytes(12)),
        iat: now,
        exp: now + SESSION_TTL_SECONDS * 1000,
      }),
    ),
  );
  return `${payload}.${sign(payload)}`;
}

/** True when the token is authentic, unexpired and not revoked. */
export function verifySession(token: string | undefined): boolean {
  if (!token) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  try {
    if (!safeEqual(Buffer.from(sig), Buffer.from(sign(payload)))) return false;
    const { iat, exp } = JSON.parse(
      Buffer.from(payload, "base64url").toString(),
    );
    return (
      typeof iat === "number" &&
      typeof exp === "number" &&
      Date.now() < exp &&
      iat > state.notBefore
    );
  } catch {
    return false;
  }
}

/** Logout: invalidates every session issued so far. */
export function revokeAllSessions() {
  state.notBefore = Math.max(Date.now(), state.notBefore + 1);
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge: SESSION_TTL_SECONDS,
};
