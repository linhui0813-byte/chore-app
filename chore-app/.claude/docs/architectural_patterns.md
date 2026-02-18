# Architectural Patterns

## 1. Custom Hook + localStorage Persistence

Each data domain has a dedicated hook that owns state and handles persistence atomically. The same `persist()` helper always calls both `setState` and `saveToStorage` together, so in-memory and on-disk state never diverge.

- [src/hooks/useChores.ts:14-17](../../src/hooks/useChores.ts#L14-L17) — `persist()` pattern
- [src/hooks/useMembers.ts:15-18](../../src/hooks/useMembers.ts#L15-L18) — same pattern mirrored

State initializes from storage via a lazy `useState` initializer, so there is no separate load effect:

- [src/hooks/useChores.ts:10-12](../../src/hooks/useChores.ts#L10-L12)
- [src/hooks/useMembers.ts:11-13](../../src/hooks/useMembers.ts#L11-L13)

## 2. Generic Storage Abstraction

`src/utils/storage.ts` provides two generic functions with silent error handling and typed fallbacks. All consumers go through these — no component reads `localStorage` directly.

- [src/utils/storage.ts:1-9](../../src/utils/storage.ts#L1-L9) — `loadFromStorage<T>`
- [src/utils/storage.ts:11-17](../../src/utils/storage.ts#L11-L17) — `saveToStorage<T>`
- [src/utils/storage.ts:19-22](../../src/utils/storage.ts#L19-L22) — `STORAGE_KEYS` constants (single source of truth for key names)

## 3. ID Generation

Both hooks use identical `generateId()` — timestamp + random suffix. Defined locally inside each hook file, not shared, which keeps each hook fully self-contained.

- [src/hooks/useChores.ts:5-7](../../src/hooks/useChores.ts#L5-L7)
- [src/hooks/useMembers.ts:6-8](../../src/hooks/useMembers.ts#L6-L8)

## 4. Pure Function Utilities

`src/utils/recurrence.ts` and `src/utils/colors.ts` are pure, side-effect-free modules. No imports of React or any hook — they only transform data.

- [src/utils/recurrence.ts:26-73](../../src/utils/recurrence.ts#L26-L73) — `getChoreOccurrencesForRange` returns a `Map<'YYYY-MM-DD', Chore[]>`, consumed by both `MonthView` and `DayView`
- [src/utils/colors.ts:16-18](../../src/utils/colors.ts#L16-L18) — `pickNextColor` scans the used-color set and returns the next available slot

## 5. Hardcoded Tailwind Class Strings

All Tailwind color classes are written as complete literal strings. This is a Tailwind v4 build requirement: the scanner can only detect statically-analyzable class names. Dynamic construction (e.g. `'bg-' + color + '-500'`) would cause classes to be purged in production.

- [src/utils/colors.ts:1-2](../../src/utils/colors.ts#L1-L2) — comment explaining the constraint
- [src/utils/colors.ts:3-14](../../src/utils/colors.ts#L3-L14) — `MEMBER_COLORS` palette
- [src/utils/colors.ts:22-26](../../src/utils/colors.ts#L22-L26) — `PRIORITY_STYLES` map
- [src/types/index.ts:7](../../src/types/index.ts#L7) — `TeamMember.color` stores a full class like `'bg-blue-500'`

## 6. Single Root Orchestrator with Prop Drilling

`App.tsx` is the sole stateful root. It owns all view state, modal state, and both hook instances. Child components receive data and callbacks as props — no Context or external store.

- [src/App.tsx:15-27](../../src/App.tsx#L15-L27) — all state declarations
- [src/App.tsx:73-138](../../src/App.tsx#L73-L138) — props passed down to every view

This means adding a new view requires threading props through `App.tsx`. Acceptable at current scale; would need Context or a store if the component tree grows deeper.

## 7. Unified CRUD Modal

A single `ChoreModal` component handles both create and edit. The `chore` prop being `null` signals "add" mode; a `Chore` object signals "edit" mode. The discriminator lives in `App.tsx`:

- [src/App.tsx:22](../../src/App.tsx#L22) — `editingChore` state (`Chore | null`)
- [src/App.tsx:33-43](../../src/App.tsx#L33-L43) — `handleOpenAddChore` vs `handleOpenEditChore`
- [src/App.tsx:45-52](../../src/App.tsx#L45-L52) — `handleModalSave` branches on `editingChore`

## 8. Feature-Based Component Organization

Components are grouped by domain, not by type (not `components/forms/`, `components/modals/`):

```
src/components/
  calendar/    — MonthView, DayView, ChoreChip
  chores/      — ChoreModal, ChoreFormFields
  layout/      — Header, Sidebar
  members/     — MembersPanel
```

`ChoreFormFields` is extracted from `ChoreModal` purely to keep the modal file from growing too large — it is not reused elsewhere.

## 9. Date Representation

Dates stored in chore data are `'YYYY-MM-DD'` strings (not `Date` objects or timestamps). Conversion to `Date` objects happens only inside utility functions via `date-fns/parseISO`.

- [src/types/index.ts:19-20](../../src/types/index.ts#L19-L20) — `startDate`/`endDate` as strings
- [src/utils/recurrence.ts:36-37](../../src/utils/recurrence.ts#L36-L37) — `parseISO` at the boundary
