// Small date helpers for dim_date. All dates are UTC calendar days written YYYY-MM-DD.

/** "2026-12-04" -> 20261204 */
export function dateKey(date: string): number {
  // Hint: remove the dashes and turn it into a number.
  throw new Error("dateKey isn't built yet");
}

/** Every day from `first` to `last`, both included, as YYYY-MM-DD. [] when last is before first. */
export function daysBetween(first: string, last: string): string[] {
  // Hint: new Date(`${first}T00:00:00Z`), then add 86_400_000 ms at a time; UTC has no
  // daylight-saving jumps. toISOString().slice(0, 10) gives YYYY-MM-DD back.
  throw new Error("daysBetween isn't built yet");
}

/** ISO weekday: Monday is 1 and Sunday is 7. */
export function isoWeekday(date: string): number {
  // Hint: getUTCDay() gives Sunday as 0.
  throw new Error("isoWeekday isn't built yet");
}
