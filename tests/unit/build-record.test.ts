import { expect, test } from "vitest";
import {
  countPullRequests,
  credits,
  isHumanCommit,
  type Commit,
  type PullRequest,
} from "../../src/lib/build-record";

const pr = (number: number, labels: string[] = [], over: Partial<PullRequest> = {}) => ({
  number,
  merged_at: "2001-01-01T00:00:00Z",
  head: { ref: "some-branch" },
  labels: labels.map((name) => ({ name })),
  ...over,
});
const commit = (email: string, message = "Change something", parents = 1): Commit => ({
  parents: Array(parents).fill({}),
  commit: { message, author: { name: "Someone", email } },
});
const byAgent = commit("noreply@anthropic.com");
const byHuman = commit("person@example.com");

test("counts merged pull requests, the agents' share, and the ones a human had to fix", async () => {
  const prs = [
    pr(1),
    pr(2, ["cast:the-players"]),
    pr(3, ["bug", "cast:the-players"]),
    pr(4, ["cast:the-players"], { merged_at: null }),
    pr(5, [], { head: { ref: "build-record" } }),
  ];
  const commits: Record<number, Commit[]> = { 2: [byAgent], 3: [byAgent, byHuman] };
  expect(await countPullRequests(prs, async ({ number }) => commits[number]!)).toEqual({
    prsMerged: 3,
    agentAuthored: 2,
    humanReworked: 1,
  });
});

test("a co-written commit or a merge commit is not a human fix", () => {
  expect(isHumanCommit(byHuman)).toBe(true);
  expect(isHumanCommit(byAgent)).toBe(false);
  expect(
    isHumanCommit(
      commit("person@example.com", "Fix\n\nCo-Authored-By: Claude <noreply@anthropic.com>"),
    ),
  ).toBe(false);
  expect(isHumanCommit(commit("person@example.com", "Merge branch 'main'", 2))).toBe(false);
});

test("the credit line reads naturally at one, and leaves out rework when there was none", () => {
  expect(credits({ prsMerged: 1, agentAuthored: 1, humanReworked: 0 }, "Claude")).toEqual([
    "Built with Claude",
    "1 pull request merged",
    "1 written by Claude",
  ]);
});

test("there is no credit line without agent pull requests, or without a record", () => {
  expect(credits({ prsMerged: 12, agentAuthored: 0, humanReworked: 0 })).toEqual([]);
  expect(credits(undefined)).toEqual([]);
});
