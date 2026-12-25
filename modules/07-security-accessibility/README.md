# Module 7: Security and accessibility

These two subjects share a module because they share a mistake: both get checked at the end, by someone else. They also share a
method. Know the few things that cause most of the harm, build them into the parts everybody uses, and let a test guard them.

## What you will be able to do

- Name the risks that belong to frontend work, and the defense for each one.
- Read a Content Security Policy and explain what it stops.
- Build a form that works with a keyboard and a screen reader.
- Know what automatic accessibility tests do not see.

## Security

### Everything from the browser is a suggestion

A hidden field, a disabled button, a value in a dropdown: a person can change all of them with the browser tools. So the server checks
everything, and the browser check exists only to be kind.

In the project the browser sends a product id and a quantity. It never sends a price. The price comes from the catalog on the server:
[`cart.ts`](../../project/src/domain/cart.ts). If your request has an amount in it, ask what happens when someone writes 1.

### Whose order is this?

Broken access control is first in the OWASP Top 10 of 2025. The typical version is simple. The page `/orders/1001` checks that you are signed in, and forgets
to check that the order is yours. Change the number and read someone's address.

A random id makes guessing hard. It does not replace the check, because ids end up in emails, screenshots and logs. In
[the order page](../../project/src/app/orders/%5Bid%5D/page.tsx) the comparison is one line, and an order of another person gets the same 404 as an order that does not exist. A
[test](../../project/e2e/security.spec.ts) opens it from a second browser.

### Scripts that are not yours

In cross-site scripting, someone else's code runs in your page with the powers of your user. React escapes text for you, so the holes are the places where you step around it:

- `dangerouslySetInnerHTML`. If you need it, clean the HTML with a maintained library, on the server.
- URLs from people. `javascript:` is a URL. Check the protocol.
- Redirects. `?next=//evil.example` starts with a slash and still leaves your site. The exercise has this one.
- Third-party scripts. You did not write them, and they can read the page. Count them.

A **Content Security Policy** is the second wall. It tells the browser which scripts may run. The version that works uses a nonce: a random value that changes with every response and that
your own scripts carry. An injected script does not have it, so it does not run. Lists of allowed domains look stricter, and in practice they can often be bypassed.

The cost is real: a page with a nonce cannot be built in advance. [ADR 0002](../../project/docs/adr/0002-nonce-csp.md) explains why that was free here and would not be on a
marketing site. The policy itself is in [`security-policy.ts`](../../project/src/server/security-policy.ts).

### Requests that the person did not make

In cross-site request forgery, another site makes the browser of your user send a request to yours, with the cookies. Server Actions in Next.js accept only POST and compare the
`Origin` of the request with the host. Cookies with `SameSite=Lax` add another layer. If you write your own route handlers that change data, you do not get the origin check. You have to do
it.

### Sessions

The cookie is `HttpOnly`, so scripts cannot read it, and `Secure` when the site uses HTTPS. In production it is called `__Host-session`. The prefix makes the browser refuse it unless it is
secure and belongs to exactly this host. Do not put tokens in `localStorage`, where any script can read them.

One thing that surprises people: Safari does not accept `Secure` cookies on `http://localhost`, and Chrome does. That is why the project decides from the address, in
[`current-session.ts`](../../project/src/server/current-session.ts).

### Cards

This demo has card fields to teach validation. A real shop should use the fields that the payment provider hosts, so that the number never reaches your server. The safest data is the data
you never had.

## Accessibility

The standard is WCAG 2.2, and level AA is the usual target. You do not need to memorize it. Most of the harm in web apps comes from a short list.

### Use the element that exists

The first rule of ARIA is to not use ARIA when an HTML element does the job. A `<button>` has focus, Enter, Space, a role and a disabled state. A `<div onClick>` has none of them, and adding them
back takes more code than the button.

### Forms

A field needs three connections. The label is tied to it. The hint and the error are tied to it with `aria-describedby`. When it is wrong, it says so with `aria-invalid`. See
[`field.tsx`](../../project/src/components/field.tsx). Because every form uses it, the work was done once.

After a failed submit, tell people. The [summary](../../project/src/components/error-summary.tsx) takes the focus, says what happened, and links to each field. Color alone is not a message: a red border means nothing to
someone who cannot see red.

### Focus is the cursor of many people

Every time you remove or replace something, ask where the focus went. If the focused element disappears, the person falls to the top of the page with no explanation. In the project:

- A new step puts the focus on its heading: [`page-heading.tsx`](../../project/src/components/page-heading.tsx).
- Removing a line from the cart moves the focus to the title, and a status says the new total.
- The busy button uses `aria-disabled`. With `disabled` it would lose the focus.

Do not remove the outline. Design it.

### Announce, but not twice

`role="status"` speaks when the person has a pause. `role="alert"` interrupts. The pattern guide of the W3C says that an alert should not move the focus. So choose one: move the focus, or announce. Both
together repeat everything. The first version of the error summary here had both, and reading the guide fixed it.

### New in WCAG 2.2, and relevant here

- **Target size**: 24 by 24 CSS pixels at least, or enough space around. The buttons here are 44 or more.
- **Redundant entry**: do not ask twice for the same thing in one session. The address stays filled in when you come back.
- **Focus not obscured**: a sticky header must not cover the element that has the focus.
- **Accessible authentication**: allow password managers and pasting. Do not make people solve puzzles to sign in.

### What the machine does not see

axe finds missing names, poor contrast and broken references. It cannot tell you that a label is confusing, that the order makes no sense, or that the message is too fast. So the Definition of Done has two items: an
automatic one, and a question for a person with a screen reader. The first run with VoiceOver is slow and uncomfortable. It gets faster with practice.

## In the project

```bash
pnpm done --only accessibility,security   # after a build
```

[`accessibility.spec.ts`](../../project/e2e/accessibility.spec.ts) also buys something with only the keyboard, and checks that nothing scrolls sideways at 320 pixels, which is what a person sees at 400% zoom on a
1280 pixel screen.

## Exercise: two small doors

One file, two problems. A field that looks correct and is silent for a screen reader, and a redirect that trusts a slash.

```bash
cd exercises
pnpm test 07-security-accessibility
```

Edit [`start.tsx`](../../exercises/07-security-accessibility/start.tsx), then compare with
[one solution](../../exercises/solutions/07-security-accessibility.tsx).

Then turn on the screen reader of your system (VoiceOver on a Mac, with Command and F5), close your eyes, and buy a notebook in the project. Write down the first moment when you did not know where you were.

## Sources

- [OWASP Top 10:2025](https://top10.owasp.org/2025/), and the cheat sheets about
  [object references](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html),
  [CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) and
  [input validation](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html).
- [Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP), MDN, and
  [strict CSP](https://web.dev/articles/strict-csp), web.dev.
- [Using HTTP cookies](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies), MDN.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and
  [what is new in it](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/), W3C.
- [Using ARIA](https://www.w3.org/TR/using-aria/) and the
  [alert pattern](https://www.w3.org/WAI/ARIA/apg/patterns/alert/), W3C.
- [Accessibility testing](https://playwright.dev/docs/accessibility-testing), Playwright.

Previous: [Module 6](../06-performance-monitoring/README.md) ·
Next: [Module 8, Documentation and handoff](../08-documentation-handoff/README.md)
