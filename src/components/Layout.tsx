import { useState } from 'react';
import { useTaskContext } from '../context/TaskContext';
import {
  CheckSquare, List, Columns3, Calendar, Search, Plus,
  Settings, Menu, X, Wifi, WifiOff, RefreshCw,
} from 'lucide-react';
import type { ViewMode } from '../types/task';

interface LayoutProps {
  children: React.ReactNode;
  onCreateTask: () => void;
  onOpenSettings: () => void;
}

export function Layout({ children, onCreateTask, onOpenSettings }: LayoutProps) {
  const { state, setViewMode, setFilters, loadTasks } = useTaskContext();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const viewOptions: { mode: ViewMode; icon: React.ReactNode; label: string }[] = [
    { mode: 'list', icon: <List size={18} />, label: 'List' },
    { mode: 'kanban', icon: <Columns3 size={18} />, label: 'Kanban' },
    { mode: 'calendar', icon: <Calendar size={18} />, label: 'Calendar' },
  ];

  return (
    <div className="min-h-screen bg-surface-50">
      {/* Header */}
      <header className="bg-white border-b border-surface-200 sticky top-0 z-30">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">
            {/* Left: Logo & Nav */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="sm:hidden p-1.5 rounded-md hover:bg-surface-100"
              >
                {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
              <div className="flex items-center gap-2">
                <CheckSquare size={22} className="text-primary-600" />
                <h1 className="text-lg font-semibold text-surface-900">TaskNotes</h1>
              </div>
              {state.isDemoMode && (
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800 border border-amber-200">
                  Demo Mode
                </span>
              )}
            </div>

            {/* Center: View Switcher */}
            <div className="hidden sm:flex items-center bg-surface-100 rounded-lg p-0.5">
              {viewOptions.map(({ mode, icon, label }) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    state.viewMode === mode
                      ? 'bg-white text-primary-700 shadow-sm'
                      : 'text-surface-500 hover:text-surface-700'
                  }`}
                >
                  {icon}
                  {label}
                </button>
              ))}
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2">
              <div className="relative hidden sm:block">
                <Search size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-surface-400" />
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={state.filters.search}
                  onChange={e => setFilters({ search: e.target.value })}
                  className="pl-8 pr-3 py-1.5 text-sm border border-surface-200 rounded-lg bg-surface-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent w-56"
                />
              </div>

              <button
                onClick={() => loadTasks()}
                className="p-1.5 rounded-md hover:bg-surface-100 text-surface-500"
                title="Refresh"
              >
                <RefreshCw size={18} className={state.isLoading ? 'animate-spin' : ''} />
              </button>

              <button
                onClick={onOpenSettings}
                className="p-1.5 rounded-md hover:bg-surface-100 text-surface-500"
                title="Settings"
              >
                <Settings size={18} />
              </button>

              <div className="p-1.5 text-surface-400" title={state.isConnected ? 'Connected to TaskNotes' : 'Not connected'}>
                {state.isConnected ? <Wifi size={18} className="text-green-500" /> : <WifiOff size={18} />}
              </div>

              <button
                onClick={onCreateTask}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors"
              >
                <Plus size={16} />
                <span className="hidden sm:inline">New Task</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile view switcher */}
      <div className="sm:hidden flex items-center bg-white border-b border-surface-200 px-4 py-2 gap-1">
        {viewOptions.map(({ mode, icon, label }) => (
          <button
            key={mode}
            onClick={() => setViewMode(mode)}
            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              state.viewMode === mode
                ? 'bg-primary-50 text-primary-700'
                : 'text-surface-500 hover:text-surface-700'
            }`}
          >
            {icon}
            {label}
          </button>
        ))}
      </div>

      {/* Mobile search */}
      <div className="sm:hidden bg-white border-b border-surface-200 px-4 py-2">
        <div className="relative">
          <Search size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-surface-400" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={state.filters.search}
            onChange={e => setFilters({ search: e.target.value })}
            className="w-full pl-8 pr-3 py-1.5 text-sm border border-surface-200 rounded-lg bg-surface-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-screen-2xl mx-auto">
        {state.error && (
          <div className="mx-4 sm:mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {state.error}
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
