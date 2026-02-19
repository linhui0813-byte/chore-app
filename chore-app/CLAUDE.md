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
    useWebSocket.ts       # Shared singleton WebSocket connection (typed messages, ref-counted)
    useChores.ts          # State + CRUD + localStorage + WebSocket sync for chores
    useMembers.ts         # State + CRUD + localStorage + WebSocket sync for members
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
npm run server    # Start WebSocket sync server (port 8080) — run this first
npm run dev       # Start dev server (Vite HMR)
npm run build     # tsc -b && vite build (type-check then bundle)
npm run lint      # ESLint with TypeScript + React Hooks rules
npm run preview   # Serve the production build locally
```

> Run `npm run server` in one terminal and `npm run dev` in another. Both must be running for real-time cross-tab sync to work.

## Core Data Flow

1. `App.tsx` initialises `useChores()` and `useMembers()` — the two sources of truth.
2. Callbacks (`addChore`, `updateChore`, `deleteChore`, `addMember`, `removeMember`) flow down as props.
3. `recurrence.ts:getChoreOccurrencesForRange()` maps chores onto calendar dates for rendering.
4. Every mutation immediately writes to `localStorage` via `storage.ts`.
5. Every mutation also broadcasts the updated data over WebSocket to `server/index.js`, which relays it to all other connected browser tabs. Receiving tabs update both React state and `localStorage` atomically.

## Real-Time Sync Architecture

The WebSocket server (`server/index.js`) is a stateless broadcast hub built with the `ws` package:
- Any message received from one client is forwarded to every other connected client.
- Messages are typed JSON envelopes: `{ type: 'chores' | 'members', payload: [...] }`. Each payload is the **full list** — no diffing or conflict resolution needed at this scale.
- `useWebSocket.ts` manages a **singleton** WebSocket connection shared by all hooks (ref-counted: opens on first subscriber, closes on last). It reconnects automatically after 3 seconds if the server goes down.
- Both `useChores.ts` and `useMembers.ts` subscribe via `useWebSocket()` and broadcast via `sendSyncMessage()`.
- Incoming payloads are validated (type-guard checks) before being applied to state.
- All mutations use **functional state updates** (`setChores(prev => ...)`) to avoid stale-closure bugs during rapid or batched operations.
- The server does **not** store state; it only relays. Persistence remains in `localStorage`.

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
