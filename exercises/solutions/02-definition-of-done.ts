import type { Item, Verdict } from "../02-definition-of-done/start";

export type { Item };

export function decide(items: Item[], today: string): Verdict {
  const open = items.filter((item) => item.result !== "pass");
  const excused = open.filter((item) => hasValidException(item, today)).map((item) => item.id);
  const blocking = open.map((item) => item.id).filter((id) => !excused.includes(id));

  return { isDone: items.length > 0 && blocking.length === 0, blocking, excused };
}

function hasValidException({ exception }: Item, today: string): boolean {
  if (!exception) return false;
  const { owner, reason, expires } = exception;
  // Dates written as year-month-day sort correctly as text.
  return owner.trim() !== "" && reason.trim() !== "" && expires >= today;
}
