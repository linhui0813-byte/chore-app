import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isToday,
} from 'date-fns';
import type { Chore, TeamMember } from '@/types';
import { getChoreOccurrencesForRange } from '@/utils/recurrence';
import { ChoreChip } from './ChoreChip';

const DAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MAX_CHIPS = 3;

interface Props {
  currentMonth: Date;
  chores: Chore[];
  members: TeamMember[];
  onDayClick: (date: Date) => void;
  onChoreClick: (chore: Chore, date: Date) => void;
}

export function MonthView({ currentMonth, chores, members, onDayClick, onChoreClick }: Props) {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const gridStart = startOfWeek(monthStart);
  const gridEnd = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });
  const occurrenceMap = getChoreOccurrencesForRange(chores, gridStart, gridEnd);

  return (
    <div className="flex flex-col h-full select-none">
      {/* Day-of-week headers */}
      <div className="grid grid-cols-7 bg-white border-b border-gray-200">
        {DAY_HEADERS.map(d => (
          <div
            key={d}
            className="py-2 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div
        className="grid grid-cols-7 flex-1"
        style={{ gridAutoRows: '1fr' }}
      >
        {days.map(day => {
          const key = format(day, 'yyyy-MM-dd');
          const dayChores = occurrenceMap.get(key) ?? [];
          const overflow = dayChores.length - MAX_CHIPS;
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const today = isToday(day);

          return (
            <div
              key={key}
              onClick={() => onDayClick(day)}
              className={`border-b border-r border-gray-200 p-1 cursor-pointer hover:bg-blue-50 transition-colors min-h-20 ${
                isCurrentMonth ? 'bg-white' : 'bg-gray-50'
              }`}
            >
              {/* Day number */}
              <div
                className={`text-sm font-medium mb-1 w-7 h-7 flex items-center justify-center rounded-full ${
                  today
                    ? 'bg-blue-600 text-white'
                    : isCurrentMonth
                    ? 'text-gray-700'
                    : 'text-gray-300'
                }`}
              >
                {format(day, 'd')}
              </div>

              {/* Chore chips */}
              <div className="flex flex-col gap-0.5">
                {dayChores.slice(0, MAX_CHIPS).map(chore => (
                  <ChoreChip
                    key={chore.id}
                    chore={chore}
                    members={members}
                    onClick={e => {
                      e.stopPropagation();
                      onChoreClick(chore, day);
                    }}
                  />
                ))}
                {overflow > 0 && (
                  <div className="text-xs text-blue-600 font-medium pl-1">
                    +{overflow} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
