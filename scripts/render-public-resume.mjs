// Render the existing Next template without starting the app or loading its environment.
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";
import { renderToBuffer } from "@react-pdf/renderer";

const root = fileURLToPath(new URL("../", import.meta.url));
const source = await readFile(
  join(root, "src/app/resume/pdf/document.tsx"),
  "utf8",
);
const json = pathToFileURL(join(root, "src/content/resume.json"));
const { outputText } = ts.transpileModule(
  source.replace(
    '"@/content/resume.json"',
    JSON.stringify(json.href) + ' with {type:"json"}',
  ),
  {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.ESNext,
    },
    fileName: "document.tsx",
  },
);
const work = await mkdtemp(join(root, "scripts/.render-"));
try {
  const compiled = join(work, "resume.mjs");
  await writeFile(compiled, outputText);
  const { resumeDocument } = await import(pathToFileURL(compiled).href);
  await writeFile(
    join(root, "public/assets/pdf/zg0ul_Resume_Full.pdf"),
    await renderToBuffer(resumeDocument()),
  );
} finally {
  await rm(work, { recursive: true });
}
