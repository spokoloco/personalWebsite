/** Titles and descriptions for the pages that are shared and indexed. */
export const pages = {
  home: {
    title: "Brett Brewster · Senior software engineer",
    description:
      "Brett Brewster is a senior software engineer. There are no small parts, and that goes for software, too.",
    card: "Brett Brewster",
  },
  company: {
    title: "The Company · Brett Brewster",
    description:
      "Who Brett Brewster is, and the problems solved along the way: legacy migrations, AI tooling, and financial systems.",
    card: "The Company",
  },
  "stage-door": {
    title: "Stage Door · Brett Brewster",
    description: "Where to find Brett Brewster.",
    card: "Stage Door",
  },
} as const;

export type PageId = keyof typeof pages;
