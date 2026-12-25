import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { definitionOfDone } from "../done.config";

const checklists = readFileSync("../COMPREHENSIVE_CHECKLISTS.md", "utf8");

it.each(definitionOfDone)("explains $id in the checklists and in a module", (check) => {
  expect(checklists).toContain(`### ${check.title}\n\n\`${check.id}\` · `);
  expect(existsSync(`../modules/${check.module}/README.md`)).toBe(true);
});

it("has a different id for each item", () => {
  expect(new Set(definitionOfDone.map((check) => check.id)).size).toBe(definitionOfDone.length);
});
