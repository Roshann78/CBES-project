const Product = require('../models/Product');

// ─── Helper: consistent response builder ──────────────────────────
const sendResponse = (res, statusCode, message, data = null, pagination = null) => {
  const response = { success: true, message };
  if (data !== null) response.data = data;
  if (pagination) response.pagination = pagination;
  return res.status(statusCode).json(response);
};

// ─── Helper: throw operational error ──────────────────────────────
const throwError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  throw err;
};

/**
 * @desc    Get all products with filtering, search, sorting & pagination
 * @route   GET /api/v1/products
 * @query   category, brand, minPrice, maxPrice, search, sort, page, limit
 * @access  Public
 */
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

    // ── Build filter object ──
    const filter = {};

    if (category) {
      filter.category = category; // exact match (enum value)
    }

    if (brand) {
      filter.brand = { $regex: new RegExp(brand, 'i') };
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    // Search by name using regex (partial, case-insensitive)
    if (search) {
      filter.name = { $regex: new RegExp(search, 'i') };
    }

    // ── Sorting ──
    let sortObj = { createdAt: -1 }; // default: newest first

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

    // ── Pagination ──
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    // ── Execute query ──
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

/**
 * @desc    Get single product by ID (with reviews populated)
 * @route   GET /api/v1/products/:id
 * @access  Public
 */
exports.getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('reviews');

    if (!product) throwError('Product not found', 404);

    sendResponse(res, 200, 'Product fetched successfully', product);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all products in a specific category
 * @route   GET /api/v1/products/category/:category
 * @access  Public
 */
exports.getProductsByCategory = async (req, res, next) => {
  try {
    const { category } = req.params;

    // Validate against allowed enum values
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

/**
 * @desc    Get top 5 rated products
 * @route   GET /api/v1/products/top-rated
 * @access  Public
 */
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

/**
 * @desc    Get featured products (highest discount percentage)
 * @route   GET /api/v1/products/featured
 * @access  Public
 */
exports.getFeaturedProducts = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);

    // Aggregate to compute discount % and return products with highest discounts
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

/**
 * @desc    Create a new product
 * @route   POST /api/v1/products
 * @access  Public
 */
exports.createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);

    sendResponse(res, 201, 'Product created successfully', product);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a product by ID
 * @route   PUT /api/v1/products/:id
 * @access  Public
 */
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) throwError('Product not found', 404);

    // Apply updates and save (triggers virtuals & validators)
    Object.assign(product, req.body);
    await product.save({ runValidators: true });

    sendResponse(res, 200, 'Product updated successfully', product);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a product by ID
 * @route   DELETE /api/v1/products/:id
 * @access  Public
 */
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) throwError('Product not found', 404);

    sendResponse(res, 200, 'Product deleted successfully');
  } catch (error) {
    next(error);
  }
};
