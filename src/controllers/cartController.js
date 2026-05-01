const Product = require('../models/Product');

// In-memory cart array for demo purposes (shared globally)
let cart = [];

// ─── Helper: consistent response builder ──────────────────────────
const sendResponse = (res, statusCode, message, data = null) => {
  const response = { success: true, message };
  if (data !== null) response.data = data;
  return res.status(statusCode).json(response);
};

// ─── Helper: throw operational error ──────────────────────────────
const throwError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  throw err;
};

/**
 * @desc    Get cart items
 * @route   GET /api/v1/cart
 * @access  Public
 */
exports.getCart = async (req, res, next) => {
  try {
    let subtotal = 0;
    const items = await Promise.all(
      cart.map(async (item) => {
        const product = await Product.findById(item.productId).select('name price images stock');
        if (product) {
          subtotal += product.price * item.quantity;
          return {
            productId: product._id,
            name: product.name,
            price: product.price,
            image: product.images && product.images.length > 0 ? product.images[0].url : '',
            quantity: item.quantity,
            stock: product.stock,
          };
        }
        return null;
      })
    );

    const validItems = items.filter(Boolean);

    sendResponse(res, 200, 'Cart fetched successfully', {
      items: validItems,
      subtotal,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add item to cart
 * @route   POST /api/v1/cart
 * @access  Public
 */
exports.addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;

    const product = await Product.findById(productId);
    if (!product) throwError('Product not found', 404);

    if (product.stock < quantity) throwError(`Only ${product.stock} items left in stock`, 400);

    const existingItemIndex = cart.findIndex((item) => item.productId === productId);

    if (existingItemIndex >= 0) {
      // Update quantity
      cart[existingItemIndex].quantity += quantity;
    } else {
      // Add new item
      cart.push({ productId, quantity });
    }

    sendResponse(res, 200, 'Item added to cart', cart);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove item from cart
 * @route   DELETE /api/v1/cart/:productId
 * @access  Public
 */
exports.removeFromCart = async (req, res, next) => {
  try {
    const { productId } = req.params;
    
    const initialLength = cart.length;
    cart = cart.filter((item) => item.productId !== productId);

    if (cart.length === initialLength) throwError('Item not found in cart', 404);

    sendResponse(res, 200, 'Item removed from cart', cart);
  } catch (error) {
    next(error);
  }
};
