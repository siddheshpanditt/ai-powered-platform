import { Router } from 'express';
import * as productController from '../controllers/product.controller';
import { productValidator, productUpdateValidator, stockMovementValidator } from '../validators/product.validator';
import { validate } from '../middleware/validate';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

// Static routes MUST come before /:id to avoid Express matching 'stock-movements' as an id
router.get('/', productController.getProducts);
router.get('/stock-movements', productController.getStockMovements);
router.post('/stock-movements', authorize('ADMIN', 'WAREHOUSE'), stockMovementValidator, validate, productController.addStockMovement);
router.get('/:id', productController.getProduct);
router.post('/', authorize('ADMIN', 'WAREHOUSE'), productValidator, validate, productController.createProduct);
router.put('/:id', authorize('ADMIN', 'WAREHOUSE'), productUpdateValidator, validate, productController.updateProduct);

export default router;
