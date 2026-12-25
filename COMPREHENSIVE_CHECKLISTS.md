# Checklists

These lists explain the [Definition of Done of the project](./project/done.config.ts) for people. The titles are the same, and
[a test](./project/tests/done-config.test.ts) fails if one is missing here.

How to use them: run `pnpm done`, and open the list of the item that failed. For the questions at the end, sit down with someone. Copy what is useful to your team and
delete the rest. A list that is too long does not get read.

## Checked by a machine

### The types are sound

`types` · [Module 5](./modules/05-code-practices/README.md)

- `strict` is on, and there is no `any`.
- Data from outside has a schema. There is no `as` to silence the compiler.
- A `switch` over states covers all of them.

### The code follows the shared rules

`lint` · [Module 5](./modules/05-code-practices/README.md)

- The tool formats. Nobody discusses it in a review.
- There is no debug code and no commented code.
- Each exception to a rule says why, on the same line.

### Rules, money and payment are tested, and layers respect their borders

`unit` · [Module 3](./modules/03-testing-patterns/README.md)

- Each rule has tests at its borders.
- A bug that got fixed has a test that failed before.
- You broke the code on purpose, and a test noticed.
- No test depends on another one, on the clock or on luck.

### The production build works

`build` · [Module 12](./modules/12-cicd-devops/README.md)

- It builds from a clean install with a frozen lockfile.
- A wrong setting stops the server at the start.
- No variable that is public to the browser contains a secret.

### A customer can buy, also after a decline, a timeout or without JavaScript

`journey` · [Module 4](./modules/04-testing-in-practice/README.md)

- The main journey runs in a real browser, against the production build.
- Each expected failure has its own message and a way to continue.
- Doing it twice does not do it double.
- The empty, loading and error states exist and make sense.

### No axe violations, and the keyboard and focus work

`accessibility` · [Module 7](./modules/07-security-accessibility/README.md)

- Everything can be done with the keyboard, and you always see where the focus is.
- Each field has a label. The error is connected to its field and says what to do.
- When something appears or disappears, the focus goes to a place with sense.
- Contrast is enough in light and dark. Color is never the only signal.
- At 320 pixels wide nothing scrolls sideways.

### Headers, session and orders are protected

`security` · [Module 7](./modules/07-security-accessibility/README.md)

- The server checks every input and ignores what it did not ask for.
- Each object that is read or changed is checked against its owner.
- The browser never sends a price or a permission.
- The session cookie is `HttpOnly`, `SameSite` and `Secure`.
- The security policy blocks a script without its nonce.

### Every step stays inside its performance budget

`performance` · [Module 14](./modules/14-performance-optimization/README.md)

- The limits are close to what was measured, and not round numbers.
- Images have a size. Nothing moves when it loads.
- Raising a limit is a decision, with its reason in the same change.

### No production dependency has a known high or critical vulnerability

`dependencies` · [Module 12](./modules/12-cicd-devops/README.md)

- Each new dependency has a reason and someone who looked at it.
- The lockfile is in the repository.
- Actions in CI are pinned to a commit and have the least permissions.

## Answered by a person

### Another person read the change

`review` · [Module 9](./modules/09-team-workflow/README.md)

- It does one thing, and the description says how to see it.
- The author said where they are not sure.
- The person who read it can explain how it fails.

### Someone bought something with a screen reader

`screen-reader` · [Module 7](./modules/07-security-accessibility/README.md)

- Each step announces where you are.
- Errors and new totals are heard, once.
- Buttons and links make sense out of context: "Remove desk pad", and not "Remove".

### Someone used it on a real phone

`real-device` · [Module 14](./modules/14-performance-optimization/README.md)

- A mid-range phone, with mobile data, in the hand.
- The right keyboard opens for each field, and it does not cover what matters.
- Every button can be pressed with a thumb.

### We know how we will notice a failure

`signals` · [Module 13](./modules/13-monitoring-observability/README.md)

- There is an event with a stable name for each result that matters.
- No log line has personal data.
- Someone will look at it after the release, and we know who.

### We know how to go back

`rollback` · [Module 12](./modules/12-cicd-devops/README.md)

- The exact step is written, and somebody has tried it.
- The previous version understands the data that the new one writes.
- We know what going back does not undo.

### The documents still tell the truth

`docs` · [Module 8](./modules/08-documentation-handoff/README.md)

- The commands in the README work on a clean machine.
- Each decision that is hard to reverse has a record, with the options that were rejected.
- What is known and not solved is written down.
