# Module 6: Performance monitoring

Your laptop is a bad witness. It is fast, it is close to the server, and it has the page in its cache. This module is
about knowing how fast the product is for the people who use it. [Module 14](../14-performance-optimization/README.md)
is about making it faster. The order matters: measure first.

## What you will be able to do

- Explain what LCP, INP and CLS measure, and what they do not.
- Tell lab data from field data, and use each one for its job.
- Collect real measurements without collecting people.
- Set a budget, and choose what blocks a release.

## Three metrics

Google calls them Core Web Vitals. They answer three questions that a person asks without words.

| Metric | Question | Good | Poor |
| --- | --- | --- | --- |
| LCP, Largest Contentful Paint | Can I see it? | 2.5 s or less | More than 4 s |
| INP, Interaction to Next Paint | Does it answer me? | 200 ms or less | More than 500 ms |
| CLS, Cumulative Layout Shift | Does it stay still? | 0.1 or less | More than 0.25 |

**LCP** is the time until the largest element in the first screen appears. It is often an image or a heading.

**INP** looks at every click, tap and key press during the visit, and reports roughly the slowest one. It replaced FID, which only
looked at the delay of the first interaction. If you read material that still sets a target for FID, it is out of date.

**CLS** adds up the jumps that nobody asked for. The button that moves just before you press it is the classic case.

They are useful, and they are not the whole story. They do not know if the page showed the right thing. A fast error page has
excellent vitals.

## The 75th percentile

One person had 1 second, another had 9. What was "the" time? An average hides the second one. The recommendation is to look at the 75th
percentile of the visits, and to look at phones and desktops apart.

Read it as a sentence: "three of every four visits were this fast or faster". The other quarter was slower, and those people exist. When you
write to someone outside the team, use that sentence and not the abbreviation.

Two traps:

- **Few visits.** With twenty visits, one old phone moves the number. Show how many visits are behind each number, or do not show the number.
- **Averages of percentiles.** You cannot take the p75 of Monday and the p75 of Tuesday and divide by two. Keep the samples, or a histogram.

## Lab and field

**Lab data** comes from a controlled run: Lighthouse, a Playwright test, the browser tools. It repeats, so it is good for finding a cause and for
comparing before and after.

**Field data** comes from real visits. It is messy and true. It tells you if there is a problem and for whom.

They will not agree, and that is normal. The lab has no cached files, a single screen size, and nobody pressing anything. That is also why INP
does not exist in a simple page load test: with no interaction, there is nothing to measure.

A good routine: the field says "the address page is slow on phones", the lab finds out why, you fix it, the lab shows the change, and the field confirms it
some days later. If you skip the last step, you improved a test.

## Collecting real measurements

You can buy this, and for a large product you probably should. The mechanism is small enough to see whole:

1. [`web-vitals.tsx`](../../project/src/components/web-vitals.tsx) receives each metric from Next.js and sends it with `navigator.sendBeacon`. The beacon
   leaves even when the page closes, which is the moment when INP and CLS have their final value.
2. [`/api/vitals`](../../project/src/app/api/vitals/route.ts) checks the size and the shape, and writes one line to the log.

```json
{"level":"info","event":"web.vital","route":"/checkout/payment","metric":"LCP","value":156,"rating":"good"}
```

Look at what is **not** there. No address, no user, no order number. The route is a pattern (`/orders/[id]`) and never the real URL. The endpoint refuses a route
that is not on its list, so a mistake in the browser cannot fill the log with customer data. Performance data becomes personal data very easily, and then it
needs consent, retention and a lawyer. Do not collect what you do not need.

Anyone can post to that endpoint, so it is also a door. It accepts at most a kilobyte. A real product also needs a rate limit, and
[the project README](../../project/README.md) says that it is missing.

## Budgets

A budget is a limit that you agreed on before the argument. It can be about:

- **Weight**: kilobytes of script, styles, fonts, images. It does not change between runs, so it can block a merge.
- **Moments**: LCP, INP. They depend on the machine. In CI use them only to catch disasters, with a wide margin.
- **Counts**: number of requests, number of third parties. Easy to forget, and often the real problem.

How to choose the first number: measure today, add a small margin, and block from there. You stop getting worse on day one. Lower it when you improve something. A
budget copied from an article will either be impossible or useless.

The project does exactly that. The pages load about 144 KB of compressed script, most of it React and Next.js, and the limit is 150. Someone who adds a date library will
find out in minutes. The numbers are at the top of [`performance.spec.ts`](../../project/e2e/performance.spec.ts).

When a budget fails there are three honest answers: make it smaller, remove something else, or raise the limit in the same pull request and say why. The third one is allowed. It is
a decision with a name on it, and that is the difference.

## Caching, the short version

The fastest request is the one that does not happen. Three rules cover most cases:

- **Files with a hash in the name** never change. Cache them for a year with `immutable`. Next.js does this for its static files.
- **Pages that depend on the person** must not be stored by a shared cache. In the project each page has the cart in it, so the answer carries `private, no-store`.
- **Everything in between** can often be a little old. `stale-while-revalidate` serves the old copy at once and refreshes it behind.

Before you add a cache, say how something leaves it. If you have no answer, you have a bug with a delay.

## In the project

Start it, use it for a minute, and read the terminal. Every page you visited left its measurements there. The logs tell you what the person felt, with no way to know who it
was.

## Exercise: from samples to a sentence

You have a list of raw samples. Produce the 75th percentile and a rating, and refuse to judge when there are too few visits. The first version uses an average, and
[the first test](../../exercises/06-performance-monitoring/exercise.test.ts) shows what that hides.

```bash
cd exercises
pnpm test 06-performance-monitoring
```

Edit [`start.ts`](../../exercises/06-performance-monitoring/start.ts), then compare with
[one solution](../../exercises/solutions/06-performance-monitoring.ts).

Then pick a real page that you work on. Write one sentence with the form "three of every four visits on a phone see the content in X seconds". If you cannot fill in the X, you know what to
do next.

## Sources

- [Web Vitals](https://web.dev/articles/vitals) and
  [how the thresholds were defined](https://web.dev/articles/defining-core-web-vitals-thresholds), web.dev.
- [Interaction to Next Paint](https://web.dev/articles/inp), web.dev.
- [Why lab and field data can be different](https://web.dev/articles/lab-and-field-data-differences), web.dev.
- [Performance budgets 101](https://web.dev/articles/performance-budgets-101), web.dev.
- [Keeping things fresh with stale-while-revalidate](https://web.dev/articles/stale-while-revalidate), web.dev, and
  [RFC 9111, HTTP Caching](https://www.rfc-editor.org/rfc/rfc9111.html).

Previous: [Module 5](../05-code-practices/README.md) ·
Next: [Module 7, Security and accessibility](../07-security-accessibility/README.md)
