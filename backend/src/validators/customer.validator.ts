import { body } from 'express-validator';

export const customerValidator = [
  body('customerName').trim().notEmpty().withMessage('Customer name required'),
  body('mobileNumber').trim().notEmpty().withMessage('Mobile number required'),
  body('customerType').isIn(['RETAIL', 'WHOLESALE', 'DISTRIBUTOR']).withMessage('Invalid customer type'),
  body('address').trim().notEmpty().withMessage('Address required'),
  body('status').optional().isIn(['LEAD', 'ACTIVE', 'INACTIVE']).withMessage('Invalid status'),
  body('email').optional({ checkFalsy: true }).isEmail().withMessage('Valid email required'),
  body('followUpDate').optional({ checkFalsy: true }).isISO8601().withMessage('Valid date required'),
];

export const followUpNoteValidator = [
  body('note').trim().notEmpty().withMessage('Note content required'),
];
