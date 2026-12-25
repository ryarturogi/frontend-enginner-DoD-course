# 0001: One charge per checkout

Status: accepted

## Context

People press Pay twice. Browsers resend forms. Networks drop the answer after the bank has already
moved the money. In each case the same request reaches us again, and a simple handler charges again.

## Decision

Each purchase has a `checkoutId`. The server creates it, and changes it when the cart changes. The
payment form carries it. [`place-order.ts`](../../src/server/place-order.ts) then follows four rules:

1. If the checkout already has an order, return that order.
2. If a payment for the checkout is running, wait for that one.
3. Send the gateway the key `checkoutId:attempt`. The attempt number goes up only after a clear
   decline. After a timeout it stays the same, so the retry repeats the same charge and the gateway
   returns the first result.
4. If the form carries an old `checkoutId`, charge nothing and say that the cart changed.

## Options we did not take

- **Disable the button.** It helps with double clicks. It does nothing for a lost answer or a second
  tab. We show a pending state for people, and do not count on it for safety.
- **Create the key in the browser.** This is common for public APIs. Here the server already knows
  the cart, and a key made on each page load would change on refresh, which is when it matters most.
- **Create the order first, as "pending", and charge after.** This is the better design with a
  database, because a crash leaves a trace. In memory a crash loses everything anyway.

## Consequences

- After a timeout, the customer gets the result of the first try even if they type another card.
  The message on the page says so in plain words. Our fake gateway allows this. Some providers
  compare the two requests and answer with an error when the card changed, so with a real one you
  would first ask what happened to the old key.
- If the customer gets a timeout, then changes the cart, the first charge can stay without an order.
  A real shop needs a job that compares charges with orders and refunds the difference.
- Rule 2 lives in the memory of one process. With two servers, a unique index in the database has to
  do that work.
