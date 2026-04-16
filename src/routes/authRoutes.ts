import { Router } from 'express';
import { register, login, getProfile } from '../controllers/authController.js';
import { validateRegister } from '../validators/authValidator.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', validateRegister, register);
router.post('/login', login);
router.get('/profile', authMiddleware, getProfile);

export default router;