import { Router } from 'express';
import * as customerController from '../controllers/customer.controller';
import { customerValidator, followUpNoteValidator } from '../validators/customer.validator';
import { validate } from '../middleware/validate';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', customerController.getCustomers);
router.get('/:id', customerController.getCustomer);
router.post('/', authorize('ADMIN', 'SALES'), customerValidator, validate, customerController.createCustomer);
router.put('/:id', authorize('ADMIN', 'SALES'), customerValidator, validate, customerController.updateCustomer);
router.delete('/:id', authorize('ADMIN'), customerController.deleteCustomer);
router.post('/:id/follow-up-notes', authorize('ADMIN', 'SALES'), followUpNoteValidator, validate, customerController.addFollowUpNote);

export default router;
