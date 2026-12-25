# Module 15: Interview preparation

A senior frontend interview does not ask if you know React. It asks what you do when nobody tells you what to do. This module turns
what you did in the course into something you can explain, without memorizing answers.

One rule before we start: **tell only what happened**. An invented story falls apart at the second question, and the second question always comes.
A small true story, with a mistake inside, is worth more than a big perfect one.

## What you will be able to do

- Explain how a senior role is different, with examples of your own.
- Lead a frontend system design conversation of 45 minutes.
- Solve a component exercise out loud, with the cases that others forget.
- Tell five real stories with a structure.
- Find out if you want to work there.

## What changes when you are senior

The word means different things in each company, so read the offer and ask. In general, what grows is not the difficulty of the code. It is the size of the problem that someone can leave in your hands.

| | A mid-level answer | A senior answer |
| --- | --- | --- |
| Request | "How do I build it?" | "What problem is it, and is there a cheaper way?" |
| Technology | "I would use X" | "X, because of this. It costs us that. I would change if..." |
| Bug | "I fixed it" | "I fixed it, and now it cannot come back in silence" |
| Team | "My part is ready" | "What is blocking the others?" |
| Not knowing | Hides it | "I do not know. I would find out like this" |

Above senior, the paths separate. Will Larson describes four common shapes of staff engineers: someone who leads a team technically, an architect, someone who solves hard problems, and the right hand of a director. If the role says "staff", ask which one they need.

## System design for frontend

You get an open question: a product catalog, a chat, a feed, a dashboard with live data, an editor for several people. Nobody expects a complete solution. They look at how you organize the uncertainty. A guide for 45 minutes:

1. **Ask (5-8 min).** Who uses it, on what device, with what network? How much data? Does it need offline, several languages, search engines? What is out? Write the answers where both of you can see them.
2. **Draw the path of the data (10 min).** From the server to the screen and back. What is rendered where, and why. Which API you need. Where each piece of state lives.
3. **Go deep in one or two parts (15 min).** Choose the difficult one, or ask which one they prefer. In a feed it is pagination and position. In a chat, order and reconnection. In an editor, conflicts.
4. **Break it (5-10 min).** Slow, down, twice, two tabs, old version. This is where most people have nothing to say, and you have a whole course.
5. **Close (5 min).** How you would release it, how you would know if it works, and what you would do differently with more time.

Think out loud, with the trade-offs in words: "I choose polling every 10 seconds. It is simpler than a socket and enough if a delay is acceptable. If it has to be instant, I change." That sentence shows more than ten names of libraries.

**Practice with something you know.** Take the checkout of this project and explain it in ten minutes to someone, with one sheet of paper. Then answer: What if there were a hundred times more traffic? What if we sold in twenty countries? What if the provider went down for one hour on the busiest day?

## Component exercises

Usual ones: a search with suggestions, a modal, tabs, an infinite list, a form with steps, a countdown. The simple version takes ten minutes. The rest of the time is what they evaluate:

- **Ask and list.** "Before I start: is there a maximum of results? What do we show if there are none?" Write a list of cases as comments, and mark them while you advance.
- **Start with HTML.** The right element gives you half of the accessibility.
- **Make something work soon**, and then improve it. A complete simple version beats half of a perfect one.
- **Then the cases**: empty, loading, error, answers out of order, clicking twice, unmounting, keyboard.
- **Finish with a test**, or say which three you would write.

If you get stuck, say it: "I have two ideas, and I do not know which is better. I will try the first one for five minutes." Silence is hard to evaluate.

Ask about assistants. Some companies forbid them in the interview, others expect you to use one. If you can, use it as at work: read what it writes and correct it out loud. If you cannot, do not. Being caught ends the process.

### Knowledge questions

They come back again and again because they distinguish using from understanding. For each one, prepare an explanation of two minutes and a real place where it mattered to you:

- How does the browser go from HTML to pixels, and what blocks it?
- What is the event loop, and why does a page freeze?
- What is the difference between a Server Component and server rendering?
- What does hydration do, and why does it fail?
- When is an effect the wrong tool?
- How does a CSP with a nonce stop an injected script?
- What do `SameSite`, `HttpOnly` and `Secure` do?

## Your stories

You will hear "tell me about a time when...". Prepare five true stories, and each will serve for several questions:

1. A technical decision that you defended, and what you gave up.
2. Something that you broke, and what changed after.
3. A disagreement with someone, and how it ended.
4. Somebody that you helped to grow, or who helped you.
5. A time when you said no, or cut the scope.

STAR is a well-known structure: situation, task, action, result. Two sentences for the first two, most of the time for what **you** did, and an honest result. Three frequent problems:

- **Too much "we".** Say what your part was. It is not arrogance. They need to know.
- **A result without a measure.** If you have a number and you can share it, use it. If you do not have it, say so: "We did not measure it. Support tickets about this stopped. Today I would measure it first." Never make one up.
- **Too smooth.** Include what went wrong and what you would do differently. That part is the one that sounds true, because it is.

Respect what is confidential. You can explain the problem and your reasoning without names of clients or internal figures. The interviewer also notices how you will talk about them one day.

## Show your work

You do not need ten projects. One small and finished repository, with a README that helps, tests that make sense, and a decision record, says a lot about how you work. If you did the [capstone](../10-capstone-project/README.md), you have it. Say which part came from this course and which one is yours.

They will probably read the code before you talk. Look at it as they would: does it run with the commands of the README? Is there something in the history that should not be there? Can you explain each file?

## Your questions

You are also choosing. Ask for facts and not for opinions, because everybody "cares about quality":

- What happened in the last incident, and what changed after it?
- How long does a small change take from the merge until people use it?
- What does your Definition of Done say? When was it last skipped?
- What would you want me to have solved after three months?
- Who decides when a deadline and quality collide? Do you have a recent example?
- Why is this position open?

An uncomfortable silence is also an answer.

## A plan for four weeks

About five hours a week. Move it to fit your life.

| Week | Work | You finish with |
| --- | --- | --- |
| 1 | Write your five stories. Tell them out loud and record yourself | Five stories of two minutes |
| 2 | Three design questions with a clock and paper | Three sheets, and a list of what you did not know |
| 3 | Four component exercises, 45 minutes each | Your personal list of forgotten cases |
| 4 | Two mock interviews with a person who will be honest. Read about the company | Your questions, and rest |

After each real interview, write down the questions in ten minutes, and what you would answer now. A "no" rarely comes with a good explanation, and often it has little to do with you. Improve what you can see, and continue.

## Exercise: the search box

It is one of the most frequent exercises, and the first version of almost everyone has the same bug: an old answer arrives late and replaces the new one. Set a clock for 45 minutes and speak out loud while you solve it.

```bash
cd exercises
pnpm test 15-interview-preparation
```

Edit [`start.tsx`](../../exercises/15-interview-preparation/start.tsx), then compare with
[one solution](../../exercises/solutions/15-interview-preparation.tsx).

Then explain in two minutes why you need to cancel the request **and** ignore the late answer, or why one of the two is enough.

## Sources

- [The STAR method](https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method), National Careers Service, United Kingdom.
- [Staff archetypes](https://staffeng.com/guides/staff-archetypes/), Will Larson.
- [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect), React. The section on fetching data explains the bug of the exercise.

Previous: [Module 14](../14-performance-optimization/README.md) ·
Back to [the course](../../README.md)
