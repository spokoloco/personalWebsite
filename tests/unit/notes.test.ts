import { expect, test } from "vitest";
import { billing, longDate } from "../../src/lib/notes";

const note = (id: string, published: string, draft = false) => ({
  id,
  data: { published: new Date(published), draft },
});
const notes = [
  note("old", "2001-01-01"),
  note("draft", "2001-03-01", true),
  note("new", "2001-02-01"),
];
const ids = (drafts: boolean) => billing(notes, { drafts }).map(({ id }) => id);

test("drafts are left out, and the newest note comes first", () => {
  expect(ids(false)).toEqual(["new", "old"]);
});

test("drafts can be shown while writing", () => {
  expect(ids(true)).toEqual(["draft", "new", "old"]);
});

test("a date reads the same in every time zone", () => {
  expect(longDate(new Date("2001-02-03"))).toBe("February 3, 2001");
});
