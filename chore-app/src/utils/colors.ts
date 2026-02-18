// Full class strings so Tailwind v4 detects them at build time.
// Never construct these dynamically (e.g. 'bg-' + color + '-500').
export const MEMBER_COLORS: string[] = [
  'bg-blue-500',
  'bg-purple-500',
  'bg-green-500',
  'bg-rose-500',
  'bg-amber-500',
  'bg-teal-500',
  'bg-orange-500',
  'bg-indigo-500',
  'bg-pink-500',
  'bg-cyan-500',
];

export function pickNextColor(usedColors: string[]): string {
  const used = new Set(usedColors);
  return MEMBER_COLORS.find(c => !used.has(c)) ?? MEMBER_COLORS[0];
}

// Priority badge styling (border + background + text)
export const PRIORITY_STYLES: Record<string, string> = {
  high:   'bg-red-100 text-red-700 border-red-300',
  medium: 'bg-amber-100 text-amber-700 border-amber-300',
  low:    'bg-green-100 text-green-700 border-green-300',
};

// Priority chip background for calendar cells
export const PRIORITY_CHIP_BG: Record<string, string> = {
  high:   'bg-red-500',
  medium: 'bg-amber-400',
  low:    'bg-green-500',
};
