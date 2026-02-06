# TaskNotes Web

Web interface for the TaskNotes Obsidian plugin.

## Development

```bash
npm install
npm run dev     # Start dev server (port 5173)
npm run build   # Production build
npx tsc --noEmit # Type-check
```

## Architecture

- **React 19 + TypeScript** with Vite bundler
- **Tailwind CSS v4** for styling (imported via `@tailwindcss/vite` plugin)
- **State management** via React Context (`src/context/TaskContext.tsx`)
- **API client** in `src/api/client.ts` talks to the TaskNotes HTTP API
- **Demo mode** uses mock data from `src/api/mockData.ts` when API is unavailable

## TaskNotes API

The app connects to TaskNotes' HTTP API (default `localhost:8080`). Key endpoints:
- `GET /api/tasks` -- list tasks (supports `?completed=`, `?overdue=`, `?priority=` filters)
- `POST /api/tasks` -- create task
- `PATCH /api/tasks/:path` -- update task
- `DELETE /api/tasks/:path` -- delete task
- `GET /api/metadata` -- available tags, projects, statuses, priorities
- `GET /api/stats` -- task counts

Vite proxies `/api` to `localhost:8080` in dev mode.

## Key Files

- `src/App.tsx` -- Main app, composes views and modals
- `src/context/TaskContext.tsx` -- All state management, API calls, filtering
- `src/types/task.ts` -- TypeScript interfaces matching TaskNotes data model
- `src/components/Layout.tsx` -- Header, nav, view switcher
- `src/components/TaskListView.tsx` -- Sortable list view
- `src/components/KanbanView.tsx` -- Drag-and-drop kanban board
- `src/components/CalendarView.tsx` -- Monthly calendar view
- `src/components/TaskCard.tsx` -- Reusable task card component
- `src/components/TaskDetailModal.tsx` -- Task detail/status modal
- `src/components/CreateTaskModal.tsx` -- New task form
- `src/components/SettingsModal.tsx` -- API connection settings
- `src/components/FilterBar.tsx` -- Filter controls
