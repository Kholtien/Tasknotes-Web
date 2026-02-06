import { useTaskContext } from '../context/TaskContext';
import {
  X, Calendar, Timer, FolderOpen, MapPin, RotateCw,
  Tag, Clock, Trash2, ExternalLink,
} from 'lucide-react';
import {
  getPriorityColor, getStatusColor, formatPriority,
  formatDueDate, formatTimeEstimate, cleanProjectName,
} from '../utils/taskHelpers';

export function TaskDetailModal() {
  const { state, selectTask, updateTask, deleteTask } = useTaskContext();
  const task = state.selectedTask;

  if (!task) return null;

  const dueInfo = task.due ? formatDueDate(task.due) : null;

  const statusOptions = state.metadata.statuses.length > 0
    ? state.metadata.statuses
    : ['todo', 'in-progress', 'blocked', 'done'];

  function handleStatusChange(newStatus: string) {
    updateTask(task!.path, { status: newStatus });
  }

  function handleDelete() {
    if (confirm('Delete this task?')) {
      deleteTask(task!.path);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={() => selectTask(null)}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-surface-200 px-6 py-4 rounded-t-xl flex items-start justify-between gap-4">
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-surface-900">{task.title}</h2>
            <div className="flex items-center gap-2 mt-1.5">
              <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded border ${getPriorityColor(task.priority)}`}>
                {formatPriority(task.priority)}
              </span>
              <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded border ${getStatusColor(task.status)}`}>
                {task.status}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={handleDelete}
              className="p-2 text-surface-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete task"
            >
              <Trash2 size={16} />
            </button>
            <button
              onClick={() => selectTask(null)}
              className="p-2 text-surface-400 hover:text-surface-600 hover:bg-surface-100 rounded-lg transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-5">
          {/* Status changer */}
          <div>
            <label className="text-xs font-medium text-surface-500 uppercase tracking-wide mb-2 block">Status</label>
            <div className="flex items-center gap-2 flex-wrap">
              {statusOptions.map(status => (
                <button
                  key={status}
                  onClick={() => handleStatusChange(status)}
                  className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                    task.status === status
                      ? 'bg-primary-100 border-primary-300 text-primary-700 font-medium'
                      : 'bg-white border-surface-200 text-surface-600 hover:bg-surface-50'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Details */}
          {task.details && (
            <div>
              <label className="text-xs font-medium text-surface-500 uppercase tracking-wide mb-2 block">Details</label>
              <div className="text-sm text-surface-700 bg-surface-50 rounded-lg p-3 whitespace-pre-wrap">
                {task.details}
              </div>
            </div>
          )}

          {/* Info grid */}
          <div className="grid grid-cols-2 gap-4">
            {/* Due date */}
            {task.due && dueInfo && (
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-surface-400 shrink-0" />
                <div>
                  <div className="text-xs text-surface-400">Due</div>
                  <div className={`text-sm font-medium ${
                    dueInfo.isOverdue ? 'text-red-600' :
                    dueInfo.isToday ? 'text-amber-600' : 'text-surface-700'
                  }`}>
                    {task.due} ({dueInfo.text})
                  </div>
                </div>
              </div>
            )}

            {/* Scheduled */}
            {task.scheduled && (
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-surface-400 shrink-0" />
                <div>
                  <div className="text-xs text-surface-400">Scheduled</div>
                  <div className="text-sm text-surface-700">{task.scheduled}</div>
                </div>
              </div>
            )}

            {/* Time estimate */}
            {task.timeEstimate && (
              <div className="flex items-center gap-2">
                <Timer size={14} className="text-surface-400 shrink-0" />
                <div>
                  <div className="text-xs text-surface-400">Estimate</div>
                  <div className="text-sm text-surface-700">{formatTimeEstimate(task.timeEstimate)}</div>
                </div>
              </div>
            )}

            {/* Recurrence */}
            {task.recurrence && (
              <div className="flex items-center gap-2">
                <RotateCw size={14} className="text-surface-400 shrink-0" />
                <div>
                  <div className="text-xs text-surface-400">Recurrence</div>
                  <div className="text-sm text-surface-700">{task.recurrence}</div>
                </div>
              </div>
            )}

            {/* Created */}
            {task.dateCreated && (
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-surface-400 shrink-0" />
                <div>
                  <div className="text-xs text-surface-400">Created</div>
                  <div className="text-sm text-surface-700">{task.dateCreated}</div>
                </div>
              </div>
            )}

            {/* Modified */}
            {task.dateModified && (
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-surface-400 shrink-0" />
                <div>
                  <div className="text-xs text-surface-400">Modified</div>
                  <div className="text-sm text-surface-700">{task.dateModified}</div>
                </div>
              </div>
            )}
          </div>

          {/* Projects */}
          {task.projects.length > 0 && (
            <div>
              <label className="text-xs font-medium text-surface-500 uppercase tracking-wide mb-2 block">Projects</label>
              <div className="flex flex-wrap gap-2">
                {task.projects.map(project => (
                  <span key={project} className="inline-flex items-center gap-1.5 px-2.5 py-1 text-sm bg-purple-50 text-purple-700 rounded-lg border border-purple-200">
                    <FolderOpen size={13} />
                    {cleanProjectName(project)}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Contexts */}
          {task.contexts.length > 0 && (
            <div>
              <label className="text-xs font-medium text-surface-500 uppercase tracking-wide mb-2 block">Contexts</label>
              <div className="flex flex-wrap gap-2">
                {task.contexts.map(context => (
                  <span key={context} className="inline-flex items-center gap-1.5 px-2.5 py-1 text-sm bg-teal-50 text-teal-700 rounded-lg border border-teal-200">
                    <MapPin size={13} />
                    {context}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          {task.tags.length > 0 && (
            <div>
              <label className="text-xs font-medium text-surface-500 uppercase tracking-wide mb-2 block">Tags</label>
              <div className="flex flex-wrap gap-1.5">
                {task.tags.map(tag => (
                  <span key={tag} className="inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-surface-100 text-surface-600 rounded-full">
                    <Tag size={10} />
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Dependencies */}
          {task.blockedBy && task.blockedBy.length > 0 && (
            <div>
              <label className="text-xs font-medium text-surface-500 uppercase tracking-wide mb-2 block">Blocked By</label>
              <div className="space-y-1">
                {task.blockedBy.map((dep, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-surface-600 bg-red-50 px-3 py-2 rounded-lg">
                    <ExternalLink size={12} className="text-red-400" />
                    <span>{dep.uid}</span>
                    <span className="text-xs text-surface-400">({dep.reltype})</span>
                    {dep.gap && <span className="text-xs text-surface-400">gap: {dep.gap}</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* File path */}
          <div className="pt-2 border-t border-surface-100">
            <div className="text-xs text-surface-400 font-mono">{task.path}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
