import { useState, useEffect } from 'react';
import { X, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import type { Chore, TeamMember } from '@/types';
import { ChoreFormFields } from './ChoreFormFields';
import type { ChoreFormState } from './ChoreFormFields';

function getDefaultForm(prefilledDate: string): ChoreFormState {
  return {
    name: '',
    description: '',
    priority: 'medium',
    assigneeIds: [],
    recurrenceType: 'once',
    startDate: prefilledDate || format(new Date(), 'yyyy-MM-dd'),
    endDate: '',
    daysOfWeek: [],
  };
}

function choreToForm(chore: Chore): ChoreFormState {
  return {
    name: chore.name,
    description: chore.description,
    priority: chore.priority,
    assigneeIds: chore.assigneeIds,
    recurrenceType: chore.recurrence.type,
    startDate: chore.recurrence.startDate,
    endDate: chore.recurrence.endDate ?? '',
    daysOfWeek: chore.recurrence.daysOfWeek ?? [],
  };
}

interface Props {
  chore: Chore | null;
  prefilledDate: string;
  members: TeamMember[];
  onSave: (data: Omit<Chore, 'id'>) => void;
  onDelete: (id: string, mode: 'all' | 'this' | 'future') => void;
  onClose: () => void;
}

export function ChoreModal({ chore, prefilledDate, members, onSave, onDelete, onClose }: Props) {
  const [form, setForm] = useState<ChoreFormState>(() =>
    chore ? choreToForm(chore) : getDefaultForm(prefilledDate)
  );
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setForm(chore ? choreToForm(chore) : getDefaultForm(prefilledDate));
    setError('');
    setConfirmDelete(false);
  }, [chore, prefilledDate]);

  function handleChange(patch: Partial<ChoreFormState>) {
    setForm(prev => ({ ...prev, ...patch }));
    setError('');
  }

  function handleSave() {
    if (!form.name.trim()) {
      setError('Name is required.');
      return;
    }
    if (!form.startDate) {
      setError('Date is required.');
      return;
    }
    if (form.recurrenceType === 'weekly' && form.daysOfWeek.length === 0) {
      setError('Select at least one day for weekly recurrence.');
      return;
    }
    if (form.endDate && form.endDate < form.startDate) {
      setError('End date must be on or after start date.');
      return;
    }

    onSave({
      name: form.name.trim(),
      description: form.description.trim(),
      priority: form.priority,
      assigneeIds: form.assigneeIds,
      recurrence: {
        type: form.recurrenceType,
        startDate: form.startDate,
        endDate: form.endDate || undefined,
        daysOfWeek: form.recurrenceType === 'weekly' ? form.daysOfWeek : undefined,
      },
    });
  }

  function handleBackdropClick(e: React.MouseEvent) {
    if (e.target === e.currentTarget) onClose();
  }

  return (
    <div
      className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">
            {chore ? 'Edit Chore' : 'Add Chore'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 px-5 py-4">
          <ChoreFormFields form={form} members={members} onChange={handleChange} />
          {error && (
            <p className="text-sm text-red-600 mt-3 bg-red-50 px-3 py-2 rounded-lg border border-red-200">
              {error}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-gray-200 flex items-center justify-between gap-3">
          {chore && (
            <div>
              {confirmDelete ? (
                chore.recurrence.type !== 'once' ? (
                  <div className="flex flex-col gap-1.5">
                    <span className="text-sm text-red-600 font-medium">Delete which occurrences?</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => onDelete(chore.id, 'this')}
                        className="px-3 py-1.5 bg-red-600 text-white text-xs rounded-lg hover:bg-red-700 transition-colors"
                      >
                        Only this one
                      </button>
                      <button
                        onClick={() => onDelete(chore.id, 'future')}
                        className="px-3 py-1.5 bg-red-700 text-white text-xs rounded-lg hover:bg-red-800 transition-colors"
                      >
                        This &amp; all future
                      </button>
                      <button
                        onClick={() => setConfirmDelete(false)}
                        className="px-3 py-1.5 text-xs border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-red-600">Delete this chore?</span>
                    <button
                      onClick={() => onDelete(chore.id, 'all')}
                      className="px-3 py-1.5 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Yes, delete
                    </button>
                    <button
                      onClick={() => setConfirmDelete(false)}
                      className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                )
              ) : (
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="flex items-center gap-1.5 text-sm text-red-400 hover:text-red-600 transition-colors"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              )}
            </div>
          )}

          <div className={`flex gap-2 ${!chore ? 'ml-auto' : ''}`}>
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              {chore ? 'Save Changes' : 'Add Chore'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
