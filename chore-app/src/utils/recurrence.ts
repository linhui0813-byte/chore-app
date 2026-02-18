import type { Chore } from '@/types';
import {
  parseISO,
  eachDayOfInterval,
  getDay,
  format,
  isAfter,
  isBefore,
  isEqual,
} from 'date-fns';

function onOrAfter(a: Date, b: Date): boolean {
  return isEqual(a, b) || isAfter(a, b);
}

function onOrBefore(a: Date, b: Date): boolean {
  return isEqual(a, b) || isBefore(a, b);
}

/**
 * Returns a Map from 'YYYY-MM-DD' to the chores that occur on that date,
 * for all dates within [rangeStart, rangeEnd] inclusive.
 *
 * Pure function — no side effects.
 */
export function getChoreOccurrencesForRange(
  chores: Chore[],
  rangeStart: Date,
  rangeEnd: Date
): Map<string, Chore[]> {
  const result = new Map<string, Chore[]>();
  const daysInRange = eachDayOfInterval({ start: rangeStart, end: rangeEnd });

  for (const chore of chores) {
    const { recurrence } = chore;
    const choreStart = parseISO(recurrence.startDate);
    const choreEnd = recurrence.endDate ? parseISO(recurrence.endDate) : null;
    const exceptions = new Set(chore.exceptions ?? []);

    if (recurrence.type === 'once') {
      if (onOrAfter(choreStart, rangeStart) && onOrBefore(choreStart, rangeEnd)) {
        const key = recurrence.startDate;
        if (!exceptions.has(key)) {
          if (!result.has(key)) result.set(key, []);
          result.get(key)!.push(chore);
        }
      }
    } else if (recurrence.type === 'daily') {
      for (const day of daysInRange) {
        if (
          onOrAfter(day, choreStart) &&
          (choreEnd === null || onOrBefore(day, choreEnd))
        ) {
          const key = format(day, 'yyyy-MM-dd');
          if (!exceptions.has(key)) {
            if (!result.has(key)) result.set(key, []);
            result.get(key)!.push(chore);
          }
        }
      }
    } else if (recurrence.type === 'weekly') {
      const allowedDays = new Set(recurrence.daysOfWeek ?? []);
      for (const day of daysInRange) {
        if (
          allowedDays.has(getDay(day)) &&
          onOrAfter(day, choreStart) &&
          (choreEnd === null || onOrBefore(day, choreEnd))
        ) {
          const key = format(day, 'yyyy-MM-dd');
          if (!exceptions.has(key)) {
            if (!result.has(key)) result.set(key, []);
            result.get(key)!.push(chore);
          }
        }
      }
    }
  }

  return result;
}

/**
 * Convenience: get chores that occur on a single date.
 */
export function getChoresForDate(chores: Chore[], date: Date): Chore[] {
  const map = getChoreOccurrencesForRange(chores, date, date);
  return map.get(format(date, 'yyyy-MM-dd')) ?? [];
}
