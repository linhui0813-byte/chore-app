import { Calendar, Users } from 'lucide-react';

interface Props {
  showMembers: boolean;
  onShowCalendar: () => void;
  onShowMembers: () => void;
}

export function Sidebar({ showMembers, onShowCalendar, onShowMembers }: Props) {
  return (
    <aside className="w-16 bg-blue-700 flex flex-col items-center py-4 gap-4 shrink-0">
      <div className="text-white font-bold text-xs text-center leading-tight mb-2 select-none">
        Chore<br />App
      </div>
      <button
        onClick={onShowCalendar}
        className={`p-2.5 rounded-lg transition-colors ${
          !showMembers
            ? 'bg-blue-900 text-white'
            : 'text-blue-200 hover:bg-blue-600 hover:text-white'
        }`}
        title="Calendar"
      >
        <Calendar size={20} />
      </button>
      <button
        onClick={onShowMembers}
        className={`p-2.5 rounded-lg transition-colors ${
          showMembers
            ? 'bg-blue-900 text-white'
            : 'text-blue-200 hover:bg-blue-600 hover:text-white'
        }`}
        title="Team Members"
      >
        <Users size={20} />
      </button>
    </aside>
  );
}
