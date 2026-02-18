export type Priority = 'high' | 'medium' | 'low';
export type RecurrenceType = 'once' | 'daily' | 'weekly';

export interface TeamMember {
  id: string;
  name: string;
  color: string; // full Tailwind class e.g. 'bg-blue-500'
}

export interface Chore {
  id: string;
  name: string;
  description: string;
  priority: Priority;
  assigneeIds: string[];
  recurrence: {
    type: RecurrenceType;
    startDate: string;    // 'YYYY-MM-DD'
    endDate?: string;
    daysOfWeek?: number[]; // 0=Sun..6=Sat (weekly only)
  };
  exceptions?: string[]; // 'YYYY-MM-DD' dates excluded from recurrence
}
