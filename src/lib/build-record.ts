export interface ProjectRecord {
  /** Merged pull requests, apart from the ones that only update this record. */
  prsMerged: number;
  /** Merged pull requests with a `cast:<role>` label. */
  agentAuthored: number;
  /** Agent pull requests that needed a human commit before they merged. */
  humanReworked: number;
}

export interface BuildRecord {
  generatedAt: string;
  projects: Record<string, ProjectRecord>;
}

/** The parts of GitHub's REST responses that the count uses. */
export interface PullRequest {
  number: number;
  merged_at: string | null;
  head: { ref: string };
  labels: { name: string }[];
}
export interface Commit {
  parents: unknown[];
  commit: { message: string; author: { name: string; email: string } | null };
}

/** The nightly workflow's branch. Counting its pull requests would change the count every night. */
export const RECORD_BRANCH = "build-record";

export const isCounted = (pr: PullRequest) => pr.merged_at !== null && pr.head.ref !== RECORD_BRANCH;

export const isAgentAuthored = (pr: PullRequest) =>
  pr.labels.some(({ name }) => name.startsWith("cast:"));

/** A commit no agent wrote or co-wrote. Merge commits do not count as work on the change. */
export const isHumanCommit = ({ parents, commit }: Commit) =>
  parents.length < 2 &&
  commit.author?.email !== "noreply@anthropic.com" &&
  !commit.author?.name.endsWith("[bot]") &&
  !/^co-authored-by:.*<noreply@anthropic\.com>/im.test(commit.message);

export async function countPullRequests(
  prs: PullRequest[],
  commitsOf: (pr: PullRequest) => Promise<Commit[]>,
): Promise<ProjectRecord> {
  const merged = prs.filter(isCounted);
  const agent = merged.filter(isAgentAuthored);
  const commits = await Promise.all(agent.map(commitsOf));
  return {
    prsMerged: merged.length,
    agentAuthored: agent.length,
    humanReworked: commits.filter((list) => list.some(isHumanCommit)).length,
  };
}

/** The playbill credit, in parts, or nothing when no agent worked on the project. */
export function credits(record: ProjectRecord | undefined, builtWith = "agents"): string[] {
  if (!record?.agentAuthored) return [];
  const { prsMerged, agentAuthored, humanReworked } = record;
  return [
    `Built with ${builtWith}`,
    `${prsMerged} pull ${prsMerged === 1 ? "request" : "requests"} merged`,
    `${agentAuthored} written by ${builtWith}`,
    ...(humanReworked ? [`${humanReworked} reworked by hand`] : []),
  ];
}
