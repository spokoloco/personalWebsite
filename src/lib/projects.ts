export const statuses = {
  "in-rehearsal": "In Rehearsal",
  "now-playing": "Now Playing",
  closed: "Closed",
} as const;

type Status = keyof typeof statuses;

interface Billable {
  data: { status: Status; started: Date; opened?: Date | undefined };
}

const order = Object.keys({ "now-playing": 0, "in-rehearsal": 0, closed: 0 } satisfies Record<Status, 0>);

/** What is playing comes first, then rehearsals, then closed shows. The newest leads each group. */
export function lineup<T extends Billable>(projects: T[]): T[] {
  const date = ({ data }: T) => (data.opened ?? data.started).getTime();
  return projects.toSorted(
    (a, b) =>
      order.indexOf(a.data.status) - order.indexOf(b.data.status) || date(b) - date(a),
  );
}
