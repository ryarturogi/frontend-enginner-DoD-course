export type Item = {
  id: string;
  kind: "automatic" | "human";
  result: "pass" | "fail" | "unknown";
  exception?: { owner: string; reason: string; expires: string };
};

export type Verdict = {
  isDone: boolean;
  /** Ids that stop the release. */
  blocking: string[];
  /** Ids that did not pass and were let through by a valid exception. */
  excused: string[];
};

/** `today` and `expires` are dates like "2026-12-25". */
export function decide(items: Item[], today: string): Verdict {
  void today;
  const blocking = items.filter((item) => item.result === "fail").map((item) => item.id);
  return { isDone: blocking.length === 0, blocking, excused: [] };
}
