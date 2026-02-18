import { useState, useCallback } from 'react';
import type { TeamMember } from '@/types';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '@/utils/storage';
import { pickNextColor } from '@/utils/colors';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useMembers() {
  const [members, setMembers] = useState<TeamMember[]>(() =>
    loadFromStorage<TeamMember[]>(STORAGE_KEYS.MEMBERS, [])
  );

  const persist = useCallback((updated: TeamMember[]) => {
    setMembers(updated);
    saveToStorage(STORAGE_KEYS.MEMBERS, updated);
  }, []);

  const addMember = useCallback((name: string) => {
    const color = pickNextColor(members.map(m => m.color));
    const newMember: TeamMember = { id: generateId(), name: name.trim(), color };
    persist([...members, newMember]);
    return newMember;
  }, [members, persist]);

  const removeMember = useCallback((id: string) => {
    persist(members.filter(m => m.id !== id));
  }, [members, persist]);

  return { members, addMember, removeMember };
}
