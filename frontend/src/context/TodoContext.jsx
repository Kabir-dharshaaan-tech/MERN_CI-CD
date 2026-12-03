import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  clearCompletedTodos,
  createTodo,
  deleteTodo,
  fetchTodos,
  updateTodo,
} from '../services/todoService';

export const TodoContext = createContext(null);

export function TodoProvider({ children }) {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const loadTodos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTodos();
      setTodos(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  const addTodo = useCallback(async (payload) => {
    setError(null);
    const created = await createTodo(payload);
    setTodos((prev) => [created, ...prev]);
    return created;
  }, []);

  const toggleTodo = useCallback(async (todo) => {
    setError(null);
    const updated = await updateTodo(todo._id, {
      completed: !todo.completed,
    });
    setTodos((prev) =>
      prev.map((item) => (item._id === todo._id ? updated : item))
    );
    return updated;
  }, []);

  const editTodo = useCallback(async (id, payload) => {
    setError(null);
    const updated = await updateTodo(id, payload);
    setTodos((prev) =>
      prev.map((item) => (item._id === id ? updated : item))
    );
    return updated;
  }, []);

  const removeTodo = useCallback(async (id) => {
    setError(null);
    await deleteTodo(id);
    setTodos((prev) => prev.filter((item) => item._id !== id));
  }, []);

  const clearCompleted = useCallback(async () => {
    setError(null);
    await clearCompletedTodos();
    setTodos((prev) => prev.filter((item) => !item.completed));
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const stats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter((t) => t.completed).length;
    return {
      total,
      completed,
      active: total - completed,
    };
  }, [todos]);

  const filteredTodos = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return todos.filter((todo) => {
      if (statusFilter === 'active' && todo.completed) return false;
      if (statusFilter === 'completed' && !todo.completed) return false;
      if (priorityFilter !== 'all' && todo.priority !== priorityFilter) {
        return false;
      }
      if (query) {
        const matchesTitle = todo.title.toLowerCase().includes(query);
        const matchesDesc = (todo.description || '')
          .toLowerCase()
          .includes(query);
        if (!matchesTitle && !matchesDesc) return false;
      }
      return true;
    });
  }, [todos, statusFilter, priorityFilter, searchQuery]);

  const value = useMemo(
    () => ({
      todos,
      filteredTodos,
      stats,
      loading,
      error,
      statusFilter,
      setStatusFilter,
      priorityFilter,
      setPriorityFilter,
      searchQuery,
      setSearchQuery,
      loadTodos,
      addTodo,
      toggleTodo,
      editTodo,
      removeTodo,
      clearCompleted,
      clearError,
    }),
    [
      todos,
      filteredTodos,
      stats,
      loading,
      error,
      statusFilter,
      priorityFilter,
      searchQuery,
      loadTodos,
      addTodo,
      toggleTodo,
      editTodo,
      removeTodo,
      clearCompleted,
      clearError,
    ]
  );

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
}

