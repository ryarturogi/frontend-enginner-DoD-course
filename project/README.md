# Quillfen checkout

A small shop with a complete checkout: cart, address, payment and confirmation. The
[course](../README.md) uses it as its worked example. The shop, its products and its cards are
invented, and no payment is real.

## Run it

You need Node 24 and pnpm. From the root of the repository:

```bash
pnpm install
pnpm dev
```

Open http://localhost:3200. The app needs no database, no account and no environment file.
[`.env.example`](./.env.example) lists the four settings you can change.

The payment page shows three test cards. One is approved, one is declined, and one never answers.
Try the third: press Pay, read the message, and press Pay again.

## Check it

```bash
pnpm exec playwright install chromium webkit   # once
pnpm done
```

`pnpm done` runs the [Definition of Done](./done.config.ts). To see the items, run
`pnpm done --list`. To run some of them, run `pnpm done --only types,unit`.

| Command                  | What it does                                                |
| ------------------------ | ----------------------------------------------------------- |
| `pnpm test`              | Unit and component tests with Vitest                        |
| `pnpm build && pnpm e2e` | Browser tests with Playwright, against the production build |
| `pnpm e2e --ui`          | The same tests, one step at a time                          |
| `pnpm lint`              | Biome. `pnpm format` applies the fixes                      |

## Where things are

```text
src/domain       Rules with no framework: prices, cart, address, card. Runs anywhere.
src/server       Session, orders, gateway, log and the payment flow. Never reaches the browser.
src/components   Pieces of interface that more than one page uses.
src/app          Routes, Server Actions and the forms that belong to one page.
src/proxy.ts     Content Security Policy and request id, on every request.
tests            Vitest. e2e holds Playwright.
```

`domain` imports nothing from the other folders. `app` may import from all of them. [A
test](./tests/architecture.test.ts) enforces the borders.

## Decisions

- [0001: One charge per checkout](./docs/adr/0001-idempotent-payment.md)
- [0002: A nonce for every request](./docs/adr/0002-nonce-csp.md)
- [0003: Orders live in memory](./docs/adr/0003-memory-stores.md)

## What it leaves out

This is a teaching project. Before a shop like this took real money it would need, at least:

- A real payment provider with hosted card fields, so that card numbers never touch this server.
- A database, with a unique index on the checkout id.
- A job that finds charges without an order and refunds them. ADR 0001 explains how one can appear.
- Rate limits on the payment form and on `/api/vitals`.
- Stock, taxes, receipts, refunds and accounts.
