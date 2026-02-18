import { useState } from 'react';
import { format } from 'date-fns';
import { useChores } from '@/hooks/useChores';
import { useMembers } from '@/hooks/useMembers';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { MonthView } from '@/components/calendar/MonthView';
import { DayView } from '@/components/calendar/DayView';
import { ChoreModal } from '@/components/chores/ChoreModal';
import { MembersPanel } from '@/components/members/MembersPanel';
import type { Chore } from '@/types';

type AppView = 'month' | 'day';

export default function App() {
  const [view, setView] = useState<AppView>('month');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [showMembers, setShowMembers] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingChore, setEditingChore] = useState<Chore | null>(null);
  const [modalPrefilledDate, setModalPrefilledDate] = useState<string>('');
  const [occurrenceDate, setOccurrenceDate] = useState<string>('');

  const { chores, addChore, updateChore, deleteChore } = useChores();
  const { members, addMember, removeMember } = useMembers();

  function handleDayClick(date: Date) {
    setSelectedDate(date);
    setView('day');
  }

  function handleOpenAddChore(prefilledDate?: string) {
    setEditingChore(null);
    setModalPrefilledDate(prefilledDate ?? format(new Date(), 'yyyy-MM-dd'));
    setModalOpen(true);
  }

  function handleOpenEditChore(chore: Chore, date: Date) {
    setEditingChore(chore);
    setModalPrefilledDate('');
    setOccurrenceDate(format(date, 'yyyy-MM-dd'));
    setModalOpen(true);
  }

  function handleModalSave(data: Omit<Chore, 'id'>) {
    if (editingChore) {
      updateChore(editingChore.id, data);
    } else {
      addChore(data);
    }
    setModalOpen(false);
  }

  function handleModalDelete(id: string, mode: 'all' | 'this' | 'future') {
    deleteChore(id, mode, occurrenceDate);
    setModalOpen(false);
  }

  function handleRemoveMember(id: string) {
    removeMember(id);
    // Strip the deleted member from all chores
    chores.forEach(c => {
      if (c.assigneeIds.includes(id)) {
        updateChore(c.id, { assigneeIds: c.assigneeIds.filter(x => x !== id) });
      }
    });
  }

  function handleShowCalendar() {
    setShowMembers(false);
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar
        showMembers={showMembers}
        onShowCalendar={handleShowCalendar}
        onShowMembers={() => setShowMembers(true)}
      />

      <div className="flex flex-col flex-1 min-w-0">
        <Header
          view={view}
          currentMonth={currentMonth}
          selectedDate={selectedDate}
          onPrevMonth={() => setCurrentMonth(m => new Date(m.getFullYear(), m.getMonth() - 1, 1))}
          onNextMonth={() => setCurrentMonth(m => new Date(m.getFullYear(), m.getMonth() + 1, 1))}
          onTodayClick={() => {
            const today = new Date();
            setCurrentMonth(today);
            setSelectedDate(today);
            setView('month');
            setShowMembers(false);
          }}
          onBackToMonth={() => setView('month')}
          onAddChore={() => handleOpenAddChore()}
        />

        <main className="flex-1 overflow-auto">
          {showMembers ? (
            <MembersPanel
              members={members}
              onAddMember={addMember}
              onRemoveMember={handleRemoveMember}
            />
          ) : view === 'month' ? (
            <MonthView
              currentMonth={currentMonth}
              chores={chores}
              members={members}
              onDayClick={handleDayClick}
              onChoreClick={handleOpenEditChore}
            />
          ) : (
            <DayView
              date={selectedDate}
              chores={chores}
              members={members}
              onBack={() => setView('month')}
              onAddChore={() => handleOpenAddChore(format(selectedDate, 'yyyy-MM-dd'))}
              onChoreClick={handleOpenEditChore}
            />
          )}
        </main>
      </div>

      {modalOpen && (
        <ChoreModal
          chore={editingChore}
          prefilledDate={modalPrefilledDate}
          members={members}
          onSave={handleModalSave}
          onDelete={handleModalDelete}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}
