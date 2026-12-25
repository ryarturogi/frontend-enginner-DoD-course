import { globSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

/** What each layer may import from the others. The arrows only point down. */
const allowed: Record<string, string[]> = {
  domain: ["domain"],
  server: ["domain", "server"],
  components: ["domain", "components"],
  app: ["domain", "server", "components", "app"],
};

const files = globSync("src/*/**/*.{ts,tsx}");

it("finds the source files", () => {
  expect(files.length).toBeGreaterThan(30);
});

it.each(files)("%s imports only from the layers below it", (file) => {
  const layer = file.split("/")[1] ?? "";
  const imports = [...readFileSync(file, "utf8").matchAll(/from "@\/(\w+)\//g)];
  const forbidden = imports
    .map((match) => match[1])
    .filter((target) => !allowed[layer]?.includes(target ?? ""));
  expect(forbidden).toEqual([]);
});
