import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { loginValidator } from '../validators/auth.validator';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/login', loginValidator, validate, authController.login);
router.get('/me', authenticate, authController.me);

export default router;
