import { useState, useCallback } from 'react';
import type { Chore } from '@/types';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '@/utils/storage';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// Returns the date string for the day before a given 'YYYY-MM-DD' string.
function dayBefore(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function useChores() {
  const [chores, setChores] = useState<Chore[]>(() =>
    loadFromStorage<Chore[]>(STORAGE_KEYS.CHORES, [])
  );

  const persist = useCallback((updated: Chore[]) => {
    setChores(updated);
    saveToStorage(STORAGE_KEYS.CHORES, updated);
  }, []);

  const addChore = useCallback((data: Omit<Chore, 'id'>) => {
    const newChore: Chore = { ...data, id: generateId() };
    persist([...chores, newChore]);
    return newChore;
  }, [chores, persist]);

  const updateChore = useCallback((id: string, data: Partial<Omit<Chore, 'id'>>) => {
    persist(chores.map(c => c.id === id ? { ...c, ...data } : c));
  }, [chores, persist]);

  const deleteChore = useCallback((
    id: string,
    mode: 'all' | 'this' | 'future' = 'all',
    occurrenceDate?: string,
  ) => {
    if (mode === 'all' || !occurrenceDate) {
      persist(chores.filter(c => c.id !== id));
      return;
    }
    if (mode === 'this') {
      persist(chores.map(c => {
        if (c.id !== id) return c;
        return { ...c, exceptions: [...(c.exceptions ?? []), occurrenceDate] };
      }));
      return;
    }
    // mode === 'future': cut off the series before this occurrence
    persist(chores.flatMap(c => {
      if (c.id !== id) return [c];
      // If this occurrence is the very start, remove the chore entirely
      if (occurrenceDate <= c.recurrence.startDate) return [];
      // Otherwise truncate: end date = day before this occurrence
      return [{ ...c, recurrence: { ...c.recurrence, endDate: dayBefore(occurrenceDate) } }];
    }));
  }, [chores, persist]);

  return { chores, addChore, updateChore, deleteChore };
}
