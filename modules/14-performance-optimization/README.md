# Module 14: Performance optimization

[Module 6](../06-performance-monitoring/README.md) taught you to know if the page is slow, and for whom. This one is about what
to do then. The method is short: find the largest cause, change one thing, measure again, and protect what you won.

## What you will be able to do

- Take apart a slow LCP and find the part that costs the most.
- Make an interaction answer quickly.
- Stop the page from moving.
- Send less JavaScript, and prove it.
- Cache without serving old data to the wrong person.

## Before you touch anything

Write three things: the number today, the page and the device, and what you think the cause is. If you cannot write the third one, record a trace in the browser before you guess. Slow down the processor in the tools. Your
computer is not the one of your visitors.

Change one thing at a time. If you change five and it improves, you do not know which four to delete.

## LCP: when can I see it?

Divide the time in four, as web.dev recommends:

| Part | What it is | Usual fix |
| --- | --- | --- |
| Time to first byte | Until the first byte of the HTML | Do less before answering. Cache. Be closer |
| Resource load delay | Until the image starts to download | Put it in the HTML, and not in JavaScript or CSS |
| Resource load duration | The download | Right size, modern format |
| Element render delay | From downloaded to painted | Less that blocks: styles, scripts, fonts |

Find the largest part and work only there. Compressing an image does nothing if the browser discovers it two seconds late.

Two mistakes to look for: `loading="lazy"` on the main image, which delays exactly what you wanted first, and the main content rendered only in the browser, so that nothing shows until all the script arrives and runs.

In this project the largest element is text or a drawing in the HTML itself, so there is no second download. That was a decision: [`product-drawing.tsx`](../../project/src/components/product-drawing.tsx) draws the products with SVG.

## INP: does it answer me?

An interaction has three parts: waiting for the main thread, running your code, and painting. The person only feels the sum.

- **Show something first.** Paint the change, and then do the heavy work. `useOptimistic` in [the cart](../../project/src/app/cart/cart-view.tsx) changes the number at once and lets the server catch up.
- **Break up long work.** Return control to the browser between parts, with `scheduler.yield()` where it exists or `setTimeout`.
- **Say what is urgent in React.** `useTransition` and `useDeferredValue` let typing continue while a list recalculates.
- **Render less.** A list of five thousand rows does not need memoization. It needs pagination or virtualization.

Memoizing by hand (`useMemo`, `useCallback`, `memo`) should not be the first tool. The React Compiler can do it for you, and Next.js supports it with an option. It does not repair a component that does too much. Measure with the profiler before and after, whatever you choose.

## CLS: does it stay still?

Nearly always it is one of these:

- An image or a frame without `width` and `height`, or without `aspect-ratio`.
- A banner that enters above what the person is reading.
- A web font with a different size from the fallback.
- A skeleton that is not the same height as the content. If you do not know the height, a skeleton can be worse than nothing.

`next/font` calculates a fallback with similar measures, and that solves most of the third point. See [`layout.tsx`](../../project/src/app/layout.tsx).

## Less JavaScript

Every kilobyte costs three times: downloading, parsing, running. On a cheap phone the last two hurt more. In order of effect:

1. **Do not send it.** What does not need the browser stays in Server Components. In the project only ten files have `"use client"`, and most are leaves: a form, a button, a heading that takes the focus.
2. **Do not import it.** Before adding a dependency, look at what it weighs and at what the platform already has. `Intl` formats money and dates. `<dialog>` opens a dialog.
3. **Send it later.** `next/dynamic` for an editor or a chart that only some people open.
4. **Do not send it twice.** Two versions of one library in the lockfile are two downloads.

The place of `"use client"` matters. Everything that file imports goes to the browser too. Put it as low as you can, and pass what comes from the server as `children`.

To see what there is: `pnpm next analyze` opens a map of the bundle in Next.js 16. The build no longer prints the size of each route, because the team found those numbers inaccurate, so the project measures what the browser really downloads.

## Third parties

Your code can be perfect and a tag manager can cost a second. Do for each one what you would do for a new colleague: ask what it does, who asked for it, and who answers for it. Then load it late, give it a limit in the budget, and check once a quarter if anyone still looks at that data. Usually somebody can turn one off.

## Caching

There are several caches between your data and the eyes of a person: memory, the framework, a CDN, the browser. For each one you must be able to answer three questions: what is the key, how long does it live, and what empties it.

The most serious mistake is not old data. It is **data of one person served to another**. It happens when a page with a session enters a shared cache. If the answer depends on a cookie, it must say `private`. In the project, the page of an order cannot be stored anywhere.

`stale-while-revalidate` is a good balance for what can be a little old: answer now with what you have, and refresh behind. You will write it in the exercise, including the part that people forget, which is what happens if the refresh fails.

A **service worker** adds one more cache, and one that you control by hand. It can make a second visit almost instant. It can also leave people on a broken version until you find out how to remove it. If you add one, write first the plan to take it away.

## Protect it

An improvement without a budget lasts a few months. When you win 30 KB, lower the limit in the same pull request. In [`performance.spec.ts`](../../project/e2e/performance.spec.ts) the limits are close to the real numbers for weight, and wide for time.

And know when to stop. If three of every four visits are already in "good", the next improvement for people is probably not here. It may be a clearer error message.

## A small case from this project

The browser tests measure compressed script per page. The first limit was 200 KB, a round number that looked prudent. The measurement said 141 to 144. With that limit, someone could add 55 KB and nobody would notice, so it went down to 150. The font was cut to the Latin characters and takes less than 20 KB.

There was also something we did not do. The nonce of the security policy prevents static pages, which would have a faster first byte. In a shop where every page shows the cart, we would win nothing. [ADR 0002](../../project/docs/adr/0002-nonce-csp.md) explains it. In a blog the decision would be the opposite.

## In the project

```bash
cd project
pnpm done --only build,performance
```

Try to break the budget: import a large library in [`cart-view.tsx`](../../project/src/app/cart/cart-view.tsx) and run it again. The failure says which number and by how much. Undo it when you finish.

## Exercise: fresh, stale, expired

Write the cache. While a value is fresh, it answers from memory. If it is a little old, it answers at once and refreshes behind, one time only. If it is too old, it waits. If the refresh fails, it keeps what it had.

```bash
cd exercises
pnpm test 14-performance-optimization
```

Edit [`start.ts`](../../exercises/14-performance-optimization/start.ts), then compare with
[one solution](../../exercises/solutions/14-performance-optimization.ts).

Then decide: which data of the project could go through that cache, and which one never? Justify the second answer with the name of a person who would see something that is not theirs.

## Sources

- [Optimize LCP](https://web.dev/articles/optimize-lcp), [Optimize INP](https://web.dev/articles/optimize-inp) and
  [Optimize CLS](https://web.dev/articles/optimize-cls), web.dev.
- [Performance budgets 101](https://web.dev/articles/performance-budgets-101) and
  [stale-while-revalidate](https://web.dev/articles/stale-while-revalidate), web.dev.
- [RFC 9111, HTTP Caching](https://www.rfc-editor.org/rfc/rfc9111.html).
- In the installed version of Next.js, under `node_modules/next/dist/docs/app/guides`: `package-bundling.md`, `lazy-loading.md` and `production-checklist.md`.

Previous: [Module 13](../13-monitoring-observability/README.md) ·
Next: [Module 15, Interview preparation](../15-interview-preparation/README.md)
