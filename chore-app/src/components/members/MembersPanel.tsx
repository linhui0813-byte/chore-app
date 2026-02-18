import { useState } from 'react';
import { UserPlus, Trash2 } from 'lucide-react';
import type { TeamMember } from '@/types';

interface Props {
  members: TeamMember[];
  onAddMember: (name: string) => void;
  onRemoveMember: (id: string) => void;
}

export function MembersPanel({ members, onAddMember, onRemoveMember }: Props) {
  const [newName, setNewName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  function handleAdd() {
    const trimmed = newName.trim();
    if (!trimmed) return;
    onAddMember(trimmed);
    setNewName('');
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') handleAdd();
  }

  return (
    <div className="max-w-lg mx-auto p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-1">Team Members</h2>
      <p className="text-sm text-gray-500 mb-6">
        Add or remove team members to assign them to chores.
      </p>

      {/* Add member */}
      <div className="flex gap-2 mb-6">
        <input
          type="text"
          value={newName}
          onChange={e => setNewName(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter member name..."
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <button
          onClick={handleAdd}
          disabled={!newName.trim()}
          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed font-medium"
        >
          <UserPlus size={16} />
          Add
        </button>
      </div>

      {/* Member list */}
      {members.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <div className="text-4xl mb-3">👥</div>
          <p className="text-base font-medium">No team members yet</p>
          <p className="text-sm mt-1">Add a name above to get started</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {members.map(member => (
            <li
              key={member.id}
              className="flex items-center justify-between bg-white border border-gray-200 rounded-xl px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full ${member.color} flex items-center justify-center text-white font-bold text-sm`}
                >
                  {member.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium text-gray-800">{member.name}</span>
              </div>

              {confirmDeleteId === member.id ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-red-600">Remove?</span>
                  <button
                    onClick={() => {
                      onRemoveMember(member.id);
                      setConfirmDeleteId(null);
                    }}
                    className="px-2.5 py-1 bg-red-600 text-white text-xs rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Yes
                  </button>
                  <button
                    onClick={() => setConfirmDeleteId(null)}
                    className="px-2.5 py-1 border border-gray-300 text-xs rounded-lg hover:bg-gray-50 transition-colors text-gray-600"
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmDeleteId(member.id)}
                  className="text-gray-300 hover:text-red-500 transition-colors p-1 rounded"
                  title={`Remove ${member.name}`}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
