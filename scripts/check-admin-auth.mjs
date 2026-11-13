// Self-check for the admin auth primitives. Usage: pnpm admin:check
import assert from "node:assert/strict";

process.env.ADMIN_EMAIL = "admin@example.com";
process.env.ADMIN_SESSION_SECRET = "test-secret";
const auth = await import("../src/lib/admin/auth.ts");

// RFC 6238 appendix B vector: ASCII secret "12345678901234567890", T=59s -> 94287082 (8 digits)
const rfcSecret = auth.base32Encode(Buffer.from("12345678901234567890"));
assert.equal(auth.totpAt(rfcSecret, Math.floor(59 / 30)), "287082");

// Password hashing round-trip
const hash = await auth.hashPassword("correct horse battery");
process.env.ADMIN_PASSWORD_HASH = hash;
assert.equal(await auth.verifyPassword("correct horse battery", hash), true);
assert.equal(await auth.verifyPassword("wrong", hash), false);

// Sessions: valid, tampered, revoked
const token = auth.createSession();
assert.equal(auth.verifySession(token), true);
assert.equal(auth.verifySession(token.slice(0, -2) + "xx"), false);
assert.equal(auth.verifySession(undefined), false);
auth.revokeAllSessions();
assert.equal(auth.verifySession(token), false);
assert.equal(auth.verifySession(auth.createSession()), true);

// Changing the password hash invalidates existing sessions
const before = auth.createSession();
process.env.ADMIN_PASSWORD_HASH = await auth.hashPassword("another password");
assert.equal(auth.verifySession(before), false);

console.log("admin auth checks passed");
