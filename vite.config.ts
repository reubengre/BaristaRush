import { defineConfig } from "vite";
import { writeWorker } from "./build/offline.ts";
export default defineConfig({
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
});
