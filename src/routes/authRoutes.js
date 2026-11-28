import express from 'express';
import * as controller from '../controllers/authController.js';
import { authenticate } from '../middlewares/auth.js';
import { validate } from '../middlewares/validation.js';
import { registerRules, loginRules } from '../middlewares/validators.js';

const { Router } = express;
const router = Router();

router.post('/register', registerRules, validate, controller.register);
router.post('/login', loginRules, validate, controller.login);
router.get('/me', authenticate, controller.me);
router.post('/refresh', authenticate, controller.refresh);
router.delete('/me', authenticate, controller.deleteMe);

export default router;
