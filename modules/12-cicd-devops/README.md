# Module 12: CI/CD and DevOps

A good pipeline makes a release boring. This module is about getting there: checks you trust, steps you can undo, and
no secrets lying around.

## What you will be able to do

- Read and write a small, safe GitHub Actions workflow.
- Separate putting code in production from showing it to people.
- Choose between rolling, blue-green and canary releases.
- Go back, and know it works because you tried it.

## The pipeline

**Continuous integration** answers "does this work together with everything else?" for each change. **Continuous delivery** means that every
change that passes could go out today. **Continuous deployment** means that it does, with nobody pressing a button. Most teams want the second one. The third one asks for good checks, good signals and a
quick way back.

The order of the steps is an economic decision. What fails often and costs seconds goes first: types, lint, unit tests. The build comes next, and browser tests after it, because they need it.

Build once. The files you tested must be the files you release. If you build again for production, you are releasing something that nobody tested.

## Reading our workflow

Open [`ci.yml`](../../.github/workflows/ci.yml) next to this list.

- **`permissions: contents: read`**. The token of the workflow can only read. A job that needs more asks for it itself.
- **Actions pinned to a full commit SHA**, with the version in a comment. A tag can be moved by someone who takes over the repository of the action. A commit cannot. The GitHub guide on secure use also describes lockfiles for workflow
  dependencies. They cover what your actions use inside, and GitHub considers them stronger than pinning.
- **`persist-credentials: false`**. The checkout does not leave the token in the folder, where a later step could read it.
- **`timeout-minutes`**. A blocked job must not stay there for hours.
- **`concurrency`**. A new push to a pull request cancels the check of the old one. On `main` it does not, because each version there deserves an answer.
- **`pnpm install --frozen-lockfile`**. If the lockfile does not match, it fails. In CI you want to install what you reviewed, and not what is new today.
- **`pnpm run done`**. The same command as on your machine. All the logic is in the repository and almost none in YAML, so you can test it without pushing.

Be very careful with `pull_request_target`. It runs with permissions of the repository, also for a change that comes from a stranger. If you do not know why you need it, you do not need it.

## Dependencies

Most of what you ship was written by someone else, and "Software Supply Chain Failures" is third in the OWASP Top 10 of 2025. Three habits cover a good part:

- Fewer dependencies. Each one is a person you decided to trust.
- A lockfile, always, and updates in small, regular batches.
- An audit that blocks what is serious in what you ship: `pnpm audit --prod --audit-level high`.

An audit reports known problems and nothing else. It is a smoke alarm, not an inspection.

## Configuration and secrets

What changes between environments goes in environment variables, and the code stays the same. In this project [`config.ts`](../../project/src/server/config.ts) reads them once, checks them, and stops the server when one is wrong. A server that does not start is
a good error. One that starts and fails at payment time is a bad one.

Two mistakes belong to frontend work:

- In Next.js, a variable that starts with `NEXT_PUBLIC_` ends up in the JavaScript that everyone downloads. It is not a secret, whatever you call it.
- A secret that got into the history of git is public, also after you delete the line. Replace it first and clean later.

## Deploy is not release

A **feature flag** lets you put code in production, turned off. Then you turn it on for the team, for 5% of the people, and for all. If something goes wrong, you turn it off without a deploy.

The four kinds from Pete Hodgson's article are worth knowing because they live for different times: release (days or weeks), experiment (until there is a result), operations (a switch for bad days), and permission (years).

Three rules:

1. **The same person always gets the same answer.** The exercise is about this.
2. **Every flag has an owner and an end date.** Each one doubles the possible states of the product. Old flags are the debt that everyone forgets.
3. **Decide on the server** when you can. If the browser decides, the page flickers, and the unreleased feature is already in the hands of anyone who reads the code.

A flag that protects something private is not a security control. Check the permission too.

## Ways to release

| | How it works | Good for | Watch out |
| --- | --- | --- | --- |
| Rolling | Servers change one after another | The normal case | Both versions run at the same time |
| Blue-green | A second environment, and traffic switches at once | Going back in seconds | Two environments, one database |
| Canary | A small part of the traffic goes first, and you compare | Many visits and good signals | With little traffic it tells you nothing |

All of them share a hard fact: **for some time, two versions live together**. In the browser it lasts longer, because someone has had the page open since yesterday. So:

- Keep the files of the previous version available for a while.
- An API or a table must understand the old and the new. The pattern is called expand and contract: add the new field, write both, move the readers, and delete the old one in a later release.
- Never put a change that cannot be undone in the same release as the code that uses it.

## Going back

"We can always roll back" is a hypothesis until you do it. Write the exact step, and try it on a calm Tuesday. Then answer these:

- How long does it take from the decision to the last person affected?
- Who can do it at night, with which permissions?
- What does it not undo? Emails that were sent. Charges. Data in a new format.

When there is an incident, go back first and investigate later. The pressure to "fix it forward in five minutes" is strong, and those five minutes are usually more.

## Containers

You need an image when your platform asks for one, or when you want the same package in every place. If your host builds from the repository, you may never write a Dockerfile, and that is fine. If you do write one: use several stages so that the build tools stay out, a base
image pinned by digest, a user that is not root, and a health check. Next.js has a `standalone` output that copies only the files it needs.

This project does not include one. It keeps orders in memory, so there is no honest reason to deploy it.

## In the project

- [`/api/health`](../../project/src/app/api/health/route.ts) answers if the process is alive. It says nothing about the version, and it does not call the payment provider. If a health check depends on a third party, its bad day restarts your servers.
- [`done.config.ts`](../../project/done.config.ts) asks a person: "What is the exact step that undoes this release, and has anyone tried it?"
- A Next.js detail: the project has a Content Security Policy with a nonce, so no page is static. People get the new version the next time they load a page, with no cache to clear.

## Exercise: a flag that keeps its word

`isEnabled` uses `Math.random()`. The same person sees the new checkout, reloads, and it is gone. Make the answer stable for each person, different for each flag, and monotonic: when you go from 10 to 20 percent, nobody who had it loses it.

```bash
cd exercises
pnpm test 12-cicd-devops
```

Edit [`start.ts`](../../exercises/12-cicd-devops/start.ts), then compare with [one solution](../../exercises/solutions/12-cicd-devops.ts).

Then make the pipeline fail. Fork the repository, open a pull request in your fork that adds a `console.log` to the checkout, and read the summary of the run. Does it tell you what to do without opening the log?

## Sources

- [Secure use reference](https://docs.github.com/en/actions/reference/security/secure-use) and
  [the workflow token](https://docs.github.com/en/actions/tutorials/authenticate-with-github_token), GitHub Docs.
- [Feature Toggles](https://martinfowler.com/articles/feature-toggles.html), Pete Hodgson.
- [Canary Release](https://martinfowler.com/bliki/CanaryRelease.html), Danilo Sato, and
  [Canarying Releases](https://sre.google/workbook/canarying-releases/), Google.
- [Parallel Change](https://martinfowler.com/bliki/ParallelChange.html), Danilo Sato. Expand and contract, explained slowly.
- [Config](https://12factor.net/config), The Twelve-Factor App.

Previous: [Module 11](../11-advanced-architecture/README.md) ·
Next: [Module 13, Monitoring and observability](../13-monitoring-observability/README.md)
