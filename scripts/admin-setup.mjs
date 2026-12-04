// One-time admin credential setup. Usage: pnpm admin:setup
// Prints the four ADMIN_* env values for .env.local and the deploy secrets.
// Nothing is written to disk; nothing leaves this machine.
import { randomBytes } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { base32Encode, hashPassword, totpAt } from "../src/lib/admin/auth.ts";

const rl = createInterface({ input: process.stdin, output: process.stdout });

/** Prompt without echoing what's typed. */
async function secret(question) {
  process.stdout.write(question);
  const write = rl._writeToOutput;
  rl._writeToOutput = () => {};
  const answer = await rl.question("");
  rl._writeToOutput = write;
  process.stdout.write("\n");
  return answer;
}

const email = (await rl.question("Admin email: ")).trim().toLowerCase();
const password = await secret("Password (12+ chars, not reused anywhere): ");
if (password.length < 12) {
  console.error("Password must be at least 12 characters.");
  process.exit(1);
}
if ((await secret("Repeat password: ")) !== password) {
  console.error("Passwords don't match.");
  process.exit(1);
}

const totpSecret = base32Encode(randomBytes(20));
const label = encodeURIComponent(`zg0ul.com:${email}`);
const uri = `otpauth://totp/${label}?secret=${totpSecret}&issuer=zg0ul.com&algorithm=SHA1&digits=6&period=30`;

console.log(
  "\n1) Add this to your authenticator app (enter the setup key manually):",
);
console.log(`   Account: zg0ul.com (${email})`);
console.log(`   Key:     ${totpSecret}`);
console.log(`   Or turn this into a QR code locally: ${uri}\n`);

const code = (
  await rl.question("2) Enter the 6-digit code your app now shows: ")
).trim();
const counter = Math.floor(Date.now() / 1000 / 30);
if (
  ![counter - 1, counter, counter + 1].some(
    (c) => totpAt(totpSecret, c) === code,
  )
) {
  console.error(
    "That code doesn't match. Check the key you entered and run this again.",
  );
  process.exit(1);
}

const lines = [
  `ADMIN_EMAIL=${email}`,
  `ADMIN_PASSWORD_HASH=${await hashPassword(password)}`,
  `ADMIN_TOTP_SECRET=${totpSecret}`,
  `ADMIN_SESSION_SECRET=${randomBytes(32).toString("base64url")}`,
];
console.log(
  "\n3) Code verified. Put these in .env.local and in the GitHub Actions secrets:\n",
);
console.log(lines.join("\n"));
console.log(
  "\nKeep them private. Re-run this to rotate (it signs out every session).",
);
rl.close();
