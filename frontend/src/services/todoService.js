import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Extract a user-friendly error message from an Axios error.
 */
const getErrorMessage = (error) => {
  return (
    error.response?.data?.message ||
    error.message ||
    'An unexpected error occurred'
  );
};

export const fetchTodos = async (params = {}) => {
  try {
    const { data } = await api.get('/todos', { params });
    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};

export const createTodo = async (payload) => {
  try {
    const { data } = await api.post('/todos', payload);
    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};

export const updateTodo = async (id, payload) => {
  try {
    const { data } = await api.put(`/todos/${id}`, payload);
    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};

export const deleteTodo = async (id) => {
  try {
    const { data } = await api.delete(`/todos/${id}`);
    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};

export const clearCompletedTodos = async () => {
  try {
    const { data } = await api.delete('/todos/completed');
    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};

