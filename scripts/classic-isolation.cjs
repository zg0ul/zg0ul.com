/* eslint-disable @typescript-eslint/no-require-imports */
// Next always reads .env.* and writes next-env.d.ts in the checkout even
// with a custom distDir. Scope this guard to the local preview subprocess.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = fs.readFileSync;
fs.readFileSync = function (file, ...args) {
  if (
    typeof file === "string" &&
    path.resolve(file).startsWith(path.join(root, ".env"))
  )
    throw Object.assign(new Error("Local preview ignores environment files"), {
      code: "ENOENT",
    });
  return read(file, ...args);
};
const write = fs.promises.writeFile;
fs.promises.writeFile = async function (file, ...args) {
  if (
    typeof file === "string" &&
    path.resolve(file) === path.join(root, "next-env.d.ts")
  )
    return;
  return write(file, ...args);
};
