import { spawnSync } from "node:child_process";
import { globSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

type Report = {
  testResults: { name: string; message: string; assertionResults: { status: string }[] }[];
};

function runTests(target: "start" | "solutions"): Map<string, { passed: number; failed: number }> {
  const folder = mkdtempSync(join(tmpdir(), "exercises-"));
  const outputFile = join(folder, "report.json");
  spawnSync("pnpm", ["exec", "vitest", "run", "--reporter=json", `--outputFile=${outputFile}`], {
    env: { ...process.env, EXERCISE_TARGET: target },
    stdio: "ignore",
  });
  const report: Report = JSON.parse(readFileSync(outputFile, "utf8"));
  rmSync(folder, { recursive: true });

  return new Map(
    report.testResults.map(({ name, assertionResults }) => {
      const passed = assertionResults.filter(({ status }) => status === "passed").length;
      return [
        dirname(name).split("/").at(-1) ?? name,
        { passed, failed: assertionResults.length - passed },
      ];
    }),
  );
}

const exercises = globSync("*/exercise.test.{ts,tsx}").map(dirname).sort();
const start = runTests("start");
const solutions = runTests("solutions");
let isValid = exercises.length > 0;

for (const name of exercises) {
  const before = start.get(name);
  const after = solutions.get(name);
  // A file that cannot load has no tests at all. That is a broken exercise, not a failing one.
  const startFails = before !== undefined && before.failed > 0;
  const solutionPasses = after !== undefined && after.passed > 0 && after.failed === 0;
  isValid &&= startFails && solutionPasses;

  const total = (after?.passed ?? 0) + (after?.failed ?? 0);
  console.log(
    `${startFails && solutionPasses ? "ok  " : "BAD "} ${name.padEnd(30)} ` +
      `start fails ${before?.failed ?? "?"} of ${total}, solution passes ${after?.passed ?? "?"} of ${total}`,
  );
}

console.log(
  isValid ? `\n${exercises.length} exercises are sound.` : "\nSome exercises are broken.",
);
process.exit(isValid ? 0 : 1);
