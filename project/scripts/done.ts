import { spawnSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { type AutomaticCheck, definitionOfDone, type HumanCheck } from "../done.config.ts";

const { values } = parseArgs({
  options: { only: { type: "string" }, list: { type: "boolean" } },
});

const wanted = values.only?.split(",");
const unknown = wanted?.filter((id) => !definitionOfDone.some((check) => check.id === id)) ?? [];
if (unknown.length > 0) {
  console.error(`There is no item called ${unknown.join(", ")}. Run: pnpm done --list`);
  process.exit(2);
}

const checks = definitionOfDone.filter((check) => !wanted || wanted.includes(check.id));
const automatic = checks.filter((check): check is AutomaticCheck => check.kind === "automatic");
const human = checks.filter((check): check is HumanCheck => check.kind === "human");

if (values.list) {
  for (const { id, kind, title } of checks)
    console.log(`${id.padEnd(14)} ${kind.padEnd(10)} ${title}`);
  process.exit(0);
}

const clearLine = process.stdout.isTTY ? "\r\x1b[K" : "";

type Result = { check: AutomaticCheck; passed: boolean; seconds: string };

function run(check: AutomaticCheck): Result {
  // On a terminal, show what is running. The result then overwrites that line.
  if (process.stdout.isTTY) process.stdout.write(`...   ${check.id.padEnd(14)} ${check.run}`);
  const startedAt = performance.now();
  // The commands come from done.config.ts, never from outside, so a shell is safe here.
  const { status, stdout, stderr } = spawnSync(check.run, { shell: true, encoding: "utf8" });
  const seconds = `${((performance.now() - startedAt) / 1000).toFixed(1)} s`;
  const passed = status === 0;

  process.stdout.write(
    `${clearLine}${passed ? "PASS" : "FAIL"}  ${check.id.padEnd(14)} ${check.title} (${seconds})\n`,
  );
  if (!passed) console.log(`\n${stdout}${stderr}\n      Why it matters: ${check.because}\n`);
  return { check, passed, seconds };
}

console.log("\nChecked by the machine");
const results = automatic.map(run);
const failed = results.filter((result) => !result.passed);

if (human.length > 0) {
  console.log("\nFor a person to answer");
  for (const check of human) console.log(`[ ]   ${check.id.padEnd(14)} ${check.ask}`);
}

const verdict =
  failed.length > 0
    ? `Not done: ${failed.map((result) => result.check.id).join(", ")} failed.`
    : human.length > 0
      ? `The machine is satisfied. ${human.length} questions are left for people.`
      : "Every item you asked for passed.";
console.log(`\n${verdict}\n`);

if (process.env.GITHUB_STEP_SUMMARY) {
  const rows = results.map(
    ({ check, passed, seconds }) =>
      `| ${passed ? "Pass" : "**Fail**"} | ${check.title} | ${seconds} |`,
  );
  const questions = human.map((check) => `- [ ] ${check.ask}`);
  const report = [`## ${verdict}`, "", "| Result | Item | Time |", "| --- | --- | --- |", ...rows];
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${[...report, "", ...questions].join("\n")}\n`);
}

process.exit(failed.length > 0 ? 1 : 0);
