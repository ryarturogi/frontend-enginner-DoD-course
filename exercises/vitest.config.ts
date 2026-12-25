import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const here = fileURLToPath(new URL(".", import.meta.url));
const useSolutions = process.env.EXERCISE_TARGET === "solutions";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      // Every test imports "#work/NN-name". That is your file, or the solution when verifying.
      {
        find: /^#work\/(.+)$/,
        replacement: `${here}${useSolutions ? "solutions/$1" : "$1/start"}`,
      },
    ],
  },
  test: { environment: "jsdom", include: ["*/exercise.test.{ts,tsx}"], setupFiles: ["setup.ts"] },
});
