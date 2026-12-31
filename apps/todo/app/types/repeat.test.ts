import { describe, expect, it } from 'vitest';
import { createRepeat, toRepeat } from '~/types/repeat';

describe('createRepeat', () => {
  it('remembers the day of the due date', () => {
    expect(createRepeat('monthly', '2026-01-31')).toEqual({ frequency: 'monthly', anchorDay: 31 });
    expect(createRepeat('weekly', '2026-10-05')).toEqual({ frequency: 'weekly', anchorDay: 5 });
  });
});

describe('toRepeat', () => {
  it('keeps a valid anchor day and replaces an invalid one with the day of the due date', () => {
    const toMonthly = (anchorDay: unknown) =>
      toRepeat({ frequency: 'monthly', anchorDay }, '2026-02-28')?.anchorDay;
    expect(toMonthly(31)).toBe(31);
    for (const invalid of [0, 32, 1.5, '31', undefined]) expect(toMonthly(invalid)).toBe(28);
  });

  it('returns null without a due date or a known frequency', () => {
    expect(toRepeat({ frequency: 'monthly', anchorDay: 1 }, null)).toBeNull();
    expect(toRepeat({ frequency: 'hourly', anchorDay: 1 }, '2026-02-28')).toBeNull();
    expect(toRepeat(null, '2026-02-28')).toBeNull();
  });
});
