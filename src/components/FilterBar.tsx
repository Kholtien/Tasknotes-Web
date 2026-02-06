import { useTaskContext } from '../context/TaskContext';
import { Filter, X, Eye, EyeOff, AlertTriangle } from 'lucide-react';

export function FilterBar() {
  const { state, setFilters } = useTaskContext();
  const { metadata, filters } = state;

  const hasActiveFilters = filters.status.length > 0 || filters.priority.length > 0 ||
    filters.project.length > 0 || filters.context.length > 0 || filters.overdue === true;

  function toggleArrayFilter(key: 'status' | 'priority' | 'project' | 'context', value: string) {
    const current = filters[key];
    const updated = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value];
    setFilters({ [key]: updated });
  }

  function clearFilters() {
    setFilters({
      status: [],
      priority: [],
      project: [],
      context: [],
      overdue: null,
    });
  }

  return (
    <div className="bg-white border-b border-surface-200 px-4 sm:px-6 py-3">
      <div className="max-w-screen-2xl mx-auto">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 text-sm font-medium text-surface-600">
            <Filter size={14} />
            Filters
          </div>

          {/* Status filters */}
          <div className="flex items-center gap-1">
            {metadata.statuses.map(status => (
              <button
                key={status}
                onClick={() => toggleArrayFilter('status', status)}
                className={`px-2 py-1 text-xs rounded-md border transition-colors ${
                  filters.status.includes(status)
                    ? 'bg-primary-100 border-primary-300 text-primary-700'
                    : 'bg-white border-surface-200 text-surface-600 hover:bg-surface-50'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="w-px h-5 bg-surface-200" />

          {/* Priority filters */}
          <div className="flex items-center gap-1">
            {metadata.priorities.map(priority => (
              <button
                key={priority}
                onClick={() => toggleArrayFilter('priority', priority)}
                className={`px-2 py-1 text-xs rounded-md border transition-colors ${
                  filters.priority.includes(priority)
                    ? 'bg-primary-100 border-primary-300 text-primary-700'
                    : 'bg-white border-surface-200 text-surface-600 hover:bg-surface-50'
                }`}
              >
                {priority.replace(/^\d-/, '')}
              </button>
            ))}
          </div>

          <div className="w-px h-5 bg-surface-200" />

          {/* Overdue filter */}
          <button
            onClick={() => setFilters({ overdue: filters.overdue === true ? null : true })}
            className={`flex items-center gap-1 px-2 py-1 text-xs rounded-md border transition-colors ${
              filters.overdue === true
                ? 'bg-red-100 border-red-300 text-red-700'
                : 'bg-white border-surface-200 text-surface-600 hover:bg-surface-50'
            }`}
          >
            <AlertTriangle size={12} />
            Overdue
          </button>

          {/* Show completed toggle */}
          <button
            onClick={() => setFilters({ showCompleted: !filters.showCompleted })}
            className={`flex items-center gap-1 px-2 py-1 text-xs rounded-md border transition-colors ${
              filters.showCompleted
                ? 'bg-green-100 border-green-300 text-green-700'
                : 'bg-white border-surface-200 text-surface-600 hover:bg-surface-50'
            }`}
          >
            {filters.showCompleted ? <Eye size={12} /> : <EyeOff size={12} />}
            Completed
          </button>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 px-2 py-1 text-xs text-surface-500 hover:text-surface-700"
            >
              <X size={12} />
              Clear
            </button>
          )}

          {/* Stats summary */}
          <div className="ml-auto text-xs text-surface-400">
            {state.stats.active} active &middot; {state.stats.overdue} overdue &middot; {state.stats.completed} done
          </div>
        </div>

        {/* Project & Context chips (second row if any exist) */}
        {(metadata.projects.length > 0 || metadata.contexts.length > 0) && (
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            {metadata.projects.length > 0 && (
              <div className="flex items-center gap-1">
                <span className="text-xs text-surface-400 mr-1">Projects:</span>
                {metadata.projects.map(project => (
                  <button
                    key={project}
                    onClick={() => toggleArrayFilter('project', project)}
                    className={`px-2 py-0.5 text-xs rounded-full border transition-colors ${
                      filters.project.includes(project)
                        ? 'bg-purple-100 border-purple-300 text-purple-700'
                        : 'bg-white border-surface-200 text-surface-600 hover:bg-surface-50'
                    }`}
                  >
                    {project}
                  </button>
                ))}
              </div>
            )}

            {metadata.contexts.length > 0 && (
              <div className="flex items-center gap-1">
                <span className="text-xs text-surface-400 mr-1">Contexts:</span>
                {metadata.contexts.map(context => (
                  <button
                    key={context}
                    onClick={() => toggleArrayFilter('context', context)}
                    className={`px-2 py-0.5 text-xs rounded-full border transition-colors ${
                      filters.context.includes(context)
                        ? 'bg-teal-100 border-teal-300 text-teal-700'
                        : 'bg-white border-surface-200 text-surface-600 hover:bg-surface-50'
                    }`}
                  >
                    {context}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
