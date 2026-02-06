import { createContext, useContext, useReducer, useCallback, useEffect, type ReactNode } from 'react';
import type { Task, TaskCreateRequest, TaskMetadata, TaskStats, FilterState, ViewMode } from '../types/task';
import { TaskNotesClient } from '../api/client';
import { MOCK_TASKS, MOCK_METADATA, MOCK_STATS } from '../api/mockData';

interface TaskState {
  tasks: Task[];
  metadata: TaskMetadata;
  stats: TaskStats;
  filters: FilterState;
  viewMode: ViewMode;
  selectedTask: Task | null;
  isLoading: boolean;
  error: string | null;
  isConnected: boolean;
  isDemoMode: boolean;
  apiUrl: string;
  apiToken: string;
}

type TaskAction =
  | { type: 'SET_TASKS'; tasks: Task[] }
  | { type: 'SET_METADATA'; metadata: TaskMetadata }
  | { type: 'SET_STATS'; stats: TaskStats }
  | { type: 'SET_FILTERS'; filters: Partial<FilterState> }
  | { type: 'SET_VIEW_MODE'; mode: ViewMode }
  | { type: 'SELECT_TASK'; task: Task | null }
  | { type: 'SET_LOADING'; loading: boolean }
  | { type: 'SET_ERROR'; error: string | null }
  | { type: 'SET_CONNECTED'; connected: boolean }
  | { type: 'SET_DEMO_MODE'; demo: boolean }
  | { type: 'ADD_TASK'; task: Task }
  | { type: 'UPDATE_TASK'; path: string; updates: Partial<Task> }
  | { type: 'DELETE_TASK'; path: string }
  | { type: 'SET_API_CONFIG'; url: string; token: string };

const defaultFilters: FilterState = {
  status: [],
  priority: [],
  project: [],
  context: [],
  search: '',
  showCompleted: false,
  overdue: null,
};

const initialState: TaskState = {
  tasks: [],
  metadata: { tags: [], projects: [], statuses: [], priorities: [], contexts: [] },
  stats: { total: 0, completed: 0, active: 0, overdue: 0, archived: 0, withTimeTracking: 0 },
  filters: defaultFilters,
  viewMode: 'list',
  selectedTask: null,
  isLoading: false,
  error: null,
  isConnected: false,
  isDemoMode: true,
  apiUrl: localStorage.getItem('tasknotes_api_url') || 'http://localhost:8080/api',
  apiToken: localStorage.getItem('tasknotes_api_token') || '',
};

function taskReducer(state: TaskState, action: TaskAction): TaskState {
  switch (action.type) {
    case 'SET_TASKS':
      return { ...state, tasks: action.tasks };
    case 'SET_METADATA':
      return { ...state, metadata: action.metadata };
    case 'SET_STATS':
      return { ...state, stats: action.stats };
    case 'SET_FILTERS':
      return { ...state, filters: { ...state.filters, ...action.filters } };
    case 'SET_VIEW_MODE':
      return { ...state, viewMode: action.mode };
    case 'SELECT_TASK':
      return { ...state, selectedTask: action.task };
    case 'SET_LOADING':
      return { ...state, isLoading: action.loading };
    case 'SET_ERROR':
      return { ...state, error: action.error };
    case 'SET_CONNECTED':
      return { ...state, isConnected: action.connected };
    case 'SET_DEMO_MODE':
      return { ...state, isDemoMode: action.demo };
    case 'ADD_TASK':
      return { ...state, tasks: [action.task, ...state.tasks] };
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.path === action.path ? { ...t, ...action.updates } : t
        ),
        selectedTask: state.selectedTask?.path === action.path
          ? { ...state.selectedTask, ...action.updates }
          : state.selectedTask,
      };
    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter(t => t.path !== action.path),
        selectedTask: state.selectedTask?.path === action.path ? null : state.selectedTask,
      };
    case 'SET_API_CONFIG':
      return { ...state, apiUrl: action.url, apiToken: action.token };
    default:
      return state;
  }
}

interface TaskContextType {
  state: TaskState;
  loadTasks: () => Promise<void>;
  createTask: (task: TaskCreateRequest) => Promise<void>;
  updateTask: (path: string, updates: Partial<TaskCreateRequest>) => Promise<void>;
  deleteTask: (path: string) => Promise<void>;
  setFilters: (filters: Partial<FilterState>) => void;
  setViewMode: (mode: ViewMode) => void;
  selectTask: (task: Task | null) => void;
  setApiConfig: (url: string, token: string) => void;
  connectToApi: () => Promise<boolean>;
  enableDemoMode: () => void;
  filteredTasks: Task[];
}

const TaskContext = createContext<TaskContextType | null>(null);

