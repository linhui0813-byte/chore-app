import type { Chore, TeamMember } from '@/types';
import { PRIORITY_CHIP_BG } from '@/utils/colors';

interface Props {
  chore: Chore;
  members: TeamMember[];
  onClick: (e: React.MouseEvent) => void;
}

export function ChoreChip({ chore, onClick }: Props) {
  const bgClass = PRIORITY_CHIP_BG[chore.priority];

  return (
    <button
      onClick={onClick}
      className={`w-full text-left text-xs text-white px-1.5 py-0.5 rounded truncate ${bgClass} hover:opacity-80 transition-opacity`}
      title={chore.name}
    >
      {chore.name}
    </button>
  );
}
