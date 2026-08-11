import { body } from 'express-validator';

export const productValidator = [
  body('productName').trim().notEmpty().withMessage('Product name required'),
  body('sku').trim().notEmpty().withMessage('SKU required'),
  body('category').trim().notEmpty().withMessage('Category required'),
  body('unitPrice').isFloat({ min: 0 }).withMessage('Valid unit price required'),
  body('currentStock').optional().isInt({ min: 0 }).withMessage('Stock must be non-negative'),
  body('minimumStockAlertQuantity').optional().isInt({ min: 0 }).withMessage('Min stock alert must be non-negative'),
];

// For updates: SKU is immutable so not required; only validate fields that are present
export const productUpdateValidator = [
  body('productName').trim().notEmpty().withMessage('Product name required'),
  body('category').trim().notEmpty().withMessage('Category required'),
  body('unitPrice').isFloat({ min: 0 }).withMessage('Valid unit price required'),
  body('currentStock').optional().isInt({ min: 0 }).withMessage('Stock must be non-negative'),
  body('minimumStockAlertQuantity').optional().isInt({ min: 0 }).withMessage('Min stock alert must be non-negative'),
];

export const stockMovementValidator = [
  body('productId').isInt({ min: 1 }).withMessage('Valid product ID required'),
  body('quantityChanged').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('movementType').isIn(['IN', 'OUT']).withMessage('Movement type must be IN or OUT'),
  body('reason').trim().notEmpty().withMessage('Reason required'),
];
