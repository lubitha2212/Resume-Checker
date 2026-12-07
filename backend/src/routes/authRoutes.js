import { Router } from 'express';
import { body } from 'express-validator';
import { register, login, me } from '../controllers/authController.js';
import auth from '../middleware/auth.js';
const router = Router();
router.post('/register', [body('name').trim().notEmpty().withMessage('Name is required'), body('email').isEmail().withMessage('Enter a valid email'), body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')], register);
router.post('/login', login);
router.get('/me', auth, me);
export default router;
