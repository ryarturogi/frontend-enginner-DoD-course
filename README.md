# Production-Ready Frontend Engineering

A course about the distance between "it works on my machine" and "people can depend on it".

It has fifteen short modules and one real project: a small shop with a complete checkout. The project has a
Definition of Done that you can run. One command checks the types, the rules, the build, the purchase in a real browser,
accessibility, security headers and performance budgets. Then it leaves you the questions that only a person can answer.

![The payment step of the project, with the message for a declined card](./project/docs/payment-declined.png)

## Who it is for

You write React and TypeScript, and you can finish a feature. Now you want to finish it so well that you can go home on
Friday. It also works for a team that wants to agree on what "done" means.

It is not an introduction to React or to Next.js.

## Start

You need Node 24 and [pnpm](https://pnpm.io/installation). There are no accounts, no database and no keys.

```bash
git clone https://github.com/ryarturogi/frontend-enginner-DoD-course.git && cd frontend-enginner-DoD-course
pnpm install
pnpm dev
```

Open http://localhost:3200, put something in the cart and pay with one of the test cards. Use the one that never answers, too. It
is the reason why half of the project exists.

## The Definition of Done, running

```bash
pnpm --filter ./project exec playwright install chromium webkit   # once
pnpm run done
```

```text
Checked by the machine
PASS  types          The types are sound
PASS  lint           The code follows the shared rules
PASS  unit           Rules, money and payment are tested, and layers respect their borders
PASS  build          The production build works
PASS  journey        A customer can buy, also after a decline, a timeout or without JavaScript
PASS  accessibility  No axe violations, and the keyboard and focus work
PASS  security       Headers, session and orders are protected
PASS  performance    Every step stays inside its performance budget
PASS  dependencies   No production dependency has a known high or critical vulnerability

For a person to answer
[ ]   review         Can someone who did not write it explain what it does and how it fails?
[ ]   screen-reader  With VoiceOver or NVDA, was every step, error and total clear without looking?
...
The machine is satisfied. 6 questions are left for people.
```

The items are in [`project/done.config.ts`](./project/done.config.ts). Each one has a reason and a module that explains it.
[CI](./.github/workflows/ci.yml) runs the same command. To use this in your own project, copy that file and
[`scripts/done.ts`](./project/scripts/done.ts), and replace the items with yours.

## Modules

Each one takes about ten minutes to read, plus the exercise. They have an order, but they also work alone.

| | Module | Exercise |
| --- | --- | --- |
| 1 | [Production-ready mindset](./modules/01-production-ready-mindset/README.md) | Break the project on purpose |
| 2 | [Definition of Done](./modules/02-definition-of-done/README.md) | Decide if the work is done, with honest exceptions |
| 3 | [Testing patterns](./modules/03-testing-patterns/README.md) | Write checks that catch six bugs |
| 4 | [Testing in practice](./modules/04-testing-in-practice/README.md) | A fake service that keeps its contract |
| 5 | [Code practices](./modules/05-code-practices/README.md) | Turn unknown data into a type |
| 6 | [Performance monitoring](./modules/06-performance-monitoring/README.md) | From samples to a percentile |
| 7 | [Security and accessibility](./modules/07-security-accessibility/README.md) | A field that speaks, and a redirect that cannot leave |
| 8 | [Documentation and handoff](./modules/08-documentation-handoff/README.md) | Write the decision record that is missing |
| 9 | [Team workflow](./modules/09-team-workflow/README.md) | Review a change that looks good |
| 10 | [Capstone project](./modules/10-capstone-project/README.md) | Discount codes, through the whole Definition of Done |
| 11 | [Advanced architecture](./modules/11-advanced-architecture/README.md) | Retry without making things worse |
| 12 | [CI/CD and DevOps](./modules/12-cicd-devops/README.md) | A feature flag that keeps its word |
| 13 | [Monitoring and observability](./modules/13-monitoring-observability/README.md) | A log line with no personal data |
| 14 | [Performance optimization](./modules/14-performance-optimization/README.md) | A cache that answers while it refreshes |
| 15 | [Interview preparation](./modules/15-interview-preparation/README.md) | A search box, against the clock |

Eleven exercises have tests. They fail until you solve them:

```bash
cd exercises
pnpm test 02-definition-of-done
```

Edit the file `start` in the folder of the exercise. The answers are in [`exercises/solutions`](./exercises/solutions), so you do not see one by
accident. `pnpm exercises` in the root checks that every starting point fails and every solution passes. After you solve one, that command will
complain about it, and that is a good sign.

## What is in the repository

| | |
| --- | --- |
| [`modules/`](./modules) | The course |
| [`project/`](./project/README.md) | The checkout: Next.js 16, React 19, TypeScript, Vitest, Playwright, Biome |
| [`exercises/`](./exercises) | Starting points, tests and solutions |
| [`COMPREHENSIVE_CHECKLISTS.md`](./COMPREHENSIVE_CHECKLISTS.md) | The Definition of Done as short lists for people |
| [`book/`](./book) | The 2025 edition, as a book. It is not updated |

The shop, its products and its cards are invented. No payment is real, and the project says
[what it leaves out](./project/README.md#what-it-leaves-out).

## Found a mistake?

Open an issue with the file, what it says, and a source.

Written by Ricardo Guillen.
