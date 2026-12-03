import { useState } from 'react';
import { Calendar, Check, Pencil, Trash2, X } from 'lucide-react';
import { useTodos } from '../hooks/useTodos';

const PRIORITY_BADGES = {
  high: 'bg-rose-50 text-rose-700 border-rose-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const formatDateLabel = (isoDate) => {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.slice(0, 10).split('-').map(Number);
  const localDate = new Date(year, month - 1, day);
  return localDate.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const isOverdue = (isoDate, completed) => {
  if (!isoDate || completed) return false;
  const todayStr = new Date().toISOString().slice(0, 10);
  return isoDate.slice(0, 10) < todayStr;
};

export default function TodoItem({ todo }) {
  const { toggleTodo, editTodo, removeTodo } = useTodos();
  const [isEditing, setIsEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [title, setTitle] = useState(todo.title);
  const [description, setDescription] = useState(todo.description || '');
  const [priority, setPriority] = useState(todo.priority || 'medium');
  const [dueDate, setDueDate] = useState(
    todo.dueDate ? todo.dueDate.slice(0, 10) : ''
  );
  const [editError, setEditError] = useState('');

  const handleToggle = async () => {
    setBusy(true);
    try {
      await toggleTodo(todo);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await removeTodo(todo._id);
    } finally {
      setBusy(false);
    }
  };

  const startEdit = () => {
    setTitle(todo.title);
    setDescription(todo.description || '');
    setPriority(todo.priority || 'medium');
    setDueDate(todo.dueDate ? todo.dueDate.slice(0, 10) : '');
    setEditError('');
    setIsEditing(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setEditError('Title cannot be empty.');
      return;
    }

    setBusy(true);
    setEditError('');
    try {
      await editTodo(todo._id, {
        title: trimmed,
        description: description.trim(),
        priority,
        dueDate: dueDate || null,
      });
      setIsEditing(false);
    } catch (err) {
      setEditError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (isEditing) {
    return (
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-indigo-200 bg-white p-4 shadow-sm ring-2 ring-indigo-500/10"
      >
        <div className="space-y-3">
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (editError) setEditError('');
            }}
            maxLength={200}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            autoFocus
          />
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Notes (optional)"
            maxLength={1000}
            className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          {editError && (
            <p className="text-xs font-medium text-rose-600">{editError}</p>
          )}
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              disabled={busy}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" />
              {busy ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      </form>
    );
  }

  const overdue = isOverdue(todo.dueDate, todo.completed);

  return (
    <div
      className={`group flex items-start gap-3.5 rounded-2xl border p-4 transition ${
        todo.completed
          ? 'border-slate-200/80 bg-slate-50/70'
          : 'border-slate-200 bg-white shadow-sm hover:border-slate-300'
      }`}
    >
      <button
        type="button"
        onClick={handleToggle}
        disabled={busy}
        aria-label={todo.completed ? 'Mark as incomplete' : 'Mark as complete'}
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
          todo.completed
            ? 'border-indigo-600 bg-indigo-600 text-white'
            : 'border-slate-300 bg-white hover:border-indigo-500'
        }`}
      >
        {todo.completed && <Check className="h-3.5 w-3.5 stroke-[2.75]" />}
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p
            className={`text-sm font-medium break-words ${
              todo.completed
                ? 'text-slate-400 line-through'
                : 'text-slate-900'
            }`}
          >
            {todo.title}
          </p>
          <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize ${
              PRIORITY_BADGES[todo.priority] || PRIORITY_BADGES.medium
            }`}
          >
            {todo.priority}
          </span>
        </div>

        {todo.description && (
          <p
            className={`mt-1 text-xs leading-relaxed break-words ${
              todo.completed ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            {todo.description}
          </p>
        )}

        {todo.dueDate && (
          <div
            className={`mt-2 inline-flex items-center gap-1 text-xs ${
              overdue ? 'font-medium text-rose-600' : 'text-slate-500'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>
              {overdue ? 'Overdue: ' : 'Due '}
              {formatDateLabel(todo.dueDate)}
            </span>
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
        <button
          type="button"
          onClick={startEdit}
          disabled={busy}
          aria-label="Edit task"
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600"
        >
          <Pencil className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={busy}
          aria-label="Delete task"
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

