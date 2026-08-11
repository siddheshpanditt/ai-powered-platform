import { body } from 'express-validator';

export const challanValidator = [
  body('customerId').isInt({ min: 1 }).withMessage('Valid customer ID required'),
  body('items').isArray({ min: 1 }).withMessage('At least one item required'),
  body('items.*.productId').isInt({ min: 1 }).withMessage('Valid product ID required'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
];
