# Module 13: Monitoring and observability

Two words that get mixed. **Monitoring** answers questions you prepared: is it up, how many errors are there? **Observability** is being able to
answer a question that you did not prepare: why does payment fail only for people who changed the cart in another tab? The first needs a dashboard. The second needs good data.

## What you will be able to do

- Decide which signals deserve to exist, starting from the person and not from the tool.
- Write logs that tell a story and carry no personal data.
- Report errors so that support, the log and the person talk about the same one.
- Create few alerts, and trust them.

## Start from the journey

Before installing anything, write a sentence like this for each important journey:

> When someone presses Pay, they get a clear answer in less than five seconds.

From that sentence you get everything else. What to measure: presses, answers and time. What is bad: many without an answer. What to look at when it is bad: the attempts and the gateway.

The monitoring chapter in Google's reliability book recommends four signals for a service that people use: latency, traffic, errors and saturation. For a frontend, a translation that works well is:

| Signal | In a checkout |
| --- | --- |
| Latency | The time from Pay to an answer. LCP and INP of each step |
| Traffic | Checkouts started, payments tried |
| Errors | Payments without an answer. Error pages shown. Forms rejected again and again |
| Saturation | On the server, the usual. In the browser, long tasks and memory |

Add one that no tool gives you: **the silence**. If you normally sell forty things per hour and now zero, nothing failed according to the logs. Perhaps the button does not work.

## Three kinds of data

- **Logs**: what happened, one event at a time. Good for details.
- **Metrics**: numbers over time. Cheap to keep, and good for alerts. They do not tell you who or why.
- **Traces**: the path of one request through several services. Good for "where did the time go?".

You do not need all three from the first day. With one application, structured logs with a request id get you very far. Traces pay off when a click passes through three services.

**OpenTelemetry** is the open standard to produce the three, without tying yourself to a vendor. On the server it is a good base. For the browser, its own documentation still calls the instrumentation experimental, so check its state before you rely on it. The `traceparent` header of
the W3C is what joins the parts between services.

## Logs that tell a story

One event per line, in JSON, with a name that does not change:

```json
{"level":"warn","event":"payment.unanswered","requestId":"8f0c","attempt":1,"amountCents":3600,"errorName":"TimeoutError","durationMs":4002}
{"level":"info","event":"order.placed","requestId":"b21a","attempt":1,"amountCents":3600,"itemCount":2,"durationMs":3}
```

The lines are shortened here. Read them and you know what happened to that person: the bank went silent, they pressed again, and it worked with the same attempt. That is why the attempt is in the log.

- **The name is an interface.** Someone will build an alert on `payment.unanswered`. Changing it breaks something, so treat it like an API.
- **The data goes in fields**, not inside a sentence. You cannot add up a sentence.
- **Choose the level by who must act.** `error`: something is broken and we have to look. `warn`: strange, and we handled it. `info`: a normal event of the business. A declined card is `info`.
- **Log decisions, not steps.** "Entered function" helps nobody.

## Personal data

A log gets copied, kept, indexed, and read by many people. What enters is hard to take out. The OWASP guide lists what should not be there: session identifiers, tokens, passwords, payment data, sensitive personal data.

A list of forbidden words ("remove `password`") always forgets one. Do the opposite, a list of what is allowed. In [`log.ts`](../../project/src/server/log.ts) there are fourteen fields, and everything else disappears. To log an email, someone would have to add a field called `email`, and
the reviewer will see it.

Two holes that people miss:

- **The error message.** `Invalid address: 14 Elm Street` was written by a developer and contains a person. The project logs the name of the error and never the message.
- **The URL.** `/search?q=...` and `/orders/QF-...` say more than they seem to. Log the pattern of the route.

And an honest detail about this project: Next.js also prints the complete error to the standard error output, and we did not find a way to turn that off. So the rule for the code is that an error message never carries customer data. It is written in
[`instrumentation.ts`](../../project/src/instrumentation.ts), where someone will need it.

## Errors that three people can talk about

A person sees "Something went wrong" and writes to support. How does support find that error between thousands? With a shared reference:

1. Next.js gives a server error a digest and sends only that to the browser. The message stays on the server.
2. [`error.tsx`](../../project/src/app/error.tsx) shows it: "Tell us the code...".
3. `onRequestError` writes the same digest in the log, with the route and the request id.

For errors in the browser, a service such as Sentry adds what is difficult to do by hand: it groups equal errors, translates the minified stack, and tells you which release they started in. If you use one, upload the source maps to the service and do not publish them, cut the data before it leaves, and watch the kilobytes that it
adds.

Then **clean up**. An error list with 4,000 entries is a list that nobody reads. Each week, each new error is either fixed, or assigned, or ignored with a reason.

## Few alerts, good alerts

An alert interrupts a person, perhaps while they sleep. So it must pass four questions:

1. Does it describe something that **people** suffer? "The processor is at 90%" is a possible cause. "One in ten payments has no answer" is a symptom.
2. Is it urgent? If it can wait until tomorrow, it is a ticket.
3. Is there something to do? If the answer is "wait", it is not an alert.
4. Does it say where to start? Add a link to the page you wrote in [Module 8](../08-documentation-handoff/README.md).

If you ignore an alert twice, change it or delete it. An alert that you learned to ignore is worse than none, because it also hides the next one.

### How much failure is acceptable?

Agree on a number, for example "995 of every 1,000 payments get an answer in less than five seconds, in a month". The other five are your error budget. While there is budget left, release without fear. When it runs out, stop adding features and repair. It turns a discussion of opinions into a subtraction. Use
your own number. That one is only an example.

## Look at it before you need it

A release is not finished when the deploy ends. Open the signals, wait, and look: is the event I added there? Did the errors change? Is the number of orders normal? Ten calm minutes now, and you will know what normal looks like when it is not.

The Definition of Done asks for this with a question for a person: "Which log event or metric changes if this breaks, and who looks at it?" No tool can answer that for you.

## In the project

Start it with `pnpm dev`, pay with the card that never answers, press Pay again, and read the terminal. You will see the story of the two lines above. Then read "tells the story of a payment without personal data" in [`place-order.test.ts`](../../project/tests/place-order.test.ts): it does a whole purchase and checks that no line contains the name, the address, the card or the session.

## Exercise: one safe line

`toLogLine` prints whatever you give it. Make it keep only the allowed fields, reduce an error to its name, cut the query from the route, and limit the length.

```bash
cd exercises
pnpm test 13-monitoring-observability
```

Edit [`start.ts`](../../exercises/13-monitoring-observability/start.ts), then compare with
[one solution](../../exercises/solutions/13-monitoring-observability.ts).

Then write the only alert that you would create for this checkout: the event, the amount, the period, and the first line of the instructions for whoever wakes up.

## Sources

- [Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) and
  [Embracing Risk](https://sre.google/sre-book/embracing-risk/), Google.
- [Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html), OWASP. See the section "Data to exclude".
- [What is OpenTelemetry?](https://opentelemetry.io/docs/what-is-opentelemetry/) and
  [its browser guide](https://opentelemetry.io/docs/languages/js/getting-started/browser/).
- [Trace Context](https://www.w3.org/TR/trace-context/), W3C.

Previous: [Module 12](../12-cicd-devops/README.md) ·
Next: [Module 14, Performance optimization](../14-performance-optimization/README.md)
