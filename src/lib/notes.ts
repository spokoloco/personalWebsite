interface Datable {
  data: { published: Date; draft: boolean };
}

/** The notes to show, newest first. Drafts are left out unless asked for. */
export function billing<T extends Datable>(notes: T[], { drafts }: { drafts: boolean }): T[] {
  return notes
    .filter(({ data }) => drafts || !data.draft)
    .sort((a, b) => b.data.published.getTime() - a.data.published.getTime());
}

/** Dates in front matter have no time, so they are read and shown in UTC. */
export const longDate = (date: Date) =>
  date.toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });
