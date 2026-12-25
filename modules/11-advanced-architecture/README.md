# Module 11: Advanced architecture

Architecture is the set of decisions that are expensive to change. In frontend work there are fewer than people think. This
module covers the ones that come back in every project, with their price.

## What you will be able to do

- Organize a code base so that a change touches few places.
- Keep the rules of the business apart from the framework.
- Put each piece of state where it belongs.
- Handle a service that fails, without making it worse.
- Say when a monorepo or microfrontends are worth it.

## Folders: by feature, with borders

Folders by type (`components`, `hooks`, `utils`) are fine with twenty files. With two hundred, one change opens eight folders. Folders by feature keep together what changes together.

Next.js already pushes you there: the form for the address lives next to its page. In the project, `src/components` holds only what more than one page uses. A piece starts next to the page that needs it, and moves
when a second page asks. Not before. Two similar pieces cost less than one wrong abstraction.

A border that nobody checks lasts until the first hurry. [`architecture.test.ts`](../../project/tests/architecture.test.ts) reads the imports and fails when a layer reaches where it should not. It is short, and it is the best
architecture document in the repository.

## Ports and adapters

The idea of hexagonal architecture fits in a sentence: the application talks to the outside through interfaces that it defines, and each outside thing is an adapter. You can then run the application with a test on one side and a fake on
the other.

In the project:

- The core is `placeOrder`. It knows about carts, attempts and results. It does not know Next.js, cookies or a provider.
- The ports are three interfaces: `SessionStore`, `OrderStore` and [`PaymentGateway`](../../project/src/server/payment-gateway.ts).
- The adapters are maps in memory and a fake gateway. [`services.ts`](../../project/src/server/services.ts) is the only file that chooses.

What you win: the hard part has fast tests, and changing provider touches one file. What you pay: one more jump when you read. For a page that shows a list from an API, that price is not worth it. Call the API.

A good sign that you need a port is a sentence such as "we cannot test that without the sandbox of the provider".

## State: who owns it?

Most problems with state are not about the library. They are about two owners for one fact. Ask where the truth lives:

| The truth is in... | Examples | Keep it in |
| --- | --- | --- |
| The server | Cart, orders, prices | The server. Read it in Server Components, or with a query cache on the client |
| The address bar | Filters, page, open tab | The URL. It can be shared, and Back works |
| The form | What I am typing | The inputs themselves |
| One component | Open or closed | `useState` |
| Many distant components | Theme, language | Context, or a small store |

If you follow that table, the global store stays almost empty, and the question "Redux, Zustand or Jotai?" loses importance. The project has no store. The number in the header comes from the server, like everything else.

A copy of server data in client state is a cache. Treat it as one: who refreshes it, and when?

## When the other side fails

**Timeout.** Every call needs a limit. Without it, a slow service becomes your slow service. The limit is a product decision: how long would a person wait here? The project waits 4 seconds for the payment, in [`config.ts`](../../project/src/server/config.ts).

**Retry.** It helps with a short failure and hurts with an overload. An article by Amazon calls retries selfish: the caller spends more of the server's time to improve its own chances. So retry few times, wait longer each time, and add
randomness (jitter) so that a thousand clients do not return at the same instant. Retry in one layer only. Three layers that retry three times each make 27 requests.

**Only when it is safe.** Repeating a read is harmless. Repeating a charge is not, unless the other side recognizes it. That is what an idempotency key is for: a unique value per operation, chosen by the client, which lets the server answer a
repeat with the first result. There is an IETF draft to standardize the `Idempotency-Key` header, and payment providers have offered the same idea for years.

**A timeout is not a failure.** This is the most important line of the module. When you did not get an answer, you do not know what happened. The project keeps the key and tells the person that it is safe to try again.
[ADR 0001](../../project/docs/adr/0001-idempotent-payment.md) has the details.

**Circuit breaker.** After several failures in a row, stop calling for a while and answer at once with an error or an old value. It protects a service that is trying to recover. It belongs on the server, in front of a dependency with much traffic. In a browser, each person has their
own breaker, and it learns too little to be useful.

**Degrade.** Decide what the page does without each dependency. If recommendations fail, show the page without them. If the payment fails, say so clearly. Not everything deserves an error screen.

## Offline

A service worker can serve the application with no network. It is right when people work without a connection: a technician in a basement, a form in a rural clinic. It is a commitment, because now there is an old version of your code in each
browser and you must know how to replace it. The hard part is not saving the page. It is what to do when two devices changed the same record. If you do not have an answer to that, do not offer editing offline.

A checkout does not need it. A clear message and a cart that is still there are enough.

## One repository or many

**A monorepo** gives you one change across several packages, one set of tools, and one version of the truth. It asks for a task runner with a cache when CI gets slow, and for discipline with the borders. **Many repositories** give you independence and simple
permissions. They charge you each time that a change crosses two of them: version, publish, update, repeat.

A practical rule: things that change together should live together. This repository is a small monorepo with two packages and no extra tool, because pnpm workspaces are enough.

## Microfrontends

They let several teams release parts of one page without waiting for each other. That is a solution to a problem of people, not of code. The price is known: duplicated dependencies, more bytes for the visitor, and teams that drift apart. Cam Jackson's article describes both sides fairly.

Before you go there, try the cheap versions: a modular application with clear borders, or different applications under different paths. If you have one team, you do not have the problem.

## How to choose

For each decision, write three lines: what gets easier, what gets harder, and what would make us change our mind. If you cannot fill in the second one, you are reading marketing. Then choose the option that is easiest to undo.

## Exercise: retry politely

Write `retry`. It repeats only what can succeed the next time, waits longer each time with a random part, and gives up with the last error. Time and randomness come in as parameters, so the tests take no time and need no luck. That is also ports and adapters.

```bash
cd exercises
pnpm test 11-advanced-architecture
```

Edit [`start.ts`](../../exercises/11-advanced-architecture/start.ts), then compare with
[one solution](../../exercises/solutions/11-advanced-architecture.ts).

Then answer in writing: should `placeOrder` use this function around `gateway.charge`? Consider the key, the 4 seconds, and the person who is looking at the button.

## Sources

- [Timeouts, retries, and backoff with jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/), Amazon Builders' Library.
- [The Idempotency-Key HTTP Header Field](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/), IETF draft, and
  [Idempotent requests](https://docs.stripe.com/api/idempotent_requests), Stripe.
- [Hexagonal architecture](https://alistair.cockburn.us/hexagonal-architecture/), Alistair Cockburn.
- [Micro Frontends](https://martinfowler.com/articles/micro-frontends.html), Cam Jackson, and
  [Module Federation](https://module-federation.io/guide/start/index.html).
- [Internal packages](https://turborepo.dev/docs/core-concepts/internal-packages), Turborepo.

Previous: [Module 10](../10-capstone-project/README.md) ·
Next: [Module 12, CI/CD and DevOps](../12-cicd-devops/README.md)
