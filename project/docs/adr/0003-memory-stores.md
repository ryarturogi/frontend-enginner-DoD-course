# 0003: Orders live in memory

Status: accepted

## Context

The course needs a project that starts with one install and no accounts. It also needs to show where
a database would go.

## Decision

Sessions and orders sit behind two small interfaces, `SessionStore` and `OrderStore`. The only
implementations are maps in memory. [`services.ts`](../../src/server/services.ts) picks them.

## Consequences

- Nothing to install, and tests run fast.
- A restart forgets every cart and order. The confirmation page says so.
- Only one server process can run. Two would not see each other's carts.
- The interfaces are async even though a map is not, so a real database fits without touching the
  code that uses them.
