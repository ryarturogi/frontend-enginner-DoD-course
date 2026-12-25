# Module 4: Testing in practice

Module 3 was about which test to write. This one is about the tools, and about the small decisions that make a suite
something you trust or something you rerun until it is green.

## What you will be able to do

- Set up unit, component and browser tests for a Next.js app, each with a clear job.
- Write component tests that survive a redesign.
- Write browser tests that do not fail at random.
- Choose what to fake, and keep the fake honest.

## The tools, and why these

The project uses three:

- **Vitest** for rules and components. It shares its configuration with Vite, understands TypeScript and modules, and its API
  is close to Jest's. If you have a large Jest suite that works, it still works. Moving is a chore, not an emergency.
- **Testing Library** to talk to components the way a person does.
- **Playwright** for the browser. It drives Chromium, Firefox and WebKit, which is the engine of Safari. WebKit is a
  strong reason to choose it: an engine that nobody on the team uses is where the surprises are.

Two more are common and are not in the project, because it does not need them:

- **MSW** answers network requests in tests and in the browser. Use it when your components call an API from the client. Here
  the server does that work, so a fake gateway behind an interface is simpler.
- **Storybook** shows components alone, in each state. It earns its keep when several teams share components, or when design
  reviews happen there. For one app with ten components, it is one more thing to update.

## Component tests

The guiding principle of Testing Library fits in one line: the more your tests resemble the way your software is used, the more
confidence they can give you. In practice it comes down to how you find things.

```tsx
// Breaks when the markup changes. Passes when the label is missing.
container.querySelector(".form input:nth-child(2)");

// Breaks when a person could not find it either.
screen.getByRole("textbox", { name: "Email" });
```

The second one is also an accessibility test that you did not have to remember. If `getByRole` cannot find your button, a screen
reader cannot either. Do not reach for a test id. Fix the button.

Three habits that pay off:

- Use `user-event` and not `fireEvent`. It types, focuses and clicks as a person does, in that order.
- Ask for the result, not for the steps. "The focus is on the error summary", not "`setState` was called".
- Hold the answer when you test a pending state. `Promise.withResolvers()` lets the test decide when the server replies, so there
  is no timer and no luck. See the payment form in [`forms.test.tsx`](../../project/tests/forms.test.tsx).

## Server Components and Server Actions

The Next.js documentation is direct about it: Vitest does not support `async` Server Components, and it recommends browser tests for
them. That is less of a loss than it sounds. A page should be thin: read data, choose what to show. Move the decisions out to plain
functions and test those.

In this project the action [`pay`](../../project/src/app/checkout/actions.ts) reads the form, calls `placeOrder`, and turns the result
into a message or a redirect. The hard part, `placeOrder`, is a function with its dependencies passed in. It has no idea that Next.js
exists, so its tests run in milliseconds.

## Browser tests that you can trust

**Test the production build.** The development server is a different program. It forgives things.

**Start from nothing.** Playwright gives each test a new browser context, with its own cookies. Keep that. A test that needs the
previous one is not a test, it is a step.

**Never wait for time.** `waitForTimeout(500)` is a bet about a machine you have not met. Assertions such as `toBeVisible` retry until
they pass. Wait for what a person would wait for.

**Speak the language of the customer.** A page object is useful when it hides clicks and keeps meaning. Look at
[`shop.ts`](../../project/e2e/shop.ts): `reachPayment()`, `fillCard("declined")`, `expectOrderPlaced()`. If yours has methods such as
`clickButton3`, it hides nothing.

**Do not retry.** Playwright can run a failed test again, and many teams turn that on. The project sets `retries: 0`. A test that passes on
the second try is telling you about a race, in the test or in the product, and customers do not get a second try. If you inherit a
suite that needs retries, keep them and make a list of the tests that used one. Then empty the list.

**Let the browser complain.** Each test in the project fails if the console shows an error. That single rule covers blocked scripts,
failed hydration and forgotten warnings, and it costs ten lines.

## A real example of a test doing its job

While building this project, the accessibility test failed on the confirmation page. axe said that the document had no title. The page
has one. It turned out that, after a client navigation, Next.js streams the title a moment after the content. For that moment the page has
no title.

There were two easy wrong moves: add a wait of half a second, or ignore the rule. The right one was to say what we expect: the title
arrives. The test now asserts that first, and then runs axe. If the title ever stops arriving, we will know.

## Fakes

Fake what you do not control: the payment provider, the clock, randomness. Do not fake your own modules. When a test replaces the function
next door, it checks that you can write the same wrong assumption twice.

A good fake behaves. [`payment-gateway.ts`](../../project/src/server/payment-gateway.ts) remembers keys, declines one card, and goes silent
on another. The silent card first records the charge and then never answers, because that is the case that hurts in real life. A mock that
returns `{ ok: true }` cannot teach you that.

## In the project

| File | What it proves |
| --- | --- |
| [`journey.spec.ts`](../../project/e2e/journey.spec.ts) | A person can buy, also after a decline, a timeout, or without JavaScript |
| [`accessibility.spec.ts`](../../project/e2e/accessibility.spec.ts) | axe on every step in both themes, focus, keyboard, 320 pixels |
| [`security.spec.ts`](../../project/e2e/security.spec.ts) | Headers, injection, cookies, and orders of other people |
| [`performance.spec.ts`](../../project/e2e/performance.spec.ts) | Budgets for script, styles, fonts, loading and layout |

They run on a desktop Chromium and a phone-sized WebKit. When one fails, run `pnpm e2e --ui` and go through it step by step. It is faster
than reading the log.

## Exercise: an honest fake

Write a fake receipt sender that respects a contract: the same key sends once, a failure sends nothing, and a caller that gave up is
respected. Notice that [the test](../../exercises/04-testing-in-practice/exercise.test.ts) never mentions how the fake works. With a real
service you would run the same block against it.

```bash
cd exercises
pnpm test 04-testing-in-practice
```

Edit [`start.ts`](../../exercises/04-testing-in-practice/start.ts), then compare with
[one solution](../../exercises/solutions/04-testing-in-practice.ts).

Then add a browser test to the project. Choose one: the postal code of another country, a quantity of ten, or the Back button after an order.
Write the name of the test first, as a sentence that a customer would understand.

## Sources

- [Guiding Principles](https://testing-library.com/docs/guiding-principles/) and
  [About Queries](https://testing-library.com/docs/queries/about/), Testing Library.
- [Best Practices](https://playwright.dev/docs/best-practices), Playwright.
- [Getting Started](https://vitest.dev/guide/), Vitest.
- Testing guides in the installed version of Next.js: `node_modules/next/dist/docs/app/guides/testing`. Next.js 16 ships its documentation
  inside the package, so it always matches your version.

Previous: [Module 3](../03-testing-patterns/README.md) ·
Next: [Module 5, Code practices](../05-code-practices/README.md)
