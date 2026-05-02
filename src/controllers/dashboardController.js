const Product = require('../models/Product');
const Order = require('../models/Order');

const sendResponse = (res, statusCode, message, data = null) => {
  const response = { success: true, message };
  if (data !== null) response.data = data;
  return res.status(statusCode).json(response);
};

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

      Product.countDocuments(),

      Order.countDocuments(),

      Product.countDocuments({ stock: 0 }),

      Order.aggregate([
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$totalAmount' },
          },
        },
      ]),

      Order.aggregate([
        {
          $group: {
            _id: '$orderStatus',
            count: { $sum: 1 },
          },
        },
      ]),

      Product.find()
        .sort({ sold: -1 })
        .limit(5)
        .select('name sold price images stock category')
        .lean(),

      Product.aggregate([
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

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
      totalRevenue: Math.round(totalRevenue * 100) / 100, 
      outOfStockProducts,
      ordersByStatus: formattedOrdersByStatus,
      topSellingProducts,
      productsByCategory: formattedProductsByCategory,
    });
  } catch (error) {
    next(error);
  }
};
