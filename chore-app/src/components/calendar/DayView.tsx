import { Clock } from 'lucide-react';
import { format } from 'date-fns';
import type { Chore, TeamMember } from '@/types';
import { getChoresForDate } from '@/utils/recurrence';
import { PRIORITY_STYLES } from '@/utils/colors';

const PRIORITY_ORDER: Record<string, number> = { high: 0, medium: 1, low: 2 };

interface Props {
  date: Date;
  chores: Chore[];
  members: TeamMember[];
  onBack: () => void;
  onAddChore: () => void;
  onChoreClick: (chore: Chore) => void;
}

export function DayView({ date, chores, members, onBack, onAddChore, onChoreClick }: Props) {
  const dayChores = getChoresForDate(chores, date).sort(
    (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
  );

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-sm text-gray-500 mb-1">
            {format(date, 'EEEE')}
          </p>
          <h2 className="text-2xl font-bold text-gray-800">
            {format(date, 'MMMM d, yyyy')}
          </h2>
        </div>
        <button
          onClick={onAddChore}
          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          + Add Chore
        </button>
      </div>

      {dayChores.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <div className="text-5xl mb-3">📋</div>
          <p className="text-lg font-medium">No chores scheduled</p>
          <p className="text-sm mt-1">Click "Add Chore" to schedule something for this day</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {dayChores.map(chore => {
            const assignees = members.filter(m => chore.assigneeIds.includes(m.id));
            return (
              <div
                key={chore.id}
                onClick={() => onChoreClick(chore)}
                className="bg-white rounded-xl border border-gray-200 p-4 cursor-pointer hover:border-blue-300 hover:shadow-sm transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold text-gray-800 text-base">{chore.name}</h3>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full border font-medium shrink-0 ${PRIORITY_STYLES[chore.priority]}`}
                  >
                    {chore.priority}
                  </span>
                </div>

                {chore.description && (
                  <p className="text-sm text-gray-500 mt-1.5">{chore.description}</p>
                )}

                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-1.5 text-sm text-gray-500">
                    <Clock size={14} />
                    <span>{chore.estimatedMinutes} min</span>
                  </div>

                  {assignees.length > 0 && (
                    <div className="flex -space-x-2">
                      {assignees.map(member => (
                        <div
                          key={member.id}
                          className={`w-7 h-7 rounded-full ${member.color} flex items-center justify-center text-white text-xs font-semibold border-2 border-white`}
                          title={member.name}
                        >
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <button
        onClick={onBack}
        className="mt-6 text-sm text-gray-400 hover:text-gray-600 transition-colors"
      >
        ← Back to month view
      </button>
    </div>
  );
}
