import type { Task, TaskCreateRequest, TasksResponse, TaskMetadata, TaskStats } from '../types/task';

export class TaskNotesClient {
  private baseUrl: string;
  private token: string;

  constructor(baseUrl: string = '/api', token: string = '') {
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.token = token;
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.text().catch(() => response.statusText);
      throw new Error(`API error ${response.status}: ${error}`);
    }

    return response.json();
  }

  async getTasks(params?: {
    completed?: boolean;
    archived?: boolean;
    priority?: string;
    overdue?: boolean;
    status?: string;
  }): Promise<TasksResponse> {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.set(key, String(value));
        }
      });
    }
    const query = searchParams.toString();
    return this.request<TasksResponse>(`/tasks${query ? `?${query}` : ''}`);
  }

  async createTask(task: TaskCreateRequest): Promise<Task> {
    return this.request<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(task),
    });
  }

  async updateTask(path: string, updates: Partial<TaskCreateRequest>): Promise<Task> {
    return this.request<Task>(`/tasks/${encodeURIComponent(path)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  async deleteTask(path: string): Promise<void> {
    await this.request<void>(`/tasks/${encodeURIComponent(path)}`, {
      method: 'DELETE',
    });
  }

  async getMetadata(): Promise<TaskMetadata> {
    return this.request<TaskMetadata>('/metadata');
  }

  async getStats(): Promise<TaskStats> {
    return this.request<TaskStats>('/stats');
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.getStats();
      return true;
    } catch {
      return false;
    }
  }
}
