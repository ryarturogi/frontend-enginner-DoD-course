# Module 10: Capstone project

Until now you have read a finished checkout. In this module you change it. You will add discount codes and take them through the
whole Definition of Done, with nobody telling you which file to open.

## What you will be able to do

- Take a vague request and turn it into criteria that a test can check.
- Plan a change that crosses all the layers, in small steps.
- Finish it: tests, accessibility, logs, documents, and a way back.
- Defend your decisions in writing.

## The request

It arrives as real requests do, short and incomplete:

> We want to send discount codes by email in January. The customer types the code in the cart and pays less. Can we have it this week?

Do not open the editor yet.

## Step 1: ask

Write down the questions that this message does not answer. Here are some. Find at least three more.

- Is it a percentage, an amount, or both? What happens with half a cent?
- Can one person use it twice? Can two codes be combined?
- Free shipping starts at $50. Is that before or after the discount?
- When exactly does it expire, and in which time zone?
- What if the code expires between the cart and the payment?

You have no product manager here, so decide yourself and write each answer in one line. These are assumptions, and assumptions must be visible.

If you need a starting point, use this one: two codes, `PAPER10` for 10 percent and `WELCOME5` for 5 dollars. One code per order. It applies before the shipping rule. The total never goes below
zero. They expire on a date in UTC.

## Step 2: write the criteria

Three to six sentences that anyone can check. Include the unhappy ones:

- When I apply a valid code, I see the discount as its own line and the new total.
- When the code does not exist or has expired, the message says so, and what I typed is still there.
- When I change the cart, the discount is calculated again.
- When the code expires before I pay, I see the new total and confirm it. Nobody charges me an amount that I did not see.

The last one is the difficult one.

## Step 3: plan by layers

Look at how the project is divided and place each piece before you write it:

| Question | Where | Look at |
| --- | --- | --- |
| How is a discount calculated? | `src/domain`, a pure function | [`cart.ts`](../../project/src/domain/cart.ts) |
| Which codes exist? | `src/domain`, invented data | [`catalog.ts`](../../project/src/domain/catalog.ts) |
| Where do we remember the applied code? | The session | [`checkout-session.ts`](../../project/src/server/checkout-session.ts) |
| How does it arrive from the browser? | A Server Action with a schema | [`actions.ts`](../../project/src/app/cart/actions.ts) |
| How does it look and speak? | A form in the cart | [`field.tsx`](../../project/src/components/field.tsx), [`totals-list.tsx`](../../project/src/components/totals-list.tsx) |
| Is the amount still right when they pay? | The payment flow | [`place-order.ts`](../../project/src/server/place-order.ts) |

Two traps are waiting:

1. **The payment key.** Two charges with the same key are the same charge. If applying a code changes the amount, what must happen to the key?
   [ADR 0001](../../project/docs/adr/0001-idempotent-payment.md) and the function `withCart` have the answer.
2. **The old page.** Someone has the payment page open with the old total while they apply a code in another tab. The project already solves this for the cart. Does your change go through the same door?

## Step 4: build in small steps

One commit each, and the checks are green after every one:

1. The rule and its tests. Amounts in whole cents. Decide how to round, and write why.
2. The session remembers the code. The totals include it.
3. The action and the form. First without JavaScript, then with it.
4. The unhappy paths: unknown, expired, changed cart, expired while paying.
5. A browser test that buys something with a code. It uses the page object, so add a method to [`shop.ts`](../../project/e2e/shop.ts) with a name that a customer would understand.
6. A log event. The code itself is not personal data. Is it something you want in the logs anyway? The list of allowed fields will ask you.
7. The documents: the project README, and a decision record if you chose something that is not obvious.

While you work, run the fast part. At the end of each step, run everything:

```bash
cd project
pnpm done --only types,lint,unit
pnpm done
```

## Step 5: finish

The machine will say that it is satisfied and leave you six questions. Answer them for real:

- **Another person read it.** Ask someone. If you study alone, wait a day and read the diff from the last file to the first.
- **Screen reader.** Is the discount announced after you press Apply? Where did the focus go?
- **Real phone.** Can you type the code with the keyboard open and still see the button?
- **Signals.** Codes stop working on the first of January. How do you find out before the customers write?
- **Going back.** Support says that a code gives too much. How do you turn it off, and how long does that take?
- **Documents.** Do they still tell the truth?

If the answer to the last technical question is "I deploy again", think about [Module 12](../12-cicd-devops/README.md).

## How to judge your own work

Do not grade it from 1 to 10. Read each sentence and answer yes or no.

| | It works | It is ready |
| --- | --- | --- |
| Rules | The total is right | The borders are tested: zero, exactly $50, the last second |
| Security | The code is checked | The browser never sends an amount, and nobody can find codes by trying thousands |
| Interface | There is a field and a button | It works without JavaScript, by keyboard, at 320 pixels, and in both themes |
| Failure | There is an error message | The message says what to do, and nothing that was typed got lost |
| Payment | The lower amount is charged | Two tabs, a timeout and an expired code do not produce a wrong charge |
| Handoff | The code is clear | Someone else could turn it off at night with what you wrote |

"Nobody can find codes by trying thousands" is not solved by this project. It has no rate limit, and its README says so. Implementing one or documenting why not are both good answers. Not noticing is the bad one.

## No solution is included

That is on purpose. The exercises in the other modules have one good answer each, and this one has several. What you can compare is the reasoning. Write one page that covers: the decision you doubted most, the option you
did not take, what you left out, and what you would check after one week in production.

That page is also the best material you can have for [Module 15](../15-interview-preparation/README.md).

## Other ideas, if you prefer your own

Each one touches a different difficulty:

- **Limited stock.** Two people buy the last notebook at the same time.
- **A real database.** Replace the memory stores. The interfaces are ready, and the unique index on the checkout id is the interesting part.
- **Another language.** Dates, money, plurals, and an address form that changes with the country.
- **Cancel an order.** A new state, a refund, and a gateway that can also fail when it gives money back.

Do not choose two. One finished feature teaches more than three open ones.

## Sources

This module uses the ones of the others. Two are worth keeping open while you work:

- [Idempotent requests](https://docs.stripe.com/api/idempotent_requests), Stripe. How a real provider treats a repeated key, also when the parameters changed.
- [What is new in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/), W3C. Several criteria are about forms like this one.

Previous: [Module 9](../09-team-workflow/README.md) ·
Next: [Module 11, Advanced architecture](../11-advanced-architecture/README.md)
