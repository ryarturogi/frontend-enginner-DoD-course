type Common = {
  id: string;
  title: string;
  /** What goes wrong without it. If nobody can answer this, delete the item. */
  because: string;
  /** Where the course explains it. */
  module: string;
};

export type AutomaticCheck = Common & { kind: "automatic"; run: string };
export type HumanCheck = Common & { kind: "human"; ask: string };
export type Check = AutomaticCheck | HumanCheck;

/** The Definition of Done of this project. `pnpm done` runs it, and CI runs `pnpm done`. */
export const definitionOfDone: Check[] = [
  {
    id: "types",
    kind: "automatic",
    title: "The types are sound",
    because: "A wrong shape is cheaper to find here than in a customer's cart.",
    run: "pnpm typecheck",
    module: "05-code-practices",
  },
  {
    id: "lint",
    kind: "automatic",
    title: "The code follows the shared rules",
    because: "Reviewers should discuss ideas, not commas or a forgotten console.log.",
    run: "pnpm lint",
    module: "05-code-practices",
  },
  {
    id: "unit",
    kind: "automatic",
    title: "Rules, money and payment are tested, and layers respect their borders",
    because: "These parts have many cases, and a mistake in them costs money.",
    run: "pnpm test --coverage",
    module: "03-testing-patterns",
  },
  {
    id: "build",
    kind: "automatic",
    title: "The production build works",
    because: "The development server forgives things that production does not.",
    run: "pnpm build",
    module: "12-cicd-devops",
  },
  {
    id: "journey",
    kind: "automatic",
    title: "A customer can buy, also after a decline, a timeout or without JavaScript",
    because: "Parts that work alone can still fail together.",
    run: "pnpm e2e --grep @journey",
    module: "04-testing-in-practice",
  },
  {
    id: "accessibility",
    kind: "automatic",
    title: "No axe violations, and the keyboard and focus work",
    because: "Someone who cannot use a mouse is still a customer.",
    run: "pnpm e2e --grep @a11y",
    module: "07-security-accessibility",
  },
  {
    id: "security",
    kind: "automatic",
    title: "Headers, session and orders are protected",
    because: "One missing check shows a stranger someone's address.",
    run: "pnpm e2e --grep @security",
    module: "07-security-accessibility",
  },
  {
    id: "performance",
    kind: "automatic",
    title: "Every step stays inside its performance budget",
    because: "Pages get slow a few kilobytes at a time, and nobody notices the day it happens.",
    run: "pnpm e2e --grep @performance",
    module: "14-performance-optimization",
  },
  {
    id: "dependencies",
    kind: "automatic",
    title: "No production dependency has a known high or critical vulnerability",
    because: "Most of the code we ship was written by someone else.",
    run: "pnpm audit --prod --audit-level high",
    module: "12-cicd-devops",
  },
  {
    id: "review",
    kind: "human",
    title: "Another person read the change",
    because: "The author cannot see what the author assumed.",
    ask: "Can someone who did not write it explain what it does and how it fails?",
    module: "09-team-workflow",
  },
  {
    id: "screen-reader",
    kind: "human",
    title: "Someone bought something with a screen reader",
    because: "Automatic tools find missing labels. They do not find confusing ones.",
    ask: "With VoiceOver or NVDA, was every step, error and total clear without looking?",
    module: "07-security-accessibility",
  },
  {
    id: "real-device",
    kind: "human",
    title: "Someone used it on a real phone",
    because: "An emulated phone has a fast processor, a perfect network and no thumb.",
    ask: "On a mid-range phone with mobile data, was anything slow, hidden or hard to press?",
    module: "14-performance-optimization",
  },
  {
    id: "signals",
    kind: "human",
    title: "We know how we will notice a failure",
    because: "If a customer has to tell us, we found out too late.",
    ask: "Which log event or metric changes if this breaks, and who looks at it?",
    module: "13-monitoring-observability",
  },
  {
    id: "rollback",
    kind: "human",
    title: "We know how to go back",
    because: "The middle of an incident is a bad moment to design a rollback.",
    ask: "What is the exact step that undoes this release, and has anyone tried it?",
    module: "12-cicd-devops",
  },
  {
    id: "docs",
    kind: "human",
    title: "The documents still tell the truth",
    because: "A wrong document costs more than a missing one.",
    ask: "Do the README and the decision records still match how it works?",
    module: "08-documentation-handoff",
  },
];