export function TaskProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(taskReducer, initialState);

  const getClient = useCallback(() => {
    return new TaskNotesClient(state.apiUrl, state.apiToken);
  }, [state.apiUrl, state.apiToken]);

  const loadTasks = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', loading: true });
    dispatch({ type: 'SET_ERROR', error: null });

    try {
      if (state.isDemoMode) {
        dispatch({ type: 'SET_TASKS', tasks: MOCK_TASKS });
        dispatch({ type: 'SET_METADATA', metadata: MOCK_METADATA });
        dispatch({ type: 'SET_STATS', stats: MOCK_STATS });
      } else {
        const client = getClient();
        const [tasksRes, metadata, stats] = await Promise.all([
          client.getTasks(),
          client.getMetadata(),
          client.getStats(),
        ]);
        dispatch({ type: 'SET_TASKS', tasks: tasksRes.tasks });
        dispatch({ type: 'SET_METADATA', metadata });
        dispatch({ type: 'SET_STATS', stats });
      }
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: err instanceof Error ? err.message : 'Failed to load tasks' });
    } finally {
      dispatch({ type: 'SET_LOADING', loading: false });
    }
  }, [state.isDemoMode, getClient]);

  const createTask = useCallback(async (task: TaskCreateRequest) => {
    if (state.isDemoMode) {
      const newTask: Task = {
        path: `TaskNotes/Tasks/${task.title}.md`,
        title: task.title,
        status: task.status || 'todo',
        priority: task.priority || '4-normal',
        due: task.due,
        scheduled: task.scheduled,
        tags: task.tags || ['task'],
        projects: task.projects || [],
        contexts: task.contexts || [],
        timeEstimate: task.timeEstimate,
        details: task.details,
        dateCreated: new Date().toISOString().split('T')[0],
        dateModified: new Date().toISOString().split('T')[0],
      };
      dispatch({ type: 'ADD_TASK', task: newTask });
    } else {
      const client = getClient();
      const newTask = await client.createTask(task);
      dispatch({ type: 'ADD_TASK', task: newTask });
    }
  }, [state.isDemoMode, getClient]);

  const updateTask = useCallback(async (path: string, updates: Partial<TaskCreateRequest>) => {
    if (state.isDemoMode) {
      dispatch({ type: 'UPDATE_TASK', path, updates: { ...updates, dateModified: new Date().toISOString().split('T')[0] } });
    } else {
      const client = getClient();
      const updated = await client.updateTask(path, updates);
      dispatch({ type: 'UPDATE_TASK', path, updates: updated });
    }
  }, [state.isDemoMode, getClient]);

  const deleteTask = useCallback(async (path: string) => {
    if (state.isDemoMode) {
      dispatch({ type: 'DELETE_TASK', path });
    } else {
      const client = getClient();
      await client.deleteTask(path);
      dispatch({ type: 'DELETE_TASK', path });
    }
  }, [state.isDemoMode, getClient]);

  const setFilters = useCallback((filters: Partial<FilterState>) => {
    dispatch({ type: 'SET_FILTERS', filters });
  }, []);

  const setViewMode = useCallback((mode: ViewMode) => {
    dispatch({ type: 'SET_VIEW_MODE', mode });
  }, []);

  const selectTask = useCallback((task: Task | null) => {
    dispatch({ type: 'SELECT_TASK', task });
  }, []);

  const setApiConfig = useCallback((url: string, token: string) => {
    localStorage.setItem('tasknotes_api_url', url);
    localStorage.setItem('tasknotes_api_token', token);
    dispatch({ type: 'SET_API_CONFIG', url, token });
  }, []);

  const connectToApi = useCallback(async (): Promise<boolean> => {
    const client = getClient();
    const connected = await client.testConnection();
    dispatch({ type: 'SET_CONNECTED', connected });
    if (connected) {
      dispatch({ type: 'SET_DEMO_MODE', demo: false });
    }
    return connected;
  }, [getClient]);

  const enableDemoMode = useCallback(() => {
    dispatch({ type: 'SET_DEMO_MODE', demo: true });
    dispatch({ type: 'SET_CONNECTED', connected: false });
  }, []);

  const filteredTasks = state.tasks.filter(task => {
    if (!state.filters.showCompleted && task.status === 'done') return false;
    if (state.filters.status.length > 0 && !state.filters.status.includes(task.status)) return false;
    if (state.filters.priority.length > 0 && !state.filters.priority.includes(task.priority)) return false;
    if (state.filters.project.length > 0) {
      const taskProjects = task.projects.map(p => p.replace(/\[\[|\]\]/g, ''));
      if (!state.filters.project.some(p => taskProjects.includes(p))) return false;
    }
    if (state.filters.context.length > 0 && !state.filters.context.some(c => task.contexts.includes(c))) return false;
    if (state.filters.search) {
      const search = state.filters.search.toLowerCase();
      if (!task.title.toLowerCase().includes(search) &&
          !task.details?.toLowerCase().includes(search) &&
          !task.tags.some(t => t.toLowerCase().includes(search))) {
        return false;
      }
    }
    if (state.filters.overdue === true) {
      if (!task.due || new Date(task.due) >= new Date() || task.status === 'done') return false;
    }
    return true;
  });

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  return (
    <TaskContext.Provider value={{
      state,
      loadTasks,
      createTask,
      updateTask,
      deleteTask,
      setFilters,
      setViewMode,
      selectTask,
      setApiConfig,
      connectToApi,
      enableDemoMode,
      filteredTasks,
    }}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTaskContext() {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTaskContext must be used within a TaskProvider');
  }
  return context;
}
