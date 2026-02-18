# Chore App

A client-only household task scheduler with calendar views, recurrence rules, and team member assignment. All data persists in `localStorage` — no backend.

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React 19 (functional components + hooks) |
| Language | TypeScript 5.9, strict mode |
| Build | Vite 7.3 |
| Styling | Tailwind CSS 4 (Vite plugin) |
| Date math | date-fns 4 |
| Icons | lucide-react |
| Persistence | localStorage (no server) |
| Testing | None configured |

## Key Directories

```
src/
  types/index.ts          # All shared TypeScript interfaces (Chore, TeamMember, Priority)
  hooks/
    useChores.ts          # State + CRUD + localStorage for chores
    useMembers.ts         # State + CRUD + localStorage for members
  utils/
    storage.ts            # Generic loadFromStorage / saveToStorage wrappers
    recurrence.ts         # Pure fn: maps chores to calendar dates
    colors.ts             # Tailwind palette constants; pickNextColor()
  components/
    calendar/             # MonthView, DayView, ChoreChip
    chores/               # ChoreModal (add/edit), ChoreFormFields
    layout/               # Header, Sidebar
    members/              # MembersPanel
  App.tsx                 # Root orchestrator — owns all state, wires hooks to views
  main.tsx                # ReactDOM.createRoot entry point
```

## Essential Commands

```bash
npm run dev       # Start dev server (Vite HMR)
npm run build     # tsc -b && vite build (type-check then bundle)
npm run lint      # ESLint with TypeScript + React Hooks rules
npm run preview   # Serve the production build locally
```

## Core Data Flow

1. `App.tsx` initialises `useChores()` and `useMembers()` — the two sources of truth.
2. Callbacks (`addChore`, `updateChore`, `deleteChore`, `addMember`, `removeMember`) flow down as props.
3. `recurrence.ts:getChoreOccurrencesForRange()` maps chores onto calendar dates for rendering.
4. Every mutation immediately writes to `localStorage` via `storage.ts`.

Entry point: [src/main.tsx](src/main.tsx) → [src/App.tsx](src/App.tsx)


## Adding New Features or Fixing Bugs

**Important**: when yo0u work on a new feature or bug, create a git branch first. Then work on changes in that branch for the remainder of the session.

## Path Aliases

`@/` maps to `src/` (configured in [tsconfig.app.json](tsconfig.app.json) and [vite.config.ts](vite.config.ts)).

## Additional Documentation

Check these files when working on the corresponding topics:

| Topic | File |
|---|---|
| Architectural patterns & design decisions | [.claude/docs/architectural_patterns.md](.claude/docs/architectural_patterns.md) |
