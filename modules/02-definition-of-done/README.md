# Module 2: Definition of Done

"Is it done?" "Yes, I only need to add the tests, check it on the phone, and fix the error message."

Every team has had that conversation. A Definition of Done is the agreement that ends it. This module
shows how to write one that people use, and how to make a machine check most of it.

## What you will be able to do

- Tell acceptance criteria, a Definition of Done and a quality gate apart.
- Write a short Definition of Done in which every item has a reason.
- Decide what a machine checks and what a person answers.
- Handle an exception without lying to yourselves.

## Three things that get mixed up

| | Acceptance criteria | Definition of Done | Quality gate |
| --- | --- | --- | --- |
| Question | Did we build the right thing? | Did we build it properly? | Did a machine confirm it? |
| Applies to | One story | Every story | One step of the pipeline |
| Written by | Product, with the team | The whole team | Whoever owns the pipeline |
| Changes | With each story | When the team learns something | When the tools change |

For a payment step, "a declined card shows a message and lets me try another one" is an acceptance
criterion. "Every form works with a keyboard" is part of the Definition of Done. The job in CI that opens
the page and presses Tab is the gate.

The Scrum Guide defines it as a formal description of the state of the Increment when it meets the quality
measures required for the product. It is also strict: an item that does not meet it cannot be released, or
even shown at the Sprint Review. You do not need Scrum to take the good part of that. The list is either
true or it is decoration.

## Writing one that survives

**Start with what hurt.** Do not copy a list with sixty items. Open the last ten bugs that reached
production and ask, for each one, which check would have stopped it. That is your first version, and it
will probably be short. Good.

**Give each item a reason.** If nobody can say what goes wrong without it, delete it. In this project the
reason is a required field: `because` in [`done.config.ts`](../../project/done.config.ts).

**Make each item a yes or no.** "Good performance" is a wish. "The payment page loads at most 150 KB of
script" is a check. "Accessible" is a wish. "axe finds nothing, and someone finished a purchase with a
screen reader" is two checks, one for each kind of reader.

**Grow in steps.** Three levels help a team that starts from zero:

1. **It builds.** Types, lint and tests pass. No debug code. Another person read it.
2. **It behaves.** The main journey runs in a real browser. Input is validated on the server. Loading, empty
   and error states exist.
3. **It holds.** Budgets for performance, accessibility checks, logs that tell a story, and a way back.

Move up when the current level is boring. A level that fails every week is not a standard yet.

## Machines first, then people

A machine is fast, never tired, and has no taste. Give it everything with a clear answer. Leave people the
questions that need judgment, and write them as questions:

- Weak: "Code reviewed."
- Better: "Can someone who did not write it explain what it does and how it fails?"

The second one cannot be ticked while thinking about lunch.

Be careful with coverage. A coverage threshold tells you which code no test runs. It says nothing about
whether the tests check the right thing. The project uses 90% on the folders with rules and money, and no
number at all on the pages, because a browser test covers those better.

## Different work, same list

You could keep one list per type of work. One list with a different accent is easier to remember:

- **A feature** needs all of it. Agree on the states and the budget before you start.
- **A bug fix** needs a test that failed before the fix. Without it you know that something changed, not that
  the bug is gone. For an incident, add the question of why no check caught it.
- **A refactor** needs the same tests, green before and after, and unchanged. If you had to edit the tests, you
  changed behavior.
- **An experiment** may skip items. Say which ones, and set the date when it gets finished or deleted.

## Exceptions

You will ship something that does not meet the list. A list with no way to make exceptions gets ignored, which
is worse. An honest exception has four parts: what is missing, why, who owns it, and when it expires. After that
date it blocks again. The exercise asks you to write exactly that rule.

Exceptions are also data. If the same item is excused every month, the item is wrong or the process is.

## Is it working?

Do not measure how many boxes were ticked. People are very good at ticking boxes. Look at these instead:

- Problems found by customers, compared with problems found by the pipeline.
- Time from "the code is written" to "people use it". If it only grows, the list has become a wall.
- How often a check fails for a good reason. A check that never fails is either solid habit or dead weight. Look
  before you decide.

Review the list after each incident and a few times a year. Remove something each time you add something, at least
as an attempt.

## In the project

- [`done.config.ts`](../../project/done.config.ts) is the whole Definition of Done: nine automatic checks and six
  questions for people. Each one has a title, a reason, and the module that explains it.
- [`scripts/done.ts`](../../project/scripts/done.ts) runs it. It is about eighty lines, so you can take it with you.
- [`ci.yml`](../../.github/workflows/ci.yml) runs the same command. If CI and your machine disagree, the difference
  is the environment, not the rules.
- [The checklists](../../COMPREHENSIVE_CHECKLISTS.md) explain each item for people.

```bash
cd project
pnpm done --list               # read the items
pnpm done --only types,unit    # run some while you work
pnpm done                      # run all of them before you ask for a review
```

The command ends with "The machine is satisfied. 6 questions are left for people." That sentence was a decision. A
green tick next to "Done" would be a lie, because the machine cannot know.

## Exercise: decide

`decide` receives the results and says if the work is done. The first version only looks for failures, so a check that
never ran counts as good news. That mistake is in many real pipelines.

```bash
cd exercises
pnpm test 02-definition-of-done
```

Edit [`start.ts`](../../exercises/02-definition-of-done/start.ts) until
[the tests](../../exercises/02-definition-of-done/exercise.test.ts) pass. Then compare with
[one solution](../../exercises/solutions/02-definition-of-done.ts).

After that, write the first version for your own team: five items, each with a reason that refers to something that
really happened. Five is enough.

## Sources

- [The Scrum Guide](https://scrumguides.org/scrum-guide.html). The section "Commitment: Definition of Done" is one
  short page, and it is worth reading in the original.
- [Protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches),
  GitHub Docs. How to make a gate block a merge.

Previous: [Module 1](../01-production-ready-mindset/README.md) ·
Next: [Module 3, Testing patterns](../03-testing-patterns/README.md)
