import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { format } from 'date-fns';

interface Props {
  view: 'month' | 'day';
  currentMonth: Date;
  selectedDate: Date;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onTodayClick: () => void;
  onBackToMonth: () => void;
  onAddChore: () => void;
}

export function Header({
  view,
  currentMonth,
  selectedDate,
  onPrevMonth,
  onNextMonth,
  onTodayClick,
  onBackToMonth,
  onAddChore,
}: Props) {
  return (
    <header className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200 shrink-0">
      <div className="flex items-center gap-2">
        {view === 'month' ? (
          <>
            <button
              onClick={onPrevMonth}
              className="p-1.5 rounded hover:bg-gray-100 text-gray-600 transition-colors"
              aria-label="Previous month"
            >
              <ChevronLeft size={18} />
            </button>
            <h1 className="text-lg font-semibold text-gray-800 min-w-[160px] text-center select-none">
              {format(currentMonth, 'MMMM yyyy')}
            </h1>
            <button
              onClick={onNextMonth}
              className="p-1.5 rounded hover:bg-gray-100 text-gray-600 transition-colors"
              aria-label="Next month"
            >
              <ChevronRight size={18} />
            </button>
            <button
              onClick={onTodayClick}
              className="ml-1 px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 text-gray-700 transition-colors"
            >
              Today
            </button>
          </>
        ) : (
          <>
            <button
              onClick={onBackToMonth}
              className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 transition-colors"
            >
              <ChevronLeft size={16} />
              Month
            </button>
            <h1 className="text-lg font-semibold text-gray-800 ml-2">
              {format(selectedDate, 'EEEE, MMMM d, yyyy')}
            </h1>
          </>
        )}
      </div>

      <button
        onClick={onAddChore}
        className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors font-medium"
      >
        <Plus size={16} />
        Add Chore
      </button>
    </header>
  );
}
