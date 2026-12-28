import { createHash } from "node:crypto";
import { defineConfig, loadEnv } from "vite";
import { writeWorker } from "./build/offline.ts";
export default defineConfig(({ mode }) => {
  const code = loadEnv(mode, process.cwd(), "VITE_DEV_CODE")
    .VITE_DEV_CODE?.trim()
    .toUpperCase();
  const key = code
    ? {
        length: code.length,
        digest: createHash("sha256").update(code).digest("hex"),
      }
    : {
        length: 10,
        digest:
          "d3184d833600d06676655d8955da78348df3c502b85159110ccfef9e571e4e8c",
      };
  return {
    define: { __WARP_KEY__: JSON.stringify(key) },
    base: "./",
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: "three-core", test: /three\.core\.js/ },
              { name: "three-webgl", test: /three\.module\.js/ },
            ],
          },
        },
      },
    },
    plugins: [
      {
        name: "offline-shell",
        apply: "build",
        writeBundle(options, bundle) {
          if (options.dir && bundle["index.html"]) writeWorker(options.dir);
        },
      },
    ],
  };
});
