const Review = require('../models/Review');
const Product = require('../models/Product');

const sendResponse = (res, statusCode, message, data = null) => {
  const response = { success: true, message };
  if (data !== null) response.data = data;
  return res.status(statusCode).json(response);
};

const throwError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  throw err;
};

exports.addReview = async (req, res, next) => {
  try {
    const { productId, name, rating, comment } = req.body;

    const product = await Product.findById(productId);
    if (!product) throwError('Product not found', 404);

    const review = await Review.create({ productId, name, rating, comment });

    const allReviews = await Review.find({ productId });
    const totalRating = allReviews.reduce((sum, r) => sum + r.rating, 0);
    product.ratings = Math.round((totalRating / allReviews.length) * 10) / 10;
    product.numOfReviews = allReviews.length;
    await product.save({ validateBeforeSave: false });

    sendResponse(res, 201, 'Review added successfully', review);
  } catch (error) {
    next(error);
  }
};

exports.getProductReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ productId: req.params.productId }).sort({ createdAt: -1 }).lean();

    sendResponse(res, 200, 'Reviews fetched successfully', reviews);
  } catch (error) {
    next(error);
  }
};

exports.deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) throwError('Review not found', 404);

    const allReviews = await Review.find({ productId: review.productId });
    const product = await Product.findById(review.productId);

    if (product) {
      if (allReviews.length > 0) {
        const totalRating = allReviews.reduce((sum, r) => sum + r.rating, 0);
        product.ratings = Math.round((totalRating / allReviews.length) * 10) / 10;
        product.numOfReviews = allReviews.length;
      } else {
        product.ratings = 0;
        product.numOfReviews = 0;
      }
      await product.save({ validateBeforeSave: false });
    }

    sendResponse(res, 200, 'Review deleted successfully');
  } catch (error) {
    next(error);
  }
};
