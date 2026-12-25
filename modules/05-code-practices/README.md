# Module 5: Code practices

Good code in production is not clever. It is code that a tired colleague can change on a Friday without
fear. This module keeps the few practices that lead there, and says when each one is too much.

## What you will be able to do

- Use the SOLID principles as questions, not as decoration.
- Let TypeScript rule out states that should not exist.
- Check data at the border once, and trust it after.
- Handle expected failures as values and unexpected ones as errors.
- Use React 19 Actions for forms, and know what they do for you.

## SOLID, in plain words

These principles come from object-oriented design. In a React code base they still ask good questions.

**Single responsibility: who asks for this change?** If the designer, the accountant and the security team can all
ask you to edit the same file, split it. In the project, prices live in
[`cart.ts`](../../project/src/domain/cart.ts) and the look of the cart in
[`cart-view.tsx`](../../project/src/app/cart/cart-view.tsx). A long file with one reason to change is fine.

**Open/closed: can I add a case without editing the old ones?** In React this is mostly composition. Pass `children`
before you add a sixth boolean prop. If a component has `isCompact`, `isInline` and `hideFooter`, it is three
components in a coat.

**Liskov substitution: does the replacement keep the promise?** If your `Button` accepts all the props of a button and
ignores `disabled`, it broke the promise. The same goes for a fake that never fails when the real service can.

**Interface segregation: does it ask for more than it needs?** A component that shows a name should take a name, not a
whole user. This is also a security rule. In Next.js, everything you pass from a Server Component to a Client
Component travels to the browser.

**Dependency inversion: who depends on whom?** The payment flow should not know which provider you use. It knows an
interface, and one file chooses. You do not need a container or a framework for that. You need a parameter. See
[`place-order.ts`](../../project/src/server/place-order.ts) and
[`services.ts`](../../project/src/server/services.ts).

The limit: an interface with one implementation and no test that needs another is only an extra file to open. The project
has three interfaces (sessions, orders, gateway). Each marks a place where a real system goes.

## TypeScript that does some work

Turn on `strict`. Then consider two more that the project uses in [`tsconfig.json`](../../project/tsconfig.json):

- `noUncheckedIndexedAccess`: `list[0]` may be `undefined`, because it may be.
- `exactOptionalPropertyTypes`: "missing" and "present but undefined" are different things.

The larger gain is to **make wrong states impossible to write**. Compare:

```ts
// Eight combinations. Which ones are real?
type Payment = { isLoading: boolean; error?: string; orderId?: string };

// Three states. Each one has exactly what it needs.
type Payment =
  | { status: "placed"; orderId: string }
  | { status: "declined" }
  | { status: "incomplete"; missing: "cart" | "address" };
```

With the second one, a `switch` over `status` narrows the type in each branch. When you add a state, the compiler shows you every
place that must handle it, as long as the function has to return a value.

Avoid `any`, of course. Also be suspicious of `as`. It does not convert anything. It asks the compiler to look away. When you need
one, it is usually because data came from outside, and that needs a check, not a promise.

## Check at the border, then trust

Everything from outside is unknown: a form, a URL, a cookie, an API, `localStorage`. Turn it into a known type in one place. Inside, do
not check again.

```ts
const parsed = addressSchema.safeParse(Object.fromEntries(form));
if (!parsed.success) return { errors: fieldErrors(parsed.error) };
await sessions.save({ ...session, address: parsed.data }); // an Address, trimmed and complete
```

The word for this is parsing, and it is better than validating. A validator answers yes or no, and you still hold the unknown value. A parser
gives you a new value with a type that proves the check happened.

Three details from [`address.ts`](../../project/src/domain/address.ts):

- Show every problem at once. A form that reveals one error per try is a punishment.
- The message says what to do ("Enter a postal code like 10101"), not what is wrong with the person ("Invalid input").
- Drop fields that nobody asked for. If the browser sends `priceCents`, it must have no effect.

## Expected failures are values

A declined card is not an error. It is Tuesday. Use exceptions for what you did not plan, and return values for what you did.

`placeOrder` returns one of five results. The caller cannot forget one, because the type lists them. Exceptions do not appear in the
type, so nothing reminds you to catch them.

For what you did not plan, have a net. React gives you error boundaries, and Next.js gives you
[`error.tsx`](../../project/src/app/error.tsx) and [`global-error.tsx`](../../project/src/app/global-error.tsx). A good boundary does three
things: it says what is safe ("Your cart is safe"), it offers a way out, and it shows a code that support can look up. It never shows the message
of the error, which was written for you and may contain things that are not yours to show.

Do not wrap each function in `try/catch`. Catch where you can do something about it.

## React 19 forms

An Action is an async function that React runs in a transition. For forms, that gives you a lot for little code:

- [`useActionState`](../../project/src/app/checkout/address/address-form.tsx) keeps the last result and tells you if it is pending. It runs
  several calls in order.
- `useFormStatus` lets a button know that its form is busy: [`submit-button.tsx`](../../project/src/components/submit-button.tsx).
- `useOptimistic` shows the expected result while the server works, and returns to the real one after:
  [`cart-view.tsx`](../../project/src/app/cart/cart-view.tsx).

Know these three things before you use them:

1. **React resets the form** after the action. That is right for a comment box and wrong for a failed address. The address form sends the values
   back. The payment form does not, because a card number should not travel again. It runs the action by hand instead, and a comment there says why.
2. **A Server Action is a public endpoint.** Anyone can call it with anything. Check the input and the session inside the action, always.
3. **Be optimistic only when failure is rare and cheap.** A quantity in a cart, yes. A payment, never.

If you pass a Server Action directly to `<form action>`, the form also works before JavaScript loads. You get that for free, so do not break it for
no reason. A test in the project buys something with JavaScript turned off.

## Comments and names

A comment explains why. If it explains what, a better name is missing. Good reasons for a comment: a decision that looks wrong, a limit from
outside, a trap. Look for `noValidate` or `globalThis` in the project to see two of them.

Names carry most of the design. `isRemoved` is a question with an answer. `flag2` is a debt.

## In the project

The borders are folders: `domain`, `server`, `components`, `app`. The rule for who imports whom is
[a test](../../project/tests/architecture.test.ts) and not a paragraph in a wiki. Biome checks the rest. There is no style guide, because nobody
reads one.

## Exercise: parse, do not trust

`parseQuantityChange` receives `unknown`. It must return a typed value, or every problem at once, and never throw. Write it by hand once. After that you
will know what a library such as Zod does for you.

```bash
cd exercises
pnpm test 05-code-practices
```

Edit [`start.ts`](../../exercises/05-code-practices/start.ts), then compare with
[one solution](../../exercises/solutions/05-code-practices.ts).

Then, in the project, add a sixth result to `PlaceOrderResult`, for example `{ status: "sold-out" }`. Run `pnpm typecheck` and see where the compiler
takes you.

## Sources

- [useActionState](https://react.dev/reference/react/useActionState),
  [useOptimistic](https://react.dev/reference/react/useOptimistic) and
  [form](https://react.dev/reference/react-dom/components/form), React.
- [React 19](https://react.dev/blog/2024/12/05/react-19), the release notes. The section about Actions explains the idea.
- [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html), TypeScript Handbook. Read the part about discriminated unions.

Previous: [Module 4](../04-testing-in-practice/README.md) ·
Next: [Module 6, Performance monitoring](../06-performance-monitoring/README.md)
