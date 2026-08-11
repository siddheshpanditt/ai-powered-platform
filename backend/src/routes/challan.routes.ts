import { Router } from 'express';
import * as challanController from '../controllers/challan.controller';
import { challanValidator } from '../validators/challan.validator';
import { validate } from '../middleware/validate';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', challanController.getChallans);
router.get('/:id', challanController.getChallan);
router.post('/', authorize('ADMIN', 'SALES'), challanValidator, validate, challanController.createChallan);
router.patch('/:id/confirm', authorize('ADMIN', 'SALES', 'WAREHOUSE'), challanController.confirmChallan);
router.patch('/:id/cancel', authorize('ADMIN', 'SALES'), challanController.cancelChallan);

export default router;
