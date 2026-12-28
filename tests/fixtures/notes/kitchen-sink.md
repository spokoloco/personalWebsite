---
title: Every element a note can use, in one long title
description: A note that only the tests see.
published: 2001-02-03
updated: 2001-02-04
tags: [testing, markdown]
draft: false
---

A paragraph with a [link](/notes), some `inline code that is long enough to wrap on a phone`, and **bold** text.

## A section

> A quotation.

1. One
2. Two

- A bullet
- Another

### A smaller heading

```ts
// A comment, a string, a number, and a line too long to fit on a narrow phone.
export const check = (rows: string[]): string => (rows.length > 0 ? "found some" : `only ${rows.length}`);
```

```sh
# Another comment
npm test -- --trace off | grep "passed"
```
