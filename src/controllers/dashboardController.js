const Product = require('../models/Product');
const Order = require('../models/Order');

// ─── Helper: consistent response builder ──────────────────────────
const sendResponse = (res, statusCode, message, data = null) => {
  const response = { success: true, message };
  if (data !== null) response.data = data;
  return res.status(statusCode).json(response);
};

/**
 * @desc    Get dashboard analytics
 * @route   GET /api/v1/dashboard
 * @access  Public
 */
exports.getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalProducts,
      totalOrders,
      outOfStockProducts,
      revenueResult,
      ordersByStatus,
      topSellingProducts,
      productsByCategory,
    ] = await Promise.all([
      // 1. Total products
      Product.countDocuments(),

      // 2. Total orders
      Order.countDocuments(),

      // 3. Products out of stock
      Product.countDocuments({ stock: 0 }),

      // 4. Total revenue
      Order.aggregate([
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$totalAmount' },
          },
        },
      ]),

      // 5. Orders grouped by status
      Order.aggregate([
        {
          $group: {
            _id: '$orderStatus',
            count: { $sum: 1 },
          },
        },
      ]),

      // 6. Top 5 selling products
      Product.find()
        .sort({ sold: -1 })
        .limit(5)
        .select('name sold price images stock category')
        .lean(),

      // 7. Product count by category
      Product.aggregate([
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    // Format the response data
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    // Convert arrays into key-value objects for easier frontend consumption
    const formattedOrdersByStatus = ordersByStatus.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {});

    const formattedProductsByCategory = productsByCategory.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {});

    sendResponse(res, 200, 'Dashboard stats fetched successfully', {
      totalProducts,
      totalOrders,
      totalRevenue: Math.round(totalRevenue * 100) / 100, // round to 2 decimals
      outOfStockProducts,
      ordersByStatus: formattedOrdersByStatus,
      topSellingProducts,
      productsByCategory: formattedProductsByCategory,
    });
  } catch (error) {
    next(error);
  }
};
