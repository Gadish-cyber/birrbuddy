/** Suggested daily and weekly amounts to reach a goal by its deadline. */
export function savingsPlan(target: number, saved: number, deadline: string | undefined, today: Date = new Date()) {
  const remaining = Math.max(0, target - saved);
  if (!deadline) return { remaining, daysLeft: null as number | null, perDay: null as number | null, perWeek: null as number | null };
  const end = new Date(deadline + "T23:59:59");
  const ms = end.getTime() - today.getTime();
  const daysLeft = Math.max(1, Math.ceil(ms / 86_400_000));
  const perDay = Math.ceil((remaining / daysLeft) * 100) / 100;
  const perWeek = Math.ceil(perDay * 7 * 100) / 100;
  return { remaining, daysLeft, perDay, perWeek };
}
