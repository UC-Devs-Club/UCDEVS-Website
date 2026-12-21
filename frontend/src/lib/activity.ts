/**
 * Date maths for the contribution-style grids (club events on About, commits on project pages).
 * Dates are plain YYYY-MM-DD strings, treated as UTC days so time zones can't shift them.
 */

const DAY = 86_400_000;
const toDays = (date: string) => Math.floor(Date.parse(`${date}T00:00:00Z`) / DAY);
const toDate = (days: number) => new Date(days * DAY).toISOString().slice(0, 10);

export type GridCell = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 } | null;
export type Grid = {
  /** Week columns, Sunday first; null cells fall outside the year. */
  weeks: GridCell[][];
  /** Month labels: the column where each month's first day falls. */
  months: { col: number; label: string }[];
  /** Sum of counts inside the year. */
  total: number;
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The year ending `asOf` (365 days), as weeks of days, each with a 0–4 shade relative to the busiest day. */
export function buildGrid(counts: Record<string, number>, asOf: string): Grid {
  const end = toDays(asOf);
  const first = end - 364;
  const start = first - new Date(first * DAY).getUTCDay(); // back to that week's Sunday
  const max = Math.max(1, ...Object.values(counts));

  const weeks: GridCell[][] = [];
  const months: Grid['months'] = [];
  let total = 0;
  for (let w = 0; start + w * 7 <= end; w++) {
    const week: GridCell[] = [];
    for (let d = 0; d < 7; d++) {
      const day = start + w * 7 + d;
      if (day < first || day > end) {
        week.push(null);
        continue;
      }
      const date = toDate(day);
      const count = counts[date] ?? 0;
      total += count;
      week.push({ date, count, level: count ? (Math.ceil((count / max) * 4) as 1 | 2 | 3 | 4) : 0 });
      if (date.endsWith('-01')) months.push({ col: w, label: MONTHS[Number(date.slice(5, 7)) - 1] });
    }
    weeks.push(week);
  }
  return { weeks, months, total };
}

/** Longest run of consecutive numbers in a list (order and duplicates don't matter). */
function longestRun(nums: number[]): number {
  const set = [...new Set(nums)].sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  set.forEach((n, i) => {
    run = i > 0 && n === set[i - 1] + 1 ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}

/** Longest run of consecutive days that have at least one count. */
export const bestDayStreak = (counts: Record<string, number>) =>
  longestRun(Object.keys(counts).filter((d) => counts[d] > 0).map(toDays));

/** Longest run of consecutive Monday-to-Sunday weeks that have at least one count. */
export const bestWeekStreak = (counts: Record<string, number>) =>
  // 1 Jan 1970 was a Thursday, so +3 makes weeks start on Monday.
  longestRun(Object.keys(counts).filter((d) => counts[d] > 0).map((d) => Math.floor((toDays(d) + 3) / 7)));

/** The busiest day, if any. */
export function busiestDay(counts: Record<string, number>): { date: string; count: number } | null {
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  return top ? { date: top[0], count: top[1] } : null;
}

/** "3 Dec 2026" for a YYYY-MM-DD date. */
export const shortDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
