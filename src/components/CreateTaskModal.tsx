import { useState } from 'react';
import { useTaskContext } from '../context/TaskContext';
import { X, Plus } from 'lucide-react';
import type { TaskCreateRequest } from '../types/task';

interface CreateTaskModalProps {
  onClose: () => void;
}

export function CreateTaskModal({ onClose }: CreateTaskModalProps) {
  const { state, createTask } = useTaskContext();

  const [form, setForm] = useState<TaskCreateRequest>({
    title: '',
    status: 'todo',
    priority: '4-normal',
    due: '',
    scheduled: '',
    tags: [],
    projects: [],
    contexts: [],
    timeEstimate: undefined,
    details: '',
  });

  const [tagInput, setTagInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const statusOptions = state.metadata.statuses.length > 0
    ? state.metadata.statuses
    : ['todo', 'in-progress', 'blocked', 'done'];

  const priorityOptions = state.metadata.priorities.length > 0
    ? state.metadata.priorities
    : ['1-urgent', '2-high', '3-medium', '4-normal', '5-low'];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return;

    setIsSubmitting(true);
    try {
      await createTask({
        ...form,
        title: form.title.trim(),
        due: form.due || undefined,
        scheduled: form.scheduled || undefined,
        timeEstimate: form.timeEstimate || undefined,
        details: form.details || undefined,
      });
      onClose();
    } catch (err) {
      console.error('Failed to create task:', err);
    } finally {
      setIsSubmitting(false);
    }
  }

  function addTag() {
    const tag = tagInput.trim();
    if (tag && !form.tags?.includes(tag)) {
      setForm(f => ({ ...f, tags: [...(f.tags || []), tag] }));
      setTagInput('');
    }
  }

  function removeTag(tag: string) {
    setForm(f => ({ ...f, tags: f.tags?.filter(t => t !== tag) }));
  }

  function toggleProject(project: string) {
    const wikiLink = `[[${project}]]`;
    setForm(f => {
      const current = f.projects || [];
      return {
        ...f,
        projects: current.includes(wikiLink)
          ? current.filter(p => p !== wikiLink)
          : [...current, wikiLink],
      };
    });
  }

  function toggleContext(context: string) {
    setForm(f => {
      const current = f.contexts || [];
      return {
        ...f,
        contexts: current.includes(context)
          ? current.filter(c => c !== context)
          : [...current, context],
      };
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-xl max-h-[85vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-surface-200 px-6 py-4 rounded-t-xl flex items-center justify-between">
          <h2 className="text-lg font-semibold text-surface-900">New Task</h2>
          <button onClick={onClose} className="p-2 text-surface-400 hover:text-surface-600 hover:bg-surface-100 rounded-lg">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Title */}
          <div>
            <label className="text-sm font-medium text-surface-700 mb-1 block">Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="What needs to be done?"
              className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              autoFocus
            />
          </div>

          {/* Status & Priority row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-surface-700 mb-1 block">Status</label>
              <select
                value={form.status}
                onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-surface-700 mb-1 block">Priority</label>
              <select
                value={form.priority}
                onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
                className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {priorityOptions.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>

          {/* Due & Scheduled row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-surface-700 mb-1 block">Due Date</label>
              <input
                type="date"
                value={form.due || ''}
                onChange={e => setForm(f => ({ ...f, due: e.target.value }))}
                className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-surface-700 mb-1 block">Scheduled</label>
              <input
                type="date"
                value={form.scheduled || ''}
                onChange={e => setForm(f => ({ ...f, scheduled: e.target.value }))}
                className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          {/* Time estimate */}
          <div>
            <label className="text-sm font-medium text-surface-700 mb-1 block">Time Estimate (minutes)</label>
            <input
              type="number"
              value={form.timeEstimate || ''}
              onChange={e => setForm(f => ({ ...f, timeEstimate: e.target.value ? parseInt(e.target.value) : undefined }))}
              placeholder="60"
              min={0}
              className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Projects */}
          {state.metadata.projects.length > 0 && (
            <div>
              <label className="text-sm font-medium text-surface-700 mb-1 block">Projects</label>
              <div className="flex flex-wrap gap-1.5">
                {state.metadata.projects.map(project => (
                  <button
                    key={project}
                    type="button"
                    onClick={() => toggleProject(project)}
                    className={`px-2.5 py-1 text-xs rounded-lg border transition-colors ${
                      form.projects?.includes(`[[${project}]]`)
                        ? 'bg-purple-100 border-purple-300 text-purple-700'
                        : 'bg-white border-surface-200 text-surface-600 hover:bg-surface-50'
                    }`}
                  >
                    {project}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Contexts */}
          {state.metadata.contexts.length > 0 && (
            <div>
              <label className="text-sm font-medium text-surface-700 mb-1 block">Contexts</label>
              <div className="flex flex-wrap gap-1.5">
                {state.metadata.contexts.map(context => (
                  <button
                    key={context}
                    type="button"
                    onClick={() => toggleContext(context)}
                    className={`px-2.5 py-1 text-xs rounded-lg border transition-colors ${
                      form.contexts?.includes(context)
                        ? 'bg-teal-100 border-teal-300 text-teal-700'
                        : 'bg-white border-surface-200 text-surface-600 hover:bg-surface-50'
                    }`}
                  >
                    {context}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          <div>
            <label className="text-sm font-medium text-surface-700 mb-1 block">Tags</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                placeholder="Add a tag..."
                className="flex-1 px-3 py-2 border border-surface-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <button
                type="button"
                onClick={addTag}
                className="p-2 text-surface-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg"
              >
                <Plus size={16} />
              </button>
            </div>
            {form.tags && form.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {form.tags.map(tag => (
                  <span key={tag} className="inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-surface-100 text-surface-600 rounded-full">
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)} className="hover:text-red-500">
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <label className="text-sm font-medium text-surface-700 mb-1 block">Details</label>
            <textarea
              value={form.details || ''}
              onChange={e => setForm(f => ({ ...f, details: e.target.value }))}
              placeholder="Additional notes..."
              rows={3}
              className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            />
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm border border-surface-200 rounded-lg text-surface-600 hover:bg-surface-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!form.title.trim() || isSubmitting}
              className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Creating...' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
