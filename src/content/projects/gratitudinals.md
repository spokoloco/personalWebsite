---
title: Gratitudinals
subject: A gratitude journal for Android
tagline: Write down three good things a day. You can't keep saying coffee.
status: in-rehearsal
stack: [React Native, Expo, TypeScript, SQLite]
started: 2026-12-31
featured: true
builtWith: Claude
shots:
  - src: ../../assets/projects/gratitudinals-today.webp
    alt: The Today page, styled as ruled paper. "The first cup of coffee" is blocked because it was already used on December 19.
  - src: ../../assets/projects/gratitudinals-history.webp
    alt: The History page, with a search box above entries grouped by day.
  - src: ../../assets/projects/gratitudinals-settings.webp
    alt: The Settings page, with six repeat rules from "Never repeat" to "Repeats are fine", and a choice of one to five things per day.
shotsCaption: Dress rehearsal, in a browser. The entries are samples.
---

Most gratitude journals will let you write "my family" every night until the final curtain. This one asks for new material.

## The Premise

Each day has a short page to fill: three things you're grateful for, or anywhere from one to five. If you've used a line too recently, the app says when you wrote it and when you can use it again.

How recently is up to you. Repeats can come back after a week, a month, three months, or a year. They can also be banned outright, or allowed every night of the run.

## Stage Directions

- **A repeat is a repeat.** "My dog!" and "my dog" count as the same line. "My dog Max" is a new one. The rule is simple enough to predict, so the app never has to guess what you meant.
- **One missed performance is forgiven.** A streak survives one missed day a week. Two in a row end it.
- **The past stays put.** Each day remembers its own goal, so asking for five things tomorrow doesn't undo a day that only needed three.
- **What you write stays yours.** Entries live on the phone, with no account and no server. The share card shows your count and your streak, never your words.

## Behind the Scenery

The repeat and streak rules are plain functions, kept apart from the screens, so tests can check the awkward dates. One month after January 31 is February 28, and the app agrees.

Brett directs and Claude writes the code, the same arrangement as this website.

## Before Opening Night

It now runs on a real Android phone, and the first rehearsal there earned its keep. Restoring a backup and turning on the daily reminder both failed in ways the browser never showed. Both are fixed. Next comes a run of daily use, then the Play Store.
