# Module 9: Team workflow

A Definition of Done that lives in one person's head is a preference. This module is about making it part of the
way a team works, so that quality does not depend on who is on holiday.

## What you will be able to do

- Place the Definition of Done in Scrum, in Kanban, or in no method at all.
- Prepare a pull request that someone can review well.
- Review for the things that matter, and leave the rest to tools.
- Choose a branching model and gates that fit your team.

## Where the list lives in the week

**Before starting.** Read the list next to the story. Two questions are enough: "Which item will be the hard one here?" and "Which
state has nobody drawn?" The answers change the estimate, and that is the point. A team that estimates the code and forgets
the rest is always late by the same amount.

**During.** Run the fast checks while you work. `pnpm done --only types,lint,unit` takes seconds. A check that you only see in CI is a check
you find out about after you stopped thinking.

**At the end.** Work that does not meet the list is not finished. In Scrum it goes back to the backlog. It is not "90% done", because the
last 10% is the part that nobody can estimate.

**After an incident.** Ask which item would have caught it. Add it, or improve one. If no item could have, that is also an answer.

## Scrum, Kanban, or neither

In **Scrum**, the Definition of Done is the commitment for the Increment. It is about the state of the product, not about one task. If the
company has a standard, each team meets at least that one. If several teams work on one product, they share it.

In **Kanban** there is a wider idea, the Definition of Workflow: which states the work goes through, when an item counts as started and
finished, and how much can be in progress. Your list becomes the rule to leave a column. The limit on work in progress helps quality in a way that
is easy to miss. When you cannot start something new, you help to finish what is open, and that is usually a review.

With **no method**, keep two rules: write the list down, and limit how many things are half done.

## A pull request that gets a good review

Google publishes its review guide, and it gives a useful size: 100 lines is usually reasonable, and 1000 is usually too large. The better rule in the same
page is that a change should be one self-contained thing. A small change is not only quicker to review. It is easier to undo.

How to make a large feature small:

- Move code in one pull request, change it in the next. A diff that does both hides the change.
- Add the new path behind a flag, unused. Then use it. Then delete the old one.
- Split by layers only if each part can be tested alone.

Write the description for someone who was not in the call:

```md
## What changes for the customer
A declined card now keeps the address, so they only type the card again.

## How to see it
Pay with the test card ending in 2007, then with the one ending in 1009.

## Where I am not sure
`place-order.ts`: the attempt number goes up after a decline. Is there a case where it should not?

## How we go back
Revert this commit. No data changes.
```

The third section is the most valuable one. It tells the reviewer where to spend their attention, and it makes it normal to have doubts.

Review it yourself first, in the same view the others will use. You will find something.

## Reviewing

A review has an order. Start with what is expensive to change later:

1. Should this exist? Is there a simpler way to solve the problem?
2. Can it lose data, money or privacy? What happens when it is slow, fails, or runs twice?
3. Will the next person understand it?
4. Do the tests fail if the behavior breaks?
5. Names and small things.

Formatting is not on the list. A tool does that, and nobody has an opinion about it any more.

Say how much each comment matters. "Blocking: two clicks create two orders" and "Optional: this name could be shorter" are different messages, and written
text hides the difference. The Google guide has a good standard for approval: approve when the change clearly improves the health of the code, even if it is not perfect.
There is always something else. Perfection as a condition only teaches people to send fewer changes.

Two more rules that keep a team healthy. Answer within a day, even if it is only to say when you will look. And when a thread has three replies each, talk. Then
write what you decided in the thread.

### Code written by an assistant

The person who opens the pull request answers for it, whatever wrote it. "The tool suggested it" is not a reason. Review these changes with more care in three places: names that sound right and
do not exist in the installed version, error handling that swallows the error, and tests that only repeat the implementation. If the author cannot explain a line, it is not ready.

## Branches

- **Trunk-based**: everyone integrates into one branch, with branches that live a short time. It needs fast checks and flags, and it gives small conflicts.
- **GitHub flow**: a branch, a pull request, a merge, a deploy. In a small team it is almost the same thing.
- **Long release branches**: useful when you support several versions at once, as mobile apps and libraries do. On a website they mostly postpone the pain.

What hurts is the age of a branch and not its name. After a few days, integration becomes its own project.

## Gates that people respect

Protect the main branch: require the checks, require a review, and do not let anyone push directly. That includes you. Then take care of the gate:

- **Fast.** The project checks everything in a few minutes. If yours needs forty, people will do three things at once and none well. Run the cheap checks first.
- **Reliable.** One test that fails at random teaches the whole team to press "run again" without reading. Fix it or delete it that day.
- **Clear.** When it fails, it says what and why. The runner in this project prints the reason next to the failure: "Why it matters: ...".
- **The same everywhere.** CI runs the command that you run. Nobody should learn YAML to find out why their change failed.

There will be an emergency at some point. Decide now who can skip the gate, how that is recorded, and when the missing work gets done. An honest door is better than a
broken lock.

## Introducing this to a team that did not ask

Do not arrive with a document. Arrive with one problem that everybody remembers and one check that would have stopped it. When it catches something real, the second one is easier. People
defend rules that they helped to write, so let them write them.

## In the project

- [`done.config.ts`](../../project/done.config.ts) has the item "Another person read the change" and marks it as a question for a person.
- [`ci.yml`](../../.github/workflows/ci.yml) has two jobs, one for the project and one for the course. Each has a time limit.
- [`architecture.test.ts`](../../project/tests/architecture.test.ts) takes a discussion that comes back in every review ("this should not import that") and ends it.

## Exercise: review this change

Practice on a pull request that looks good. Someone wants to make payments "more robust" in [`place-order.ts`](../../project/src/server/place-order.ts):

```diff
     } catch (error) {
-      // The attempt number stays the same on purpose. The next try repeats this charge.
+      // Use a fresh key so the retry is not blocked by the failed attempt.
+      await updateSession(session, (current) => ({ ...current, attempt: attempt + 1 }));
       const errorName = error instanceof Error ? error.name : "Unknown";
-      log("warn", "payment.unanswered", { ...context, errorName, durationMs: durationMs() });
+      log("warn", "payment.unanswered", { ...context, errorName: String(error), durationMs: durationMs() });
       return { status: "unanswered" };
```

1. Write your review before you run anything. There are two problems. One costs money and the other one costs privacy. Say which is blocking and why.
2. Apply the change and run `pnpm test`. Which tests fail? Does the message explain the problem to someone who does not know this code? Is one of the two problems not caught?
3. Undo the change. If you found a gap, write the test that closes it.
4. Turn your best comment into something automatic, so that nobody has to write it again.

Then write the description for your next real pull request with the four headings from this module.

## Sources

- [The Scrum Guide](https://scrumguides.org/scrum-guide.html) and [The Kanban Guide](https://kanbanguides.org/english/).
- [The standard of code review](https://google.github.io/eng-practices/review/reviewer/standard.html) and
  [small changes](https://google.github.io/eng-practices/review/developer/small-cls.html), Google.
- [Trunk Based Development](https://trunkbaseddevelopment.com/) and
  [GitHub flow](https://docs.github.com/en/get-started/using-github/github-flow).
- [Protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches), GitHub Docs.

Previous: [Module 8](../08-documentation-handoff/README.md) ·
Next: [Module 10, Capstone project](../10-capstone-project/README.md)
