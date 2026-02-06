import { useState } from 'react';
import { useTaskContext } from '../context/TaskContext';
import { TaskCard } from './TaskCard';
import { sortTasks } from '../utils/taskHelpers';
import { ArrowUpDown, LayoutList } from 'lucide-react';

export function TaskListView() {
  const { filteredTasks } = useTaskContext();
  const [sortBy, setSortBy] = useState('priority');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const sorted = sortTasks(filteredTasks, sortBy, sortDir);

  const sortOptions = [
    { value: 'priority', label: 'Priority' },
    { value: 'due', label: 'Due Date' },
    { value: 'title', label: 'Title' },
    { value: 'status', label: 'Status' },
    { value: 'modified', label: 'Modified' },
  ];

  function handleSort(value: string) {
    if (value === sortBy) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(value);
      setSortDir('asc');
    }
  }

  if (filteredTasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-surface-400">
        <LayoutList size={48} className="mb-4 opacity-50" />
        <p className="text-lg font-medium">No tasks found</p>
        <p className="text-sm mt-1">Try adjusting your filters or create a new task</p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6">
      {/* Sort controls */}
      <div className="flex items-center gap-2 mb-4">
        <ArrowUpDown size={14} className="text-surface-400" />
        <span className="text-xs text-surface-400">Sort:</span>
        {sortOptions.map(opt => (
          <button
            key={opt.value}
            onClick={() => handleSort(opt.value)}
            className={`px-2 py-1 text-xs rounded-md transition-colors ${
              sortBy === opt.value
                ? 'bg-primary-100 text-primary-700 font-medium'
                : 'text-surface-500 hover:bg-surface-100'
            }`}
          >
            {opt.label}
            {sortBy === opt.value && (
              <span className="ml-1">{sortDir === 'asc' ? '\u2191' : '\u2193'}</span>
            )}
          </button>
        ))}
        <span className="ml-auto text-xs text-surface-400">{filteredTasks.length} tasks</span>
      </div>

      {/* Task list */}
      <div className="space-y-2">
        {sorted.map(task => (
          <TaskCard key={task.path} task={task} />
        ))}
      </div>
    </div>
  );
}
