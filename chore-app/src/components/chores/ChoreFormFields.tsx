import type { TeamMember, Priority, RecurrenceType } from '@/types';

export interface ChoreFormState {
  name: string;
  description: string;
  priority: Priority;
  estimatedMinutes: string;
  assigneeIds: string[];
  recurrenceType: RecurrenceType;
  startDate: string;
  endDate: string;
  daysOfWeek: number[];
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface Props {
  form: ChoreFormState;
  members: TeamMember[];
  onChange: (patch: Partial<ChoreFormState>) => void;
}

export function ChoreFormFields({ form, members, onChange }: Props) {
  function toggleAssignee(id: string) {
    const next = form.assigneeIds.includes(id)
      ? form.assigneeIds.filter(x => x !== id)
      : [...form.assigneeIds, id];
    onChange({ assigneeIds: next });
  }

  function toggleDayOfWeek(day: number) {
    const next = form.daysOfWeek.includes(day)
      ? form.daysOfWeek.filter(d => d !== day)
      : [...form.daysOfWeek, day];
    onChange({ daysOfWeek: next });
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={form.name}
          onChange={e => onChange({ name: e.target.value })}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="e.g. Clean the kitchen"
          autoFocus
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
        <textarea
          value={form.description}
          onChange={e => onChange({ description: e.target.value })}
          rows={2}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          placeholder="Optional details..."
        />
      </div>

      {/* Priority + Duration */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
          <select
            value={form.priority}
            onChange={e => onChange({ priority: e.target.value as Priority })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Duration (min)</label>
          <input
            type="number"
            min="1"
            value={form.estimatedMinutes}
            onChange={e => onChange({ estimatedMinutes: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Assignees */}
      {members.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Assignees</label>
          <div className="flex flex-wrap gap-2">
            {members.map(m => {
              const selected = form.assigneeIds.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => toggleAssignee(m.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border transition-colors ${
                    selected
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-300 text-gray-600 hover:border-gray-400'
                  }`}
                >
                  <span className={`w-3.5 h-3.5 rounded-full ${m.color} shrink-0`} />
                  {m.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Recurrence */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Recurrence</label>
        <div className="flex gap-5">
          {(['once', 'daily', 'weekly'] as RecurrenceType[]).map(type => (
            <label key={type} className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="recurrence"
                value={type}
                checked={form.recurrenceType === type}
                onChange={() => onChange({ recurrenceType: type })}
                className="accent-blue-600"
              />
              <span className="text-sm text-gray-700 capitalize">{type}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Days of week (weekly only) */}
      {form.recurrenceType === 'weekly' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Repeat on</label>
          <div className="flex gap-1.5">
            {DAYS.map((day, index) => (
              <button
                key={day}
                type="button"
                onClick={() => toggleDayOfWeek(index)}
                className={`w-9 h-9 rounded-full text-xs font-medium transition-colors ${
                  form.daysOfWeek.includes(index)
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Dates */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {form.recurrenceType === 'once' ? 'Date' : 'Start Date'}
          </label>
          <input
            type="date"
            value={form.startDate}
            onChange={e => onChange({ startDate: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        {form.recurrenceType !== 'once' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Date <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              type="date"
              value={form.endDate}
              onChange={e => onChange({ endDate: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        )}
      </div>
    </div>
  );
}
