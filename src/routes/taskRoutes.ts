import { Router } from 'express';
import { createTask, getTasks, updateTask, deleteTask, getTask } from '../controllers/taskController.js';
import { validateTask, validateUpdateTase } from '../validators/taskValidator.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = Router();

router.use(authMiddleware);

router.post('/', validateTask, createTask);
router.get('/', getTasks);
router.get('/:id', getTask);
router.patch('/:id', validateUpdateTase, updateTask);
router.delete('/:id', deleteTask);

export default router;