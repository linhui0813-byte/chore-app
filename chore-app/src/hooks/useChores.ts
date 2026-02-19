import { useState, useCallback } from 'react';
import type { Chore } from '@/types';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '@/utils/storage';
import { useWebSocket, sendSyncMessage } from '@/hooks/useWebSocket';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// Returns the date string for the day before a given 'YYYY-MM-DD' string.
function dayBefore(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

function isValidChoreArray(data: unknown): data is Chore[] {
  if (!Array.isArray(data)) return false;
  return data.every(
    (item) =>
      typeof item === 'object' &&
      item !== null &&
      typeof item.id === 'string' &&
      typeof item.name === 'string' &&
      typeof item.recurrence === 'object',
  );
}

export function useChores() {
  const [chores, setChores] = useState<Chore[]>(() =>
    loadFromStorage<Chore[]>(STORAGE_KEYS.CHORES, [])
  );

  // Listen for chore updates from other clients.
  useWebSocket('chores', (payload) => {
    if (!isValidChoreArray(payload)) return;
    setChores(payload);
    saveToStorage(STORAGE_KEYS.CHORES, payload);
  });

  const persist = useCallback((updater: (prev: Chore[]) => Chore[]) => {
    setChores((prev) => {
      const updated = updater(prev);
      saveToStorage(STORAGE_KEYS.CHORES, updated);
      sendSyncMessage('chores', updated);
      return updated;
    });
  }, []);

  const addChore = useCallback((data: Omit<Chore, 'id'>) => {
    const newChore: Chore = { ...data, id: generateId() };
    persist((prev) => [...prev, newChore]);
    return newChore;
  }, [persist]);

  const updateChore = useCallback((id: string, data: Partial<Omit<Chore, 'id'>>) => {
    persist((prev) => prev.map(c => c.id === id ? { ...c, ...data } : c));
  }, [persist]);

  const deleteChore = useCallback((
    id: string,
    mode: 'all' | 'this' | 'future' = 'all',
    occurrenceDate?: string,
  ) => {
    if (mode === 'all' || !occurrenceDate) {
      persist((prev) => prev.filter(c => c.id !== id));
      return;
    }
    if (mode === 'this') {
      persist((prev) => prev.map(c => {
        if (c.id !== id) return c;
        return { ...c, exceptions: [...(c.exceptions ?? []), occurrenceDate] };
      }));
      return;
    }
    // mode === 'future': cut off the series before this occurrence
    persist((prev) => prev.flatMap(c => {
      if (c.id !== id) return [c];
      // If this occurrence is the very start, remove the chore entirely
      if (occurrenceDate <= c.recurrence.startDate) return [];
      // Otherwise truncate: end date = day before this occurrence
      return [{ ...c, recurrence: { ...c.recurrence, endDate: dayBefore(occurrenceDate) } }];
    }));
  }, [persist]);

  return { chores, addChore, updateChore, deleteChore };
}
