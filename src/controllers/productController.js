const Product = require('../models/Product');

const sendResponse = (res, statusCode, message, data = null, pagination = null) => {
  const response = { success: true, message };
  if (data !== null) response.data = data;
  if (pagination) response.pagination = pagination;
  return res.status(statusCode).json(response);
};

const throwError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  throw err;
};

exports.getAllProducts = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      category,
      brand,
      minPrice,
      maxPrice,
      sort,
    } = req.query;

    const filter = {};

    if (category) {
      filter.category = category; 
    }

    if (brand) {
      filter.brand = { $regex: new RegExp(brand, 'i') };
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    if (search) {
      filter.name = { $regex: new RegExp(search, 'i') };
    }

    let sortObj = { createdAt: -1 }; 

    if (sort) {
      switch (sort) {
        case 'price_asc':
          sortObj = { price: 1 };
          break;
        case 'price_desc':
          sortObj = { price: -1 };
          break;
        case 'ratings_asc':
          sortObj = { ratings: 1 };
          break;
        case 'ratings_desc':
          sortObj = { ratings: -1 };
          break;
        case 'newest':
          sortObj = { createdAt: -1 };
          break;
        case 'oldest':
          sortObj = { createdAt: 1 };
          break;
        default:
          sortObj = { createdAt: -1 };
      }
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const [products, totalProducts] = await Promise.all([
      Product.find(filter).sort(sortObj).skip(skip).limit(limitNum).lean(),
      Product.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalProducts / limitNum);

    sendResponse(res, 200, 'Products fetched successfully', products, {
      currentPage: pageNum,
      totalPages,
      totalProducts,
      limit: limitNum,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1,
    });
  } catch (error) {
    next(error);
  }
};

exports.getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('reviews');

    if (!product) throwError('Product not found', 404);

    sendResponse(res, 200, 'Product fetched successfully', product);
  } catch (error) {
    next(error);
  }
};

exports.getProductsByCategory = async (req, res, next) => {
  try {
    const { category } = req.params;

    const allowedCategories = ['Electronics', 'Clothing', 'Books', 'Food', 'Sports'];
    if (!allowedCategories.includes(category)) {
      throwError(
        `Invalid category "${category}". Allowed: ${allowedCategories.join(', ')}`,
        400
      );
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const filter = { category };

    const [products, totalProducts] = await Promise.all([
      Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Product.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalProducts / limit);

    sendResponse(res, 200, `Products in "${category}" fetched successfully`, products, {
      currentPage: page,
      totalPages,
      totalProducts,
      limit,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    });
  } catch (error) {
    next(error);
  }
};

exports.getTopRatedProducts = async (req, res, next) => {
  try {
    const products = await Product.find()
      .sort({ ratings: -1, numOfReviews: -1 })
      .limit(5)
      .lean();

    sendResponse(res, 200, 'Top rated products fetched successfully', products);
  } catch (error) {
    next(error);
  }
};

exports.getFeaturedProducts = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);

    const products = await Product.aggregate([
      {
        $match: {
          discountedPrice: { $gt: 0 },
          $expr: { $lt: ['$discountedPrice', '$price'] },
        },
      },
      {
        $addFields: {
          discountPercent: {
            $round: [
              {
                $multiply: [
                  { $divide: [{ $subtract: ['$price', '$discountedPrice'] }, '$price'] },
                  100,
                ],
              },
              1,
            ],
          },
        },
      },
      { $sort: { discountPercent: -1 } },
      { $limit: limit },
    ]);

    sendResponse(res, 200, 'Featured products fetched successfully', products);
  } catch (error) {
    next(error);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);

    sendResponse(res, 201, 'Product created successfully', product);
  } catch (error) {
    next(error);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) throwError('Product not found', 404);

    Object.assign(product, req.body);
    await product.save({ runValidators: true });

    sendResponse(res, 200, 'Product updated successfully', product);
  } catch (error) {
    next(error);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) throwError('Product not found', 404);

    sendResponse(res, 200, 'Product deleted successfully');
  } catch (error) {
    next(error);
  }
};
