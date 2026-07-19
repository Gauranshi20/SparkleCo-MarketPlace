import { body, param, query, validationResult } from 'express-validator';

export const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);

    if (errors.isEmpty()) {
        return next();
    }

    // If request expects JSON (API/AJAX)
    if (req.xhr || req.headers.accept?.includes("application/json")) {
        return res.status(400).json({
            error: "Validation failed",
            details: errors.array()
        });
    }

    // Otherwise continue so the controller can render the form
    req.validationErrors = errors.array();
    next();
};

// Booking validation
export const validateBookingCreation = [
    body('serviceId').isMongoId().withMessage('Invalid service ID'),
    body('customerName').trim().notEmpty().withMessage('Customer name is required'),
    body('customerEmail').isEmail().normalizeEmail().withMessage('Invalid email address'),
    body('customerPhone').matches(/^[0-9]{10}$/).withMessage('Phone must be 10 digits'),
    body('customerAddress').trim().isLength({ min: 10 }).withMessage('Address must be at least 10 characters'),
    body('bookingDate').isISO8601().withMessage('Invalid date format'),
    body('timeSlot').trim().notEmpty().withMessage('Time slot is required'),
    handleValidationErrors
];

// Service validation
export const validateServiceCreation = [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().isLength({ min: 20 }).withMessage('Description must be at least 20 characters'),
    body('category').trim().notEmpty().withMessage('Category is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('priceType').isIn(['fixed', 'hourly', 'negotiable']).withMessage('Invalid price type'),
    body('location').trim().notEmpty().withMessage('Location is required'),
    body('contactPhone').optional().matches(/^[0-9]{10}$/).withMessage('Phone must be 10 digits'),
    handleValidationErrors
];

// Review validation
export const validateReviewCreation = [
    body('bookingId').isMongoId().withMessage('Invalid booking ID'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').trim().isLength({ min: 10, max: 500 }).withMessage('Comment must be between 10 and 500 characters'),
    handleValidationErrors
];

// User registration validation
export const validateUserRegistration = [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Invalid email address'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('phone').optional().matches(/^[0-9]{10}$/).withMessage('Phone must be 10 digits'),
    handleValidationErrors
];

// ID parameter validation
export const validateMongoId = (paramName) => {
    return [
        param(paramName).isMongoId().withMessage(`Invalid ${paramName}`),
        handleValidationErrors
    ];
};

// Query parameter validation for pagination
export const validatePagination = [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    handleValidationErrors
];
