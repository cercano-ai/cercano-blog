---
title: Introducing Cercano
description: For the last year and a half, I’ve been building the coding agent I wanted to use. It runs with local and cloud models, often in the same conversation.
topic: Launch
author: Bryan Costanich
published: "2026-12-29"
draft: false
cover: /assets/terminal.svg
coverAlt: A small retro computer with the Cercano prompt on its screen.
---

For the last year and a half, I’ve been building a different kind of coding agent. It’s called Cercano, and today I’d like you to try it.

I got tired of being tied to frontier models in ChatGPT and Codex. I like those models. I just don’t need one to go spelunking through a codebase to find out where a setting gets read. I’ve got a perfectly good machine sitting right here that can do that.

So I tried a bunch of other harnesses. Some were so stripped down I had to put everything I wanted back in, piece by piece. Others put a surprising amount of machinery between me and the model. Provider proxies, clunky orchestration, and a hundred little UX paper cuts.

Eventually I had a pretty good idea of what I wanted to build.

![A Cercano terminal session showing the active models and context meter.](../assets/terminal-session.png)

## I wanted to pick more than one model

Say I’m adding a daylight theme to an app that’s only ever had a dark one. The interesting question is how to do it without scattering theme checks all over the codebase. I’ll happily spend some of my best model’s tokens thinking that through.

Meanwhile, a local model can find every hardcoded color in the app. Once we’ve settled on a design, I want the agent to make a plan, work through the changes, and run the tests. Then I might want a different model to review the diff.

In Cercano, I can set those routes up once. From then on, I work in the main chat and Cercano sends each kind of job to the model I picked for it. I can balance the work across accounts I already pay for, stretch my token budget, or run the whole thing locally.

That’s probably the part I’ve had the most fun dialing in. I’m curious what combinations other people will come up with.

## Sometimes I want to watch

I want an agent I can leave alone to work through a plan. I also want to be able to look over its shoulder.

If a subagent has spent ten minutes looking for hardcoded colors, I’d like to know whether it’s halfway through the app or reading a vendored copy of Bootstrap. In Cercano I can pop over to that subagent’s tab, see what it’s doing, and go right back to the main conversation.

And if we’re deep enough into a job that the conversation needs compacting, Cercano takes care of that in the background. I can keep working.

## Give it a try

I know, there are a million coding harnesses out there. If you’re a developer, I think you’ll find a few things in this one that surprise and delight you.

Cercano is 100% free and open source. [Install it](https://cercano-ai.github.io/Cercano/#install) or [have a look at the source](https://github.com/cercano-ai/Cercano).

And if you run into a paper cut, please tell me. I’ve got a particular interest in those.
