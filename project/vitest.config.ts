import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const src = fileURLToPath(new URL("./src", import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^@\//, replacement: `${src}/` },
      // Outside a React Server environment the real package throws, which is its whole job.
      { find: "server-only", replacement: `${src}/../tests/empty.ts` },
    ],
  },
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.{ts,tsx}"],
    setupFiles: ["tests/setup.ts"],
    coverage: {
      // Rules and money live in these two folders. Pages and forms are covered in a real browser.
      include: ["src/domain/**", "src/server/**"],
      exclude: ["src/server/current-session.ts", "src/server/services.ts"],
      thresholds: { statements: 90, branches: 90, functions: 90, lines: 90 },
      reporter: ["text"],
    },
  },
});
