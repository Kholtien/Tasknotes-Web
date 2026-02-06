import { useTaskContext } from '../context/TaskContext';
import type { Task } from '../types/task';
import {
  getPriorityColor, getStatusColor, formatPriority,
  formatDueDate, formatTimeEstimate, cleanProjectName,
} from '../utils/taskHelpers';
import {
  Circle, Clock, Ban, CheckCircle2, Calendar,
  Timer, FolderOpen, MapPin, RotateCw,
} from 'lucide-react';

interface TaskCardProps {
  task: Task;
  compact?: boolean;
}

function StatusIcon({ status, size = 16 }: { status: string; size?: number }) {
  switch (status) {
    case 'todo': return <Circle size={size} className="text-slate-400" />;
    case 'in-progress': return <Clock size={size} className="text-blue-500" />;
    case 'blocked': return <Ban size={size} className="text-red-500" />;
    case 'done': return <CheckCircle2 size={size} className="text-green-500" />;
    default: return <Circle size={size} className="text-gray-400" />;
  }
}

export function TaskCard({ task, compact = false }: TaskCardProps) {
  const { selectTask, updateTask } = useTaskContext();

  const dueInfo = task.due ? formatDueDate(task.due) : null;

  function handleStatusToggle(e: React.MouseEvent) {
    e.stopPropagation();
    const newStatus = task.status === 'done' ? 'todo' : 'done';
    updateTask(task.path, { status: newStatus });
  }

  if (compact) {
    return (
      <div
        onClick={() => selectTask(task)}
        className="flex items-center gap-2 px-3 py-2 bg-white rounded-lg border border-surface-200 hover:border-primary-300 hover:shadow-sm cursor-pointer transition-all group"
      >
        <button onClick={handleStatusToggle} className="shrink-0">
          <StatusIcon status={task.status} size={16} />
        </button>
        <span className={`text-sm truncate flex-1 ${task.status === 'done' ? 'line-through text-surface-400' : 'text-surface-800'}`}>
          {task.title}
        </span>
        {dueInfo && (
          <span className={`text-xs shrink-0 ${dueInfo.isOverdue ? 'text-red-500 font-medium' : dueInfo.isToday ? 'text-amber-600' : 'text-surface-400'}`}>
            {dueInfo.text}
          </span>
        )}
        <span className={`w-2 h-2 rounded-full shrink-0 ${
          task.priority.includes('urgent') || task.priority.startsWith('1') ? 'bg-red-500' :
          task.priority.includes('high') || task.priority.startsWith('2') ? 'bg-orange-500' :
          task.priority.includes('medium') || task.priority.startsWith('3') ? 'bg-yellow-500' :
          'bg-gray-300'
        }`} />
      </div>
    );
  }

  return (
    <div
      onClick={() => selectTask(task)}
      className="bg-white rounded-lg border border-surface-200 hover:border-primary-300 hover:shadow-md cursor-pointer transition-all group p-4"
    >
      {/* Top row: status + title */}
      <div className="flex items-start gap-3">
        <button onClick={handleStatusToggle} className="shrink-0 mt-0.5">
          <StatusIcon status={task.status} size={18} />
        </button>
        <div className="flex-1 min-w-0">
          <h3 className={`text-sm font-medium leading-snug ${task.status === 'done' ? 'line-through text-surface-400' : 'text-surface-900'}`}>
            {task.title}
          </h3>
          {task.details && (
            <p className="text-xs text-surface-400 mt-1 line-clamp-2">{task.details}</p>
          )}
        </div>
      </div>

      {/* Meta row */}
      <div className="flex items-center gap-2 mt-3 flex-wrap">
        {/* Priority badge */}
        <span className={`inline-flex items-center px-1.5 py-0.5 text-xs font-medium rounded border ${getPriorityColor(task.priority)}`}>
          {formatPriority(task.priority)}
        </span>

        {/* Status badge */}
        <span className={`inline-flex items-center px-1.5 py-0.5 text-xs font-medium rounded border ${getStatusColor(task.status)}`}>
          {task.status}
        </span>

        {/* Due date */}
        {dueInfo && (
          <span className={`inline-flex items-center gap-1 text-xs ${
            dueInfo.isOverdue ? 'text-red-600 font-medium' :
            dueInfo.isToday ? 'text-amber-600 font-medium' :
            dueInfo.isSoon ? 'text-blue-600' : 'text-surface-500'
          }`}>
            <Calendar size={11} />
            {dueInfo.text}
          </span>
        )}

        {/* Time estimate */}
        {task.timeEstimate && (
          <span className="inline-flex items-center gap-1 text-xs text-surface-400">
            <Timer size={11} />
            {formatTimeEstimate(task.timeEstimate)}
          </span>
        )}

        {/* Recurrence */}
        {task.recurrence && (
          <span className="inline-flex items-center gap-1 text-xs text-surface-400">
            <RotateCw size={11} />
            Recurring
          </span>
        )}
      </div>

      {/* Projects & Contexts */}
      {(task.projects.length > 0 || task.contexts.length > 0) && (
        <div className="flex items-center gap-1.5 mt-2 flex-wrap">
          {task.projects.map(project => (
            <span key={project} className="inline-flex items-center gap-1 px-1.5 py-0.5 text-xs bg-purple-50 text-purple-600 rounded">
              <FolderOpen size={10} />
              {cleanProjectName(project)}
            </span>
          ))}
          {task.contexts.map(context => (
            <span key={context} className="inline-flex items-center gap-1 px-1.5 py-0.5 text-xs bg-teal-50 text-teal-600 rounded">
              <MapPin size={10} />
              {context}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
