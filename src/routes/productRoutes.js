import express from 'express';
import * as controller from '../controllers/productController.js';
import { authenticate, authorize } from '../middlewares/auth.js';
import { validate, idParam, productRules, productWithCategoryRules, searchRules } from '../middlewares/validation.js';

const { Router } = express;
const router = Router();

router.use(authenticate);

// lecture
router.get('/', controller.getAll);
// avant /:id
router.get('/search', searchRules, validate, controller.search);
router.get('/:id', idParam, validate, controller.getById);

// écriture : admin
router.post('/with-category', authorize('ADMIN'), productWithCategoryRules, validate, controller.createWithCategory);
router.post('/', authorize('ADMIN'), productRules, validate, controller.create);
router.put('/:id', authorize('ADMIN'), idParam, productRules, validate, controller.update);
router.delete('/:id', authorize('ADMIN'), idParam, validate, controller.remove);

export default router;
