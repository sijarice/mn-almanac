import { describe, expect, it } from 'vitest';
import { addDays, daysBetween, formatLongDate, isValidIsoDate, todayIso } from '../utils/date';

describe('isValidIsoDate', () => {
  it.each(['2024-03-15', '2024-02-29', '1940-01-01'])('accepts %s', (date) => {
    expect(isValidIsoDate(date)).toBe(true);
  });

  it.each([
    ['a non-existent day', '2024-02-30'],
    ['Feb 29 in a non-leap year', '2023-02-29'],
    ['month 13', '2024-13-01'],
    ['a missing leading zero', '2024-3-15'],
    ['text', 'banana'],
    ['an empty string', ''],
  ])('rejects %s', (_reason, date) => {
    expect(isValidIsoDate(date)).toBe(false);
  });
});

describe('addDays', () => {
  it('crosses month, year and leap-day boundaries', () => {
    expect(addDays('2024-03-01', -1)).toBe('2024-02-29');
    expect(addDays('2023-12-31', 1)).toBe('2024-01-01');
    expect(addDays('2024-03-15', 0)).toBe('2024-03-15');
  });

  it('is not affected by daylight saving time changes', () => {
    // Europe switches to summer time on 2026-03-29; a local-time implementation could skip or repeat a day.
    expect(addDays('2026-03-29', 1)).toBe('2026-03-30');
    expect(addDays('2026-10-25', 1)).toBe('2026-10-26');
  });
});

describe('daysBetween', () => {
  it('counts whole days, negative when going back', () => {
    expect(daysBetween('2024-03-15', '2024-03-16')).toBe(1);
    expect(daysBetween('2024-03-16', '2024-03-15')).toBe(-1);
    expect(daysBetween('2024-01-01', '2025-01-01')).toBe(366);
  });
});

describe('todayIso', () => {
  it('formats the local date with zero padding', () => {
    expect(todayIso(new Date(2024, 0, 5, 23, 59))).toBe('2024-01-05');
  });
});

describe('formatLongDate', () => {
  it('formats the date itself, not the previous day in a negative UTC offset', () => {
    expect(formatLongDate('2024-03-15', 'en-US')).toBe('Friday, March 15, 2024');
  });
});
