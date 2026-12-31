import { parseLocalDate, toLocalDateString } from '~/lib/date';

export const REPEAT_FREQUENCIES = ['daily', 'weekdays', 'weekly', 'monthly', 'yearly'] as const;

export type RepeatFrequency = (typeof REPEAT_FREQUENCIES)[number];

export const REPEAT_LABELS: Record<RepeatFrequency, string> = {
  daily: '毎日',
  weekdays: '平日',
  weekly: '毎週',
  monthly: '毎月',
  yearly: '毎年',
};

export interface Repeat {
  frequency: RepeatFrequency;
  /**
   * The day of the due date (1–31). Remembered so that, after monthly or yearly repeats clamp the 31st to the 30th or 2/28,
   * the next month can return to the original day
   */
  anchorDay: number;
}

export function isRepeatFrequency(value: unknown): value is RepeatFrequency {
  return typeof value === 'string' && (REPEAT_FREQUENCIES as readonly string[]).includes(value);
}

/** A repeat counted from the due date ('YYYY-MM-DD'), whose day becomes anchorDay. */
export function createRepeat(frequency: RepeatFrequency, dueDate: string): Repeat {
  return { frequency, anchorDay: Number(dueDate.slice(8, 10)) };
}

/** Validate the repeat. Without a due date the next occurrence cannot be counted, so it does not repeat. */
export function toRepeat(value: unknown, dueDate: string | null): Repeat | null {
  if (typeof value !== 'object' || value === null || dueDate === null) return null;
  const { frequency, anchorDay } = value as Record<string, unknown>;
  if (!isRepeatFrequency(frequency)) return null;
  const repeat = createRepeat(frequency, dueDate);
  return typeof anchorDay === 'number' &&
    Number.isInteger(anchorDay) &&
    anchorDay >= 1 &&
    anchorDay <= 31
    ? { ...repeat, anchorDay }
    : repeat;
}

function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

/** Day anchorDay of the given year and month (0-based; 12 or more rolls into the next year). Days missing from that month become its last day. */
function dayInMonth(year: number, monthIndex: number, anchorDay: number): Date {
  const first = new Date(year, monthIndex, 1);
  const last = daysInMonth(first.getFullYear(), first.getMonth());
  return new Date(first.getFullYear(), first.getMonth(), Math.min(anchorDay, last));
}

function step(date: Date, repeat: Repeat): Date {
  const y = date.getFullYear();
  const m = date.getMonth();
  const d = date.getDate();
  switch (repeat.frequency) {
    case 'daily':
      return new Date(y, m, d + 1);
    case 'weekdays': {
      const next = new Date(y, m, d + 1);
      // Move Saturday forward to Monday, and Sunday forward to Monday
      while (next.getDay() === 0 || next.getDay() === 6) next.setDate(next.getDate() + 1);
      return next;
    }
    case 'weekly':
      return new Date(y, m, d + 7);
    case 'monthly':
      return dayInMonth(y, m + 1, repeat.anchorDay);
    case 'yearly':
      return dayInMonth(y + 1, m, repeat.anchorDay);
  }
}

/**
 * The next occurrence's due date. Counted from the original due date, then advanced until it is today or later
 * (so completing an overdue task does not create an occurrence that is overdue from the start).
 */
export function nextDueDate(dueDate: string, repeat: Repeat, today: string): string {
  let next = toLocalDateString(step(parseLocalDate(dueDate), repeat));
  while (next < today) next = toLocalDateString(step(parseLocalDate(next), repeat));
  return next;
}
