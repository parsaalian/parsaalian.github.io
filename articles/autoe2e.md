---
layout: article
title: Feature-Driven End-to-End Test Generation
deck: How AutoE2E works out what a web app can do, and writes one test for each thing it finds.
paper: autoe2e
permalink: /papers/autoe2e/
---

An end-to-end test uses a web app the way a person would. It opens a page, clicks and types, and checks what the app shows back. Teams write these tests by hand, one user flow at a time, which is slow, so tools that generate them have been around for years. The tests they produce tend to look like the first one below.

{% include article/autoe2e/two-tests.html %}

Both tests visit real pages, and both pass. The first came from a crawler: it searches for a smartwatch, opens the login page, goes back home, and opens the cart. Each step is valid on its own. Together they check nothing a user would set out to do. The second test searches for a lamp, opens it, and adds it to the cart. If that test fails, the shop is broken.

What the second test has and the first one lacks is a feature. AutoE2E generates tests of the second kind: it finds the features of an app, then writes one test for each.

## What counts as a feature

To measure anything, we needed a definition. A feature is a short chain of steps that ends in something the user can see. Adding a product to the cart takes three steps: find products, open one, and add it. The result is a cart badge that now says 1.

Two rules keep the definition tight. Every step has to be necessary: without opening the product, there is nothing to add. And the feature doesn't depend on the values used along the way. Searching for shoes or for a lamp, it is the same feature.

{% include article/autoe2e/feature.html %}

## Reading a page like a person

When you open an app you haven't used before, you learn what it does from what you can do on each page. A search bar means you can search. A product page with an Add to cart button means you can buy. You rarely need to read the product description to know this.

AutoE2E reads pages the same way. It explores the app page by page, and for each action it finds, such as a link, a button, or a form, it asks a language model which features that action could belong to. Along with the action, the model gets a screenshot of the page and the step that led to it, because many buttons mean nothing on their own.

{% include article/autoe2e/context.html %}

## Every action votes

One answer from a model isn't worth much. Asked about an Add to cart button, it might list three features in order: adding a product to the cart, viewing the cart, and checking out. AutoE2E treats the list as a vote. The first feature gets the most weight, and each place down the list counts half as much as the one above it.

AutoE2E asks about each action together with the step that came before it, and compares the answer with what that previous step suggested on its own. The vote counts by how much the action changed the answer. If the previous step already pointed to a feature, the next one adds little to it. If the action makes a feature more likely than it was a step earlier, the feature gains. In the paper this comes out of rewriting the probability of a feature given every action in the app. The short version: when an action suggests a feature, the step after it should agree.

{% include article/autoe2e/votes.html %}

Votes for one feature arrive in different words. One page yields "Add a product to the cart", another "Adding to the cart". AutoE2E keeps a list of the features found so far, looks up the entries closest in meaning to each new guess, and asks the model whether any of them is the same feature. "Remove an item from the cart" is close in wording and is a different feature, so it gets its own entry.

{% include article/autoe2e/merge.html %}

When exploration ends, AutoE2E sorts the features by score and keeps those above a cutoff. For each one, the chain of actions that voted for it becomes a test.

## Try it

The playground below runs the same scoring on a small shop with three pages. The first page is where the app opens. Each later page is reached through something on the page before it, which the arrow names. Things to try:

- Put **Add to cart** on the third page, and watch "Add a product to the cart" climb and its test grow a step.
- Add a **star rating** and a **comment box** to the second page.
- Put **Continue** on the third page by itself. Then add a **card form** next to it.
- Take the **search bar** off the first page.

{% include article/autoe2e/playground.html %}

The model's answers in the playground are written by hand, so it runs without calling a model. AutoE2E gets the same kind of ranked answers from an LLM, for every action on every page it visits.

## Grading a test

To show that tests of the second kind are better, we needed a number. Code coverage doesn't fit: a test can run a lot of code without checking anything a user cares about. We used feature coverage instead, the share of an app's features that at least one test exercises.

Defining it was easier than measuring it. One feature can be reached in many ways: you can find a product through search, a category page, or a link on the home page. We built a benchmark, E2EBench, from eight open-source apps, from a pet clinic to a translation manager. We instrumented each app's components so that every interaction writes a log line, then wrote each feature down as a grammar over those lines. A test covers a feature when its log matches the grammar.

{% include article/autoe2e/grammar.html %}

## What it found, and what it missed

Across the eight apps, AutoE2E's tests covered 79% of the features on average. The crawler we compared against covered 12%. LLM agents covered less than 10%. They are built to carry out a task someone describes to them, and finding the tasks is the part they were missing. AutoE2E's tests were also longer, at 3.8 actions per feature on average, close to the 3.4 that the real features need.

{% include article/autoe2e/results.html %}

The scores carry information too: the higher a feature was ranked, the more likely it was to be real. The weak spot is precision. About 55% of the features AutoE2E inferred were real, so nearly half of its tests target something the app doesn't do. The approach also writes one test per feature, while real test suites usually check a feature several ways.

Better guesses need a better picture of the page than a screenshot and an action can give. That is where our next paper, [VISCA](/#visca), starts: it describes each page as a set of named components, so the model knows what a button belongs to before it guesses what the button does.
