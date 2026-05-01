const Order = require('../models/Order');
const Product = require('../models/Product');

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
 * @desc    Place a new order
 * @route   POST /api/v1/orders
 * @access  Public
 */
exports.createOrder = async (req, res, next) => {
  try {
    const { items, customerInfo, shippingAddress, paymentMethod, notes } = req.body;

    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) throwError(`Product not found: ${item.product}`, 404);

      if (product.stock < item.quantity) {
        throwError(`Insufficient stock for "${product.name}". Available: ${product.stock}`, 400);
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.images && product.images.length > 0 ? product.images[0].url : '',
      });

      subtotal += product.price * item.quantity;

      // Update product stock and sold count
      product.stock -= item.quantity;
      product.sold += item.quantity;
      await product.save({ validateBeforeSave: false });
    }

    const shippingCost = subtotal >= 500 ? 0 : 50; 
    const tax = Math.round(subtotal * 0.18 * 100) / 100;
    const totalAmount = subtotal + shippingCost + tax;

    const order = await Order.create({
      items: orderItems,
      customerInfo,
      shippingAddress,
      paymentMethod,
      subtotal,
      shippingCost,
      tax,
      totalAmount,
      notes,
    });

    sendResponse(res, 201, 'Order placed successfully', order);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all orders
 * @route   GET /api/v1/orders
 * @access  Public
 */
exports.getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).lean();
    sendResponse(res, 200, 'Orders fetched successfully', orders);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single order
 * @route   GET /api/v1/orders/:id
 * @access  Public
 */
exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.product', 'name images');
    if (!order) throwError('Order not found', 404);

    sendResponse(res, 200, 'Order fetched successfully', order);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update order status
 * @route   PUT /api/v1/orders/:id/status
 * @access  Public
 */
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) throwError('Order not found', 404);

    const { orderStatus } = req.body;

    if (order.orderStatus === 'Delivered') {
      throwError('Cannot change status of a delivered order', 400);
    }
    if (order.orderStatus === 'Cancelled') {
      throwError('Cannot change status of a cancelled order', 400);
    }

    order.orderStatus = orderStatus;

    if (orderStatus === 'Delivered') {
      order.deliveredAt = new Date();
      order.paymentStatus = 'paid';
    }

    if (orderStatus === 'Cancelled') {
      order.cancelledAt = new Date();
      // Restore stock and sold count
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity, sold: -item.quantity },
        });
      }
    }

    await order.save();

    sendResponse(res, 200, 'Order status updated successfully', order);
  } catch (error) {
    next(error);
  }
};
