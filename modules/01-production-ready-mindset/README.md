# Module 1: Production-ready mindset

Most of us learn to make code work. Production asks a different question: what happens when it does
not? This module is about that change of question. The rest of the course is about the answers.

## What you will be able to do

- Explain the difference between "it works" and "it is ready for people".
- Look at a feature through six pillars and say which ones matter for it.
- Make a trade between quality, speed and cost out loud, and not by accident.
- List how a feature can fail before you build it.

## It works, for whom?

A feature works on your machine with your data, your network, your eyes and your mouse. In production
none of those are yours. The person has a slow phone, a long name, a screen reader, two tabs open and
a train going into a tunnel.

| Question | A hobby project | Something people depend on |
| --- | --- | --- |
| Who finds the bug? | You | A customer, unless you look first |
| What is an error? | A reason to restart | A case the interface handles |
| Who can change it? | You, this month | Someone you never met, in two years |
| How do you release? | You copy the files | A pipeline that can also go back |
| What is "done"? | It runs | A list that the team wrote before starting |

Neither column is better. A weekend project that carries production habits is a slow way to have fun.
The mistake is to be in the second column with the habits of the first.

## Six pillars

Use these as six questions about one feature. You will rarely need all of them at full strength.

1. **Reliability.** What happens when a part fails? A good answer keeps the damage small and tells the
   person what to do next.
2. **Scalability.** What grows? In frontend work it is less often traffic and more often data, features
   and people who edit the code.
3. **Maintainability.** Can a stranger change it safely? Names, borders and tests decide this.
4. **Security.** What could someone do on purpose? Everything the browser sends can be a lie.
5. **Observability.** How will you know? If you cannot see a failure, you will hear about it.
6. **Compliance.** What did we promise, or what does the law ask? Accessibility and privacy are the two
   that reach every frontend team.

Try them on a payment button. Reliability is critical, because the answer can get lost after the money
moved. Security and observability come next. Scalability barely matters. On a dashboard with ten
thousand rows, that order changes. Choosing the order is the engineering.

## The triangle: quality, speed, cost

You know the drawing. Pick two. It is useful for one reason: it makes people say what they are giving
up.

- **Good and fast** costs more: more experienced people, better tools, more things done in parallel.
- **Good and cheap** takes longer.
- **Fast and cheap** gives you less. That can be right for an experiment that you will delete.

Two warnings. First, "fast and cheap" gets sold as temporary, and temporary code has no
owner. If you choose it, write the date when you will look at it again. Second, some things are not part
of the trade. You can ship fewer features. You cannot ship a checkout that charges twice, or that a
keyboard user cannot finish. Cut scope before you cut those.

Perfect is also the wrong target. The reliability book from Google says it plainly: past a certain point,
more reliability makes a service worse for its users, because it slows down everything else. The skill
is to decide how much is enough, and then to spend the rest on something people want.

## Four habits

**Think in systems, not features.** Your component shares a page, a bundle, a cache and a session with
others. Ask what it depends on and what depends on it.

**Measure, then decide.** "It feels slow" starts a conversation. "The address page takes 4 seconds for
one visitor in four" ends one. Module 6 shows how to get that sentence.

**Plan the failure first.** For each step ask three questions. What if it is slow? What if it fails? What
if it happens twice? The third one gets forgotten the most, and it is the one that costs money.

**Make the next change easy.** You will be wrong about the future, so do not build for a future you
imagine. Build something small with clear borders, so that a surprise lands in one place.

## What a frontend engineer owns

The old answer was "the part in the browser". A better one is "what the person experiences", and that
does not stop at a folder:

- The states nobody drew: loading, empty, error, partial, offline, too long, in another language.
- The conversation with design and backend about those states, before the sprint and not after.
- What happens after the release. If nobody on the team can say how the feature is doing, it is not
  finished. It is only deployed.

You do not have to do all of it alone. You have to notice when nobody is doing it.

## When it breaks anyway

It will. How a team talks afterwards decides if it learns. A blameless review assumes that everyone acted
in good faith with the information they had, and asks why that information was wrong or missing. "Ana
forgot the check" fixes Ana. "Nothing in the pipeline ran that check" fixes the next ten people.

That is where a Definition of Done comes from in a healthy team. It is not a poster. It is the list of
things that hurt once, written down so that they do not hurt again.

## In the project

The [checkout](../../project/) is small on purpose, so you can see the habits without a tour guide.

- **What if it is slow?** The payment button shows a pending state and keeps the focus:
  [`submit-button.tsx`](../../project/src/components/submit-button.tsx).
- **What if it fails?** Each way a payment can end has its own message. Read the `switch` in
  [`actions.ts`](../../project/src/app/checkout/actions.ts).
- **What if it happens twice?** [`place-order.ts`](../../project/src/server/place-order.ts) is the heart
  of the project, and [its decision record](../../project/docs/adr/0001-idempotent-payment.md) tells why.
- **What did we leave out?** The end of the [project README](../../project/README.md) says it. A list of
  what a system does not do is a sign of a mature one.

## Exercise: break it before you read it

No code this time. Start the project with `pnpm dev`, buy something, and then try to break the checkout.

1. For each step (cart, address, payment, confirmation), write one answer to each question: What if it is
   slow? What if it fails? What if it happens twice?
2. Try your ideas. Use two tabs. Press Back after paying. Turn on the slow network in the browser tools.
   Use the card that never answers. Turn JavaScript off.
3. For each idea, note what you expected, what happened, and which file is responsible.
4. Find one thing the project does not handle. There are several, and some are not in its README. Decide
   if it should be fixed, and defend the answer in three sentences using the pillars.

You are done when you have twelve answers and at least one honest surprise. Keep the list: you will use
it in [Module 10](../10-capstone-project/README.md).

## Sources

- [Embracing Risk](https://sre.google/sre-book/embracing-risk/), Site Reliability Engineering, Google.
  Why 100% is the wrong target, and how an error budget turns that into a decision.
- [Postmortem Culture](https://sre.google/sre-book/postmortem-culture/), from the same book.
- [Core Web Vitals](https://web.dev/articles/vitals), web.dev. An example of "enough" written as a number.

Next: [Module 2, Definition of Done](../02-definition-of-done/README.md)
