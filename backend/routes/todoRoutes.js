import express from 'express';
import {
  clearCompleted,
  createTodo,
  deleteTodo,
  getTodoById,
  getTodos,
  updateTodo,
} from '../controllers/todoController.js';

const router = express.Router();

router.route('/').get(getTodos).post(createTodo);
router.delete('/completed', clearCompleted);
router.route('/:id').get(getTodoById).put(updateTodo).delete(deleteTodo);

export default router;

