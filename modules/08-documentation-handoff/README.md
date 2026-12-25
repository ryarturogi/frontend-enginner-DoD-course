# Module 8: Documentation and handoff

People say that nobody reads documentation. They do. They read it at the worst moment, in a hurry, looking for one
answer. Write for that person.

## What you will be able to do

- Decide what deserves a document and what should be code, a type or a test.
- Write a README that gets a new person to a running app.
- Record a decision so that it can be questioned later.
- Hand a feature to QA and operations with what they need.

## The cheapest document is the one you do not need

Before you write a page, try to move the knowledge closer to the code:

| You want to explain... | Better than a page |
| --- | --- |
| What a value can be | A type |
| How something behaves | A test with a clear name |
| Which folder may import which | A rule that fails the build |
| How to run it | A script with a good name |
| Why it is strange | A comment on that line |
| Why we chose it | A decision record |

What stays outside the code is the "why", the "where do I start" and the "what do I do when it burns". Those are three
documents. Most projects need little more.

A wrong document is worse than a missing one, because people believe it. So each document needs an owner or a check. In this
repository a [script](../../scripts/check-links.ts) fails when a link points to a file that moved, and a test compares the
checklists with the Definition of Done. Neither proves that the text is true. Both catch the usual way in which it stops being
true.

## Four kinds of text

Diátaxis is a simple map that helps when a document feels wrong and you do not know why. There are four needs:

- **Tutorial**: I am learning. Take me by the hand.
- **How-to guide**: I have a task. Give me the steps.
- **Reference**: I need a fact. Be complete and dry.
- **Explanation**: I want to understand. Give me the reasons.

Most bad documentation mixes them. A tutorial that stops to list every option loses the learner. A reference that tells a story hides the
fact. When a page is hard to write, check if it is two pages.

## The README

A README has about one minute. In this order:

1. What it is, in one or two sentences, for someone who does not work here.
2. How to run it. Commands that you can copy, tested on a clean machine.
3. How to check that a change is good.
4. Where things are.
5. What it does not do.

The [README of the project](../../project/README.md) follows that order. Test yours the hard way: give it to someone, say nothing, and watch. Each
question they ask is a missing line.

What to leave out: badges that say nothing, a list of every dependency, and the history of the project.

## Decision records

Code shows what you decided. It cannot show what you rejected. Six months later someone finds the strange part and has two bad options:
accept it blindly, or change it blindly. Michael Nygard described that problem in 2011 and proposed a short text per decision, kept next to the
code.

A record needs four headings:

- **Context**: what forced a decision. Facts, not opinions.
- **Decision**: what we do, in active voice.
- **Options we did not take**: with the reason. This is the part people come back for.
- **Consequences**: good and bad. If there are no bad ones, keep thinking.

Read [ADR 0001](../../project/docs/adr/0001-idempotent-payment.md). The consequences admit that a charge can end up without an order. Someone will ask
about that in an incident, and the answer will be there.

Rules that keep it alive:

- Write one when the decision is hard to reverse, or when two good engineers disagreed. Choosing a color library does not need one.
- One or two pages at most.
- Do not edit an old one when you change your mind. Write a new one that replaces it, and link them.

## Handing it to QA

"It is in staging" is not a handoff. The person who tests needs to know where you are worried:

- What changed, and what could break because of it although it did not change.
- The data to use. For the project: three cards, and a postal code for each country.
- The states that are hard to reach, and how to reach them. "To see the timeout, use the third card."
- What you already covered with automatic tests, so nobody repeats it by hand.
- What is known and not fixed.

Good testers use that list as a starting point, and then they leave it.

## Handing it to operations

Even if operations is you, write it while you are calm. One page:

- **How to tell that it is healthy.** An address to ask, and the log events of a normal day.
- **How it fails.** For each failure: the sign, the first thing to do, and who to call.
- **How to go back.** The exact command or button.
- **The settings**, what each one does, and what happens with a wrong value.

For the project, the first line of that page would be: "`/api/health` answers `{"status":"ok"}`. If `payment.unanswered` appears more than usual, the payment
provider is slow. Customers can retry safely. Do not restart: carts live in memory." That last sentence is worth more than ten pages of architecture.

## Comments

Write the reason, the limit or the trap. Do not translate the code to English. Two from the project:

```ts
// The attempt number stays the same on purpose. The next try repeats this charge.
```

```ts
// Next.js can load this module more than once: per route bundle, and again on every hot reload.
// Memory stores must be shared, so they hang from globalThis.
```

Without the first, a careful person will "fix" the missing increment, and customers will pay twice.

## Documentation and assistants

An assistant can write a long document in seconds, so length is no longer a sign of care. Ask it for a draft of the reference, check each fact against the code, and cut half. Write
the reasons yourself. The tool was not in the room when you decided.

The other direction works better: coding assistants read your README and your decision records. What helps a new colleague helps them too.

## In the project

- [`README.md`](../../project/README.md): run, check, find, and what is missing.
- [`docs/adr`](../../project/docs/adr/0001-idempotent-payment.md): three decisions.
- [`.env.example`](../../project/.env.example): each setting with its purpose. The real check is
  [`config.ts`](../../project/src/server/config.ts), which stops the server when a value is wrong.

## Exercise: the missing record

This one has no automatic test. A colleague is the test.

1. The project has a decision without a record: the forms use `noValidate`, so the browser does not check anything and the server does all of it. Find where, and
   think about what is gained and lost.
2. Write `project/docs/adr/0004-server-side-validation.md` with the four headings. One page at most. Include at least two options you did not take, and one consequence that you do not like.
3. Write the operations page for the checkout. Use the questions above. Get the event names from
   [`place-order.ts`](../../project/src/server/place-order.ts).
4. Give both to someone who does not know the project. Ask: "Would you have decided the same? What would you do if payments started to fail now?" If they have to open the code to answer, improve
   the text.

## Sources

- [Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions), Michael Nygard, 2011.
- [Architectural Decision Records](https://adr.github.io/). Templates and tools.
- [Diátaxis](https://diataxis.fr/start-here/).

Previous: [Module 7](../07-security-accessibility/README.md) ·
Next: [Module 9, Team workflow](../09-team-workflow/README.md)
