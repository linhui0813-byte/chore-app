import { useState, useCallback } from 'react';
import type { Chore } from '@/types';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '@/utils/storage';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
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

  const deleteChore = useCallback((id: string) => {
    persist(chores.filter(c => c.id !== id));
  }, [chores, persist]);

  return { chores, addChore, updateChore, deleteChore };
}
