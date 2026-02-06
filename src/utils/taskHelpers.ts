import type { Task } from '../types/task';

export function getPriorityColor(priority: string): string {
  if (priority.includes('urgent') || priority.startsWith('1')) return 'text-red-600 bg-red-50 border-red-200';
  if (priority.includes('high') || priority.startsWith('2')) return 'text-orange-600 bg-orange-50 border-orange-200';
  if (priority.includes('medium') || priority.startsWith('3')) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
  if (priority.includes('normal') || priority.startsWith('4')) return 'text-blue-600 bg-blue-50 border-blue-200';
  if (priority.includes('low') || priority.startsWith('5')) return 'text-gray-500 bg-gray-50 border-gray-200';
  return 'text-gray-500 bg-gray-50 border-gray-200';
}

export function getPriorityDotColor(priority: string): string {
  if (priority.includes('urgent') || priority.startsWith('1')) return 'bg-red-500';
  if (priority.includes('high') || priority.startsWith('2')) return 'bg-orange-500';
  if (priority.includes('medium') || priority.startsWith('3')) return 'bg-yellow-500';
  if (priority.includes('normal') || priority.startsWith('4')) return 'bg-blue-500';
  if (priority.includes('low') || priority.startsWith('5')) return 'bg-gray-400';
  return 'bg-gray-400';
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'todo': return 'text-slate-600 bg-slate-50 border-slate-200';
    case 'in-progress': return 'text-blue-600 bg-blue-50 border-blue-200';
    case 'blocked': return 'text-red-600 bg-red-50 border-red-200';
    case 'done': return 'text-green-600 bg-green-50 border-green-200';
    default: return 'text-gray-600 bg-gray-50 border-gray-200';
  }
}

export function getStatusIcon(status: string): string {
  switch (status) {
    case 'todo': return 'circle';
    case 'in-progress': return 'clock';
    case 'blocked': return 'ban';
    case 'done': return 'check-circle';
    default: return 'circle';
  }
}

export function formatPriority(priority: string): string {
  return priority.replace(/^\d-/, '').charAt(0).toUpperCase() + priority.replace(/^\d-/, '').slice(1);
}

export function formatDueDate(due: string): { text: string; isOverdue: boolean; isToday: boolean; isSoon: boolean } {
  const dueDate = new Date(due + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.ceil((dueDate.getTime() - today.getTime()) / 86400000);

  if (diff < 0) return { text: `${Math.abs(diff)}d overdue`, isOverdue: true, isToday: false, isSoon: false };
  if (diff === 0) return { text: 'Today', isOverdue: false, isToday: true, isSoon: false };
  if (diff === 1) return { text: 'Tomorrow', isOverdue: false, isToday: false, isSoon: true };
  if (diff <= 7) return { text: `${diff} days`, isOverdue: false, isToday: false, isSoon: true };
  return {
    text: dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    isOverdue: false,
    isToday: false,
    isSoon: false,
  };
}

export function formatTimeEstimate(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

export function cleanProjectName(project: string): string {
  return project.replace(/\[\[|\]\]/g, '');
}

export function sortTasks(tasks: Task[], sortBy: string, sortDir: 'asc' | 'desc' = 'asc'): Task[] {
  const sorted = [...tasks].sort((a, b) => {
    switch (sortBy) {
      case 'priority': return a.priority.localeCompare(b.priority);
      case 'due': {
        if (!a.due && !b.due) return 0;
        if (!a.due) return 1;
        if (!b.due) return -1;
        return a.due.localeCompare(b.due);
      }
      case 'title': return a.title.localeCompare(b.title);
      case 'status': return a.status.localeCompare(b.status);
      case 'modified': {
        if (!a.dateModified && !b.dateModified) return 0;
        if (!a.dateModified) return 1;
        if (!b.dateModified) return -1;
        return b.dateModified.localeCompare(a.dateModified);
      }
      default: return 0;
    }
  });
  return sortDir === 'desc' ? sorted.reverse() : sorted;
}
