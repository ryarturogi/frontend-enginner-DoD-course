# 0002: A nonce for every request

Status: accepted

## Context

A checkout is a good target for injected scripts. A Content Security Policy that allows inline
scripts stops very little, and Next.js writes inline scripts into each page.

## Decision

[`proxy.ts`](../../src/proxy.ts) creates a random nonce per request and puts it in the policy.
Next.js reads it and adds it to its own scripts. The policy has no `unsafe-inline` and, in
production, no `unsafe-eval`.

## Options we did not take

- **`unsafe-inline`.** Easy, and it gives up most of the protection.
- **Hashes.** They allow static pages. They fit a site whose inline scripts are known at build time.

## Consequences

- Every page renders per request, because a nonce cannot be built in advance. Here that costs
  nothing: every page shows the cart, so every page was dynamic already. For a marketing site the
  answer would be different.
- React `style` attributes are blocked. Styles go in CSS files.
- The browser tests fail on any policy violation, so a new script tag cannot slip in unnoticed.
