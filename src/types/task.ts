export interface TimeEntry {
  startTime: string;
  endTime: string;
  duration?: number;
  description?: string;
}

export interface TaskDependency {
  uid: string;
  reltype: 'FINISHTOSTART' | 'FINISHTOFINISH' | 'STARTTOSTART' | 'STARTTOFINISH';
  gap?: string;
}

export interface Task {
  path: string;
  title: string;
  status: string;
  priority: string;
  due?: string;
  scheduled?: string;
  tags: string[];
  projects: string[];
  contexts: string[];
  timeEstimate?: number;
  timeEntries?: TimeEntry[];
  recurrence?: string;
  complete_instances?: string[];
  blockedBy?: TaskDependency[];
  dateCreated?: string;
  dateModified?: string;
  details?: string;
}

export interface TaskCreateRequest {
  title: string;
  status?: string;
  priority?: string;
  due?: string;
  scheduled?: string;
  tags?: string[];
  projects?: string[];
  contexts?: string[];
  timeEstimate?: number;
  details?: string;
}

export interface TasksResponse {
  tasks: Task[];
  total: number;
}

export interface TaskMetadata {
  tags: string[];
  projects: string[];
  statuses: string[];
  priorities: string[];
  contexts: string[];
}

export interface TaskStats {
  total: number;
  completed: number;
  active: number;
  overdue: number;
  archived: number;
  withTimeTracking: number;
}

export type ViewMode = 'list' | 'kanban' | 'calendar';

export interface FilterState {
  status: string[];
  priority: string[];
  project: string[];
  context: string[];
  search: string;
  showCompleted: boolean;
  overdue: boolean | null;
}
