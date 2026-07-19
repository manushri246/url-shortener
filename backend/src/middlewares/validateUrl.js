const { body, validationResult } = require('express-validator');

// Create validation chain
const validateUrlCreate = [
  body('originalUrl')
    .notEmpty().withMessage('originalUrl is required')
    .isURL({ require_protocol: true }).withMessage('originalUrl must be a valid URL with protocol (http/https)'),
  body('customAlias')
    .optional({ nullable: true, checkFalsy: true })
    .isAlphanumeric().withMessage('customAlias must be alphanumeric')
    .isLength({ min: 2, max: 50 }).withMessage('customAlias must be between 2 and 50 characters'),
  body('expiresAt')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601().withMessage('expiresAt must be a valid ISO 8601 date')
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error('expiresAt must be in the future');
      }
      return true;
    }),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
        errors: errors.array()
      });
    }
    next();
  }
];

// Update validation chain
const validateUrlUpdate = [
  body('originalUrl')
    .optional()
    .isURL({ require_protocol: true }).withMessage('originalUrl must be a valid URL with protocol (http/https)'),
  body('customAlias')
    .optional({ nullable: true, checkFalsy: true })
    .isAlphanumeric().withMessage('customAlias must be alphanumeric')
    .isLength({ min: 2, max: 50 }).withMessage('customAlias must be between 2 and 50 characters'),
  body('expiresAt')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601().withMessage('expiresAt must be a valid ISO 8601 date'),
  body('isActive')
    .optional()
    .isBoolean().withMessage('isActive must be a boolean'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
        errors: errors.array()
      });
    }
    next();
  }
];

module.exports = {
  validateUrlCreate,
  validateUrlUpdate
};
