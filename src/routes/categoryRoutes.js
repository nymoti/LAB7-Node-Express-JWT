import express from 'express';
import * as controller from '../controllers/categoryController.js';
import { authenticate, authorize } from '../middlewares/auth.js';
import { validate, idParam, categoryRules } from '../middlewares/validation.js';

const { Router } = express;
const router = Router();

router.use(authenticate);

router.get('/', controller.getAll);
router.get('/:id', idParam, validate, controller.getById);
router.post('/', authorize('ADMIN'), categoryRules, validate, controller.create);
router.put('/:id', authorize('ADMIN'), idParam, categoryRules, validate, controller.update);
router.delete('/:id', authorize('ADMIN'), idParam, validate, controller.remove);

export default router;
