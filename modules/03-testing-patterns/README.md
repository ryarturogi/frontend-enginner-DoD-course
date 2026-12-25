# Module 3: Testing patterns

A test has one job: to fail when the behavior breaks, and to stay quiet when it does not. Many test suites do
the opposite. They fail when you rename a variable, and pass while customers cannot pay. Patterns help, if you
know which problem each one solves.

## What you will be able to do

- Choose the cheapest kind of test that can catch a given bug.
- Structure a test so that a failure explains itself.
- Use properties, golden files and contracts where examples are not enough.
- Find out if your tests would notice a bug.

## Pyramid, trophy, and what they agree on

The pyramid says: many small tests, fewer in the middle, very few through the interface. The trophy says: static
analysis at the base, and most of the weight on integration tests. People argue about the shape. Both say the same
useful things:

- Test at the lowest level that can see the bug. Do not start a browser to check a rounding rule.
- Do not test the same thing at every level. When the rule changes, you want to change one test.
- A test that resembles how people use the software gives more confidence, and usually costs more time.

Do not aim for percentages. Ask where the risk is. In a checkout, prices and card rules have many cases and no
interface, so they get many small tests. The order of the steps has few cases and many parts, so it gets a few
browser tests. The shape is a result, not a goal.

| If the bug would be in... | Test it with... |
| --- | --- |
| A wrong type or a missing case | The type checker. It is the cheapest test you have |
| A rule, a calculation, a parser | A unit test with no mocks |
| How a component reacts to a person | A component test in a simulated DOM |
| How the parts work together | A browser test against the production build |
| What an external service really does | A contract test, from time to time |

## Structures

These four are nearly the same idea with different names. The point is that a reader finds the three parts without
looking for them.

**Arrange, act, assert.** The default. Prepare, do one thing, check. Leave a blank line between the parts and you will
not need comments that name them.

```ts
it("ships free from exactly 50 dollars", () => {
  const cart = [{ productId: "desk-pad", quantity: 1 }, { productId: "linen-tape", quantity: 4 }];

  const totals = priceCart(cart);

  expect(totals.shippingCents).toBe(0);
});
```

**Given, when, then.** The same three parts in the words of the business. Use it when someone outside the team reads the
test. Tools such as Cucumber go further and keep the sentences in separate files. That pays off only if those
people really read and write them. If not, you maintain a second language for nobody.

**Setup, execute, assert, teardown**, also called four-phase. It adds the cleanup. You need it when a test leaves
something behind: a file, a row, a fake clock. Better still, give each test its own world, and there is nothing to
clean. Look at `setup()` in [`place-order.test.ts`](../../project/tests/place-order.test.ts): new stores and a new
gateway for each test.

One more rule matters more than the structure: **name the behavior, not the function**. "charges once when the button
is pressed twice" tells you what broke at three in the morning. "placeOrder works" does not.

## When examples are not enough

**Properties.** You write a rule that must hold for any input, and a library such as fast-check generates the inputs. When
one fails, it reduces it to the smallest case. It fits code with a clear rule: parsers, sorting, money, anything with a
round trip. For example: "for any cart, the total is the subtotal plus the shipping", or "for any two percentages,
raising a flag never removes a customer". It does not fit "the button opens the dialog".

**Golden files.** Save the output, compare the next run, and approve the differences. Good for a large output that is hard
to describe, and for old code you must change before you understand it. The weak point is people. A snapshot of 400 lines
gets approved without reading. Keep them small, or do not have them.

**Contracts.** A fake service answers what you believe the real one answers. A contract test runs the same checks against the
fake and the real one, so you learn when your belief is out of date. Martin Fowler makes a point that saves a lot of
pain: these tests follow the rhythm of the other team's changes, so they do not belong in the pipeline that blocks yours.

**Mutations.** Who tests the tests? A mutation tool changes your code (`>=` becomes `>`), runs the suite, and expects a
failure. If everything stays green, nobody was watching that line. Running it on a whole project is slow. Running it on
the file with the money rules is cheap and humbling. You can also do it by hand: break the code on purpose and see which
test notices.

## Tests written by a machine

An assistant will write thirty tests in a minute. Most will describe what the code does today, bugs included. Use it for the
cases you list, not for deciding which cases matter. Then check each test by breaking the code. If you cannot make it fail,
delete it.

## In the project

- [`cart.test.ts`](../../project/tests/cart.test.ts): rules at their borders. 49.99 and 50.00 matter. 73.12 does not.
- [`validation.test.ts`](../../project/tests/validation.test.ts): tables of cases with `it.each`, so that a new case
  is one line.
- [`place-order.test.ts`](../../project/tests/place-order.test.ts): the payment flow with a fake gateway that can approve,
  decline or go silent. No mocks of our own code. The tests check what happened (one charge, one order) and never which
  function was called.
- [`architecture.test.ts`](../../project/tests/architecture.test.ts): a test for a rule about the code itself.

Coverage has a threshold of 90% on `src/domain` and `src/server`. It is a floor that shows forgotten code. Nobody on this
project should ever write a test to move that number.

## Exercise: catch the bug

This one is upside down. The function is right, and you write the checks. The test file has six wrong versions of a shipping
rule. The bugs are ordinary ones: off by one, a forgotten empty case, dollars where cents belong.

```bash
cd exercises
pnpm test 03-testing-patterns
```

Edit [`start.ts`](../../exercises/03-testing-patterns/start.ts) until your checks accept the correct version and catch the
other six. Use as few checks as you can. Then read
[one solution](../../exercises/solutions/03-testing-patterns.ts) and answer: which of your checks could you delete without
losing a bug?

To continue in the project, change `>=` to `>` in [`cart.ts`](../../project/src/domain/cart.ts) and run `pnpm test`. One test
should fail and explain itself. Undo it, and try three more lines.

## Sources

- [The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html), Ham Vocke. The section about
  avoiding test duplication is the best part.
- [The Testing Trophy](https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications), Kent C. Dodds.
- [Contract Test](https://martinfowler.com/bliki/ContractTest.html), Martin Fowler. One page.
- [fast-check: introduction](https://fast-check.dev/docs/introduction/). Why properties find what examples miss.

Previous: [Module 2](../02-definition-of-done/README.md) ·
Next: [Module 4, Testing in practice](../04-testing-in-practice/README.md)
