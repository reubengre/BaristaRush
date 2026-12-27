import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
export function workerSource(files: Map<string, Buffer>, source: string) {
  const hash = createHash("sha256").update(source);
  for (const [file, content] of files) hash.update(file).update(content);
  const version = hash.digest("hex").slice(0, 20);
  return (
    `const PREFIX="barista:"+self.registration.scope+":";
 const CACHE=PREFIX+"${version}";
 const ASSETS=${JSON.stringify([...files.keys()])};\n` + source
  );
}
export function writeWorker(dir: string) {
  const files = new Map<string, Buffer>();
  for (const path of readdirSync(dir, {
    recursive: true,
    encoding: "utf8",
  }).sort()) {
    if (!/\.(html|css|js|png|webmanifest)$/.test(path) || path === "sw.js")
      continue;
    files.set("./" + path.replaceAll("\\", "/"), readFileSync(join(dir, path)));
  }
  const source = readFileSync(
    fileURLToPath(new URL("./sw.js", import.meta.url)),
    "utf8",
  );
  writeFileSync(join(dir, "sw.js"), workerSource(files, source));
}
