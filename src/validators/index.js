const { body, param, query } = require('express-validator');

const ALLOWED_CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Food', 'Sports'];

// ─── Product Validators ───────────────────────────────────────────

const createProductRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Product name is required')
    .isLength({ max: 200 }).withMessage('Name cannot exceed 200 characters'),
  body('description')
    .trim()
    .notEmpty().withMessage('Description is required')
    .isLength({ max: 5000 }).withMessage('Description cannot exceed 5000 characters'),
  body('price')
    .notEmpty().withMessage('Price is required')
    .isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
  body('discountedPrice')
    .optional()
    .isFloat({ min: 0 }).withMessage('Discounted price must be a non-negative number'),
  body('category')
    .trim()
    .notEmpty().withMessage('Category is required')
    .isIn(ALLOWED_CATEGORIES)
    .withMessage(`Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}`),
  body('brand')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Brand cannot exceed 100 characters'),
  body('stock')
    .notEmpty().withMessage('Stock is required')
    .isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  body('sold')
    .optional()
    .isInt({ min: 0 }).withMessage('Sold must be a non-negative integer'),
  body('images')
    .optional()
    .isArray().withMessage('Images must be an array'),
  body('images.*.url')
    .notEmpty().withMessage('Each image must have a URL')
    .isString().withMessage('Image URL must be a string'),
  body('images.*.public_id')
    .notEmpty().withMessage('Each image must have a public_id')
    .isString().withMessage('Image public_id must be a string'),
  body('ratings')
    .optional()
    .isFloat({ min: 0, max: 5 }).withMessage('Ratings must be between 0 and 5'),
  body('numOfReviews')
    .optional()
    .isInt({ min: 0 }).withMessage('numOfReviews must be a non-negative integer'),
];

const updateProductRules = [
  param('id').isMongoId().withMessage('Invalid product ID'),
  body('name')
    .optional()
    .trim()
    .isLength({ max: 200 }).withMessage('Name cannot exceed 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 5000 }).withMessage('Description cannot exceed 5000 characters'),
  body('price')
    .optional()
    .isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
  body('discountedPrice')
    .optional()
    .isFloat({ min: 0 }).withMessage('Discounted price must be a non-negative number'),
  body('category')
    .optional()
    .trim()
    .isIn(ALLOWED_CATEGORIES)
    .withMessage(`Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}`),
  body('brand')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Brand cannot exceed 100 characters'),
  body('stock')
    .optional()
    .isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  body('sold')
    .optional()
    .isInt({ min: 0 }).withMessage('Sold must be a non-negative integer'),
];

const productIdRule = [
  param('id').isMongoId().withMessage('Invalid product ID'),
];

const categoryParamRule = [
  param('category')
    .trim()
    .isIn(ALLOWED_CATEGORIES)
    .withMessage(`Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}`),
];

const productQueryRules = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('minPrice')
    .optional()
    .isFloat({ min: 0 }).withMessage('minPrice must be a non-negative number'),
  query('maxPrice')
    .optional()
    .isFloat({ min: 0 }).withMessage('maxPrice must be a non-negative number'),
  query('category')
    .optional()
    .trim()
    .isIn(ALLOWED_CATEGORIES)
    .withMessage(`Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}`),
  query('sort')
    .optional()
    .isIn(['price_asc', 'price_desc', 'ratings_asc', 'ratings_desc', 'newest', 'oldest'])
    .withMessage('Sort must be one of: price_asc, price_desc, ratings_asc, ratings_desc, newest, oldest'),
  query('search')
    .optional()
    .trim()
    .isLength({ max: 200 }).withMessage('Search query cannot exceed 200 characters'),
  query('brand')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Brand filter cannot exceed 100 characters'),
];

// ─── Review Validator ─────────────────────────────────────────────

const addReviewRules = [
  body('productId').isMongoId().withMessage('Valid product ID is required'),
  body('name')
    .trim()
    .notEmpty().withMessage('Reviewer name is required')
    .isLength({ max: 100 }).withMessage('Name cannot exceed 100 characters'),
  body('rating')
    .notEmpty().withMessage('Rating is required')
    .isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Comment cannot exceed 1000 characters'),
];

const productIdParamRule = [
  param('productId').isMongoId().withMessage('Invalid product ID'),
];

const reviewIdRule = [
  param('id').isMongoId().withMessage('Invalid review ID'),
];

// ─── Category Validators ─────────────────────────────────────────

const createCategoryRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Category name is required')
    .isLength({ max: 100 }).withMessage('Name cannot exceed 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
  body('parent')
    .optional()
    .isMongoId().withMessage('Parent must be a valid category ID'),
  body('isActive')
    .optional()
    .isBoolean().withMessage('isActive must be a boolean'),
];

const updateCategoryRules = [
  param('id').isMongoId().withMessage('Invalid category ID'),
  body('name')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Name cannot exceed 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
];

const categoryIdRule = [
  param('id').isMongoId().withMessage('Invalid category ID'),
];

// ─── Order Validators ─────────────────────────────────────────────

const createOrderRules = [
  body('items')
    .isArray({ min: 1 }).withMessage('Order must contain at least one item'),
  body('items.*.product')
    .isMongoId().withMessage('Each item must have a valid product ID'),
  body('items.*.quantity')
    .isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('customerInfo.name')
    .trim()
    .notEmpty().withMessage('Customer name is required'),
  body('customerInfo.email')
    .trim()
    .isEmail().withMessage('Valid email is required')
    .normalizeEmail(),
  body('customerInfo.phone')
    .optional()
    .trim(),
  body('shippingAddress.street')
    .trim()
    .notEmpty().withMessage('Street address is required'),
  body('shippingAddress.city')
    .trim()
    .notEmpty().withMessage('City is required'),
  body('shippingAddress.state')
    .trim()
    .notEmpty().withMessage('State is required'),
  body('shippingAddress.zipCode')
    .trim()
    .notEmpty().withMessage('ZIP code is required'),
  body('shippingAddress.country')
    .optional()
    .trim(),
  body('paymentMethod')
    .optional()
    .isIn(['cod', 'card', 'upi', 'netbanking', 'wallet'])
    .withMessage('Invalid payment method'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Notes cannot exceed 500 characters'),
];

const updateOrderStatusRules = [
  param('id').isMongoId().withMessage('Invalid order ID'),
  body('orderStatus')
    .notEmpty().withMessage('Order status is required')
    .isIn(['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'])
    .withMessage('Invalid order status'),
];

const orderIdRule = [
  param('id').isMongoId().withMessage('Invalid order ID'),
];

// ─── Cart Validators ──────────────────────────────────────────────

const addToCartRules = [
  body('productId').isMongoId().withMessage('Valid product ID is required'),
  body('quantity')
    .optional()
    .isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
];

const removeFromCartRules = [
  param('productId').isMongoId().withMessage('Valid product ID is required'),
];

module.exports = {
  createProductRules,
  updateProductRules,
  productIdRule,
  categoryParamRule,
  productQueryRules,
  addReviewRules,
  productIdParamRule,
  reviewIdRule,
  createCategoryRules,
  updateCategoryRules,
  categoryIdRule,
  createOrderRules,
  updateOrderStatusRules,
  orderIdRule,
  addToCartRules,
  removeFromCartRules,
};
