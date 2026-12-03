import mongoose from 'mongoose';
import Todo from '../models/Todo.js';

/**
 * @desc    Get all todos with optional status, priority, and search filters
 * @route   GET /api/todos
 * @access  Public
 */
export const getTodos = async (req, res, next) => {
  try {
    const { status, priority, search } = req.query;
    const filter = {};

    if (status === 'completed') {
      filter.completed = true;
    } else if (status === 'active') {
      filter.completed = false;
    }

    if (priority && ['low', 'medium', 'high'].includes(priority)) {
      filter.priority = priority;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    const todos = await Todo.find(filter).sort({ createdAt: -1 });
    res.status(200).json(todos);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single todo by ID
 * @route   GET /api/todos/:id
 * @access  Public
 */
export const getTodoById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      throw new Error('Invalid todo ID');
    }

    const todo = await Todo.findById(id);
    if (!todo) {
      res.status(404);
      throw new Error('Todo not found');
    }

    res.status(200).json(todo);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new todo
 * @route   POST /api/todos
 * @access  Public
 */
export const createTodo = async (req, res, next) => {
  try {
    const { title, description, priority, dueDate } = req.body;

    if (!title || !title.trim()) {
      res.status(400);
      throw new Error('Todo title is required');
    }

    const todo = await Todo.create({
      title: title.trim(),
      description: description ? description.trim() : '',
      priority: priority || 'medium',
      dueDate: dueDate || null,
    });

    res.status(201).json(todo);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a todo
 * @route   PUT /api/todos/:id
 * @access  Public
 */
export const updateTodo = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      throw new Error('Invalid todo ID');
    }

    const existing = await Todo.findById(id);
    if (!existing) {
      res.status(404);
      throw new Error('Todo not found');
    }

    const { title, description, completed, priority, dueDate } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        res.status(400);
        throw new Error('Todo title cannot be empty');
      }
      existing.title = title.trim();
    }

    if (description !== undefined) {
      existing.description = description.trim();
    }

    if (completed !== undefined) {
      existing.completed = Boolean(completed);
    }

    if (priority !== undefined) {
      existing.priority = priority;
    }

    if (dueDate !== undefined) {
      existing.dueDate = dueDate || null;
    }

    const updated = await existing.save();
    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a todo
 * @route   DELETE /api/todos/:id
 * @access  Public
 */
export const deleteTodo = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      throw new Error('Invalid todo ID');
    }

    const todo = await Todo.findByIdAndDelete(id);
    if (!todo) {
      res.status(404);
      throw new Error('Todo not found');
    }

    res.status(200).json({ message: 'Todo deleted', id });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete all completed todos
 * @route   DELETE /api/todos/completed
 * @access  Public
 */
export const clearCompleted = async (req, res, next) => {
  try {
    const result = await Todo.deleteMany({ completed: true });
    res.status(200).json({
      message: 'Completed todos cleared',
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    next(error);
  }
};

