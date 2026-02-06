# TaskNotes Web

A web interface for the [TaskNotes](https://github.com/callumalpass/tasknotes) Obsidian plugin. Manage your tasks from any browser by connecting to TaskNotes' HTTP API.

## Features

- **Task List View** -- sortable, filterable list of all tasks
- **Kanban Board** -- drag-and-drop tasks between status columns
- **Calendar View** -- monthly calendar showing tasks by due/scheduled date
- **Task Creation** -- create new tasks with full metadata (priority, due dates, projects, contexts, tags)
- **Task Detail** -- view and update task status, details, and metadata
- **Filtering** -- filter by status, priority, project, context, overdue, and free-text search
- **Demo Mode** -- works with sample data when not connected to a TaskNotes vault
- **Responsive** -- works on desktop and mobile

## Getting Started

```bash
npm install
npm run dev
```

## Connecting to TaskNotes

1. Install the [TaskNotes](https://github.com/callumalpass/tasknotes) plugin in Obsidian
2. Go to TaskNotes Settings > Advanced Settings
3. Enable the HTTP API server (default port: 8080)
4. Open TaskNotes Web and go to Settings (gear icon)
5. Enter your API URL (e.g., `http://localhost:8080/api`) and optional bearer token
6. Click "Test Connection"

The Vite dev server proxies `/api` requests to `localhost:8080` by default.

## Tech Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- Lucide React (icons)
- date-fns

## Project Structure

```
src/
  api/          -- API client and mock data
  components/   -- UI components (Layout, views, modals)
  context/      -- React context for state management
  types/        -- TypeScript type definitions
  utils/        -- Helper functions
```
