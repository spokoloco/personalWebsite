---
title: An Empty Report Is Not an All-Clear
description: My morning briefing had nothing to report for 47 days. It should have.
published: 2026-12-28
tags: []
draft: false
---

Every weekday starts with a briefing. A handful of small tools I built for work each get a section in it. One of them reads error emails, attempts a fix for anything new, and leaves the fix on a branch for me to review. Its section is called Auto-fix.

In the summer of 2026, that section didn't appear for 47 days. I took it as good news. No section, no problems.

There were problems. The tool had committed fixes on at least four of those days, and the briefing never mentioned one of them.

## Everything Was Green

No alert told me. I realized errors were flying under the radar, so I went looking by hand.

The tools themselves looked healthy. Every one was running, every file was fresh, and every exit code was 0. What gave it away was comparing the section headings across 37 old briefings. Auto-fix was there on June 18, and then it never came back.

## Who Erased the Fixes?

The fixer ran every hour and saved its results to a file. The briefing read that file once, the next morning.

Each run replaced the results of the one before. If a fix landed at 10:15, it was in the file until 11:00. Then the next run found nothing new and saved an empty list over it. By morning there was nothing left to report.

Neither tool was wrong on its own. The fixer answered "what did I do this hour?" The briefing thought it was asking "what happened since yesterday?" The bug lived in the wings between them.

The briefing even had a health check, and it was no help. It asked whether the file was fresh. The file was very fresh. It had been emptied that same day.

So two different stories looked the same from my seat:

- Nothing happened.
- Something happened, and the record was erased.

Both were a blank space in the briefing, and I assumed the first one.

## What Catches It Now

**Results now outlive the next run.** The fixer keeps a rolling four-day window for the briefing, which is long enough to survive a long weekend.

**A finished run leaves a mark, even with nothing to report.** My weekly bug sweep writes down when it finished and how many problems it found, including zero. "I looked and found nothing" is a different message from silence, so it needs different words.

**A weekly audit watches the watchers.** The briefing only knows about this morning. The audit looks for changes over time:

- Did a section that used to appear stop appearing?
- Did an hourly tool skip hours while the others kept running?
- Was there a weekday when nothing ran at all?

There is no AI in the audit. It is a plain script that reads logs, so it costs nothing to run and gives the same answer every time.

## Then the Watcher Needed Watching

The audit was scheduled for early Monday morning, when my computer was usually not logged on. It missed about half its runs. It now runs later, tries again when I log on, and checks its own schedule along with everything else.

In September I found the opposite problem. The error checker stopped on a Friday, and Monday's briefing said so, correctly, at the top of the page. I didn't read it. Now a separate check runs through the workday and puts the warning on my screen.

A good alarm has two jobs. It has to notice, and it has to be noticed.

## The Test That Would Have Caught It

It isn't enough to check that a fix shows up in the results. It has to still be there after a run with nothing to do. That test has three steps:

1. Run the tool with one problem to fix.
2. Run it again with none.
3. Check that the morning briefing still mentions the fix.

There is a question worth asking of anything that reports to you: if this broke today, what would I see tomorrow? If the answer is "the same thing I see when all is well", it isn't finished.

An empty stage might mean the show is over. It might also mean the cast never arrived. Somebody should check backstage.
