import { useTaskContext } from '../context/TaskContext';
import { TaskCard } from './TaskCard';
import { sortTasks } from '../utils/taskHelpers';
import { Circle, Clock, Ban, CheckCircle2 } from 'lucide-react';

const COLUMNS = [
  { status: 'todo', label: 'To Do', icon: Circle, color: 'border-slate-300', headerBg: 'bg-slate-50', dotColor: 'bg-slate-400' },
  { status: 'in-progress', label: 'In Progress', icon: Clock, color: 'border-blue-300', headerBg: 'bg-blue-50', dotColor: 'bg-blue-500' },
  { status: 'blocked', label: 'Blocked', icon: Ban, color: 'border-red-300', headerBg: 'bg-red-50', dotColor: 'bg-red-500' },
  { status: 'done', label: 'Done', icon: CheckCircle2, color: 'border-green-300', headerBg: 'bg-green-50', dotColor: 'bg-green-500' },
];

export function KanbanView() {
  const { filteredTasks, state, updateTask } = useTaskContext();

  // Also show done column if showCompleted, otherwise filter it
  const visibleColumns = state.filters.showCompleted
    ? COLUMNS
    : COLUMNS.filter(c => c.status !== 'done');

  function handleDrop(e: React.DragEvent, targetStatus: string) {
    e.preventDefault();
    const taskPath = e.dataTransfer.getData('text/plain');
    if (taskPath) {
      updateTask(taskPath, { status: targetStatus });
    }
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
  }

  function handleDragStart(e: React.DragEvent, taskPath: string) {
    e.dataTransfer.setData('text/plain', taskPath);
  }

  return (
    <div className="p-4 sm:p-6 overflow-x-auto">
      <div className="flex gap-4 min-w-max">
        {visibleColumns.map(column => {
          const columnTasks = sortTasks(
            filteredTasks.filter(t => t.status === column.status),
            'priority'
          );
          const Icon = column.icon;

          return (
            <div
              key={column.status}
              className={`w-80 shrink-0 bg-surface-50 rounded-xl border-t-2 ${column.color}`}
              onDrop={e => handleDrop(e, column.status)}
              onDragOver={handleDragOver}
            >
              {/* Column header */}
              <div className={`flex items-center gap-2 px-4 py-3 ${column.headerBg} rounded-t-xl`}>
                <Icon size={16} className="text-surface-500" />
                <h3 className="text-sm font-semibold text-surface-700">{column.label}</h3>
                <span className="ml-auto text-xs font-medium text-surface-400 bg-white px-1.5 py-0.5 rounded-full">
                  {columnTasks.length}
                </span>
              </div>

              {/* Column body */}
              <div className="p-3 space-y-2 min-h-[200px]">
                {columnTasks.length === 0 && (
                  <div className="text-center py-8 text-surface-300 text-xs">
                    No tasks
                  </div>
                )}
                {columnTasks.map(task => (
                  <div
                    key={task.path}
                    draggable
                    onDragStart={e => handleDragStart(e, task.path)}
                    className="cursor-grab active:cursor-grabbing"
                  >
                    <TaskCard task={task} compact />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
