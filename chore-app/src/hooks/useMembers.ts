import { useState, useCallback } from 'react';
import type { TeamMember } from '@/types';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '@/utils/storage';
import { pickNextColor } from '@/utils/colors';
import { useWebSocket, sendSyncMessage } from '@/hooks/useWebSocket';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function isValidMemberArray(data: unknown): data is TeamMember[] {
  if (!Array.isArray(data)) return false;
  return data.every(
    (item) =>
      typeof item === 'object' &&
      item !== null &&
      typeof item.id === 'string' &&
      typeof item.name === 'string' &&
      typeof item.color === 'string',
  );
}

export function useMembers() {
  const [members, setMembers] = useState<TeamMember[]>(() =>
    loadFromStorage<TeamMember[]>(STORAGE_KEYS.MEMBERS, [])
  );

  // Listen for member updates from other clients.
  useWebSocket('members', (payload) => {
    if (!isValidMemberArray(payload)) return;
    setMembers(payload);
    saveToStorage(STORAGE_KEYS.MEMBERS, payload);
  });

  const persist = useCallback((updater: (prev: TeamMember[]) => TeamMember[]) => {
    setMembers((prev) => {
      const updated = updater(prev);
      saveToStorage(STORAGE_KEYS.MEMBERS, updated);
      sendSyncMessage('members', updated);
      return updated;
    });
  }, []);

  const addMember = useCallback((name: string) => {
    persist((prev) => {
      const color = pickNextColor(prev.map(m => m.color));
      const newMember: TeamMember = { id: generateId(), name: name.trim(), color };
      return [...prev, newMember];
    });
  }, [persist]);

  const removeMember = useCallback((id: string) => {
    persist((prev) => prev.filter(m => m.id !== id));
  }, [persist]);

  return { members, addMember, removeMember };
}
