const Category = require('../models/Category');

/**
 * @desc    Get all categories (optionally populate children)
 * @route   GET /api/categories
 */
exports.getCategories = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === 'true';
    }
    // If ?root=true, return only top-level categories
    if (req.query.root === 'true') {
      filter.parent = null;
    }

    let query = Category.find(filter).sort('name');
    if (req.query.populate === 'true') {
      query = query.populate('children');
    }

    const categories = await query.lean({ virtuals: true });

    res.status(200).json({ success: true, count: categories.length, data: categories });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single category by ID
 * @route   GET /api/categories/:id
 */
exports.getCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id).populate('children');
    if (!category) {
      const err = new Error('Category not found');
      err.statusCode = 404;
      throw err;
    }
    res.status(200).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new category
 * @route   POST /api/categories
 */
exports.createCategory = async (req, res, next) => {
  try {
    const category = await Category.create(req.body);
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a category
 * @route   PUT /api/categories/:id
 */
exports.updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      const err = new Error('Category not found');
      err.statusCode = 404;
      throw err;
    }

    Object.assign(category, req.body);
    await category.save();

    res.status(200).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a category
 * @route   DELETE /api/categories/:id
 */
exports.deleteCategory = async (req, res, next) => {
  try {
    // Check for child categories
    const children = await Category.countDocuments({ parent: req.params.id });
    if (children > 0) {
      const err = new Error(
        'Cannot delete category with child categories. Remove or reassign children first.'
      );
      err.statusCode = 400;
      throw err;
    }

    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      const err = new Error('Category not found');
      err.statusCode = 404;
      throw err;
    }

    res.status(200).json({ success: true, message: 'Category deleted' });
  } catch (error) {
    next(error);
  }
};
