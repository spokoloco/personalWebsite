import { expect, test } from "vitest";
import { lineup } from "../../src/lib/projects";

const show = (
  id: string,
  status: "in-rehearsal" | "now-playing" | "closed",
  started: string,
  opened?: string,
) => ({
  id,
  data: { status, started: new Date(started), opened: opened ? new Date(opened) : undefined },
});

test("playing shows come first, then rehearsals, then closed, newest first in each", () => {
  const shows = [
    show("closed", "closed", "2001-01-01", "2001-09-01"),
    show("rehearsing", "in-rehearsal", "2001-08-01"),
    show("opened early", "now-playing", "2001-03-01", "2001-04-01"),
    show("opened late", "now-playing", "2001-01-01", "2001-05-01"),
  ];
  expect(lineup(shows).map(({ id }) => id)).toEqual([
    "opened late",
    "opened early",
    "rehearsing",
    "closed",
  ]);
});
