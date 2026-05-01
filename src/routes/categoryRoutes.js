const router = require('express').Router();
const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const validate = require('../middleware/validate');
const {
  createCategoryRules,
  updateCategoryRules,
  categoryIdRule,
} = require('../validators');

router
  .route('/')
  .get(getCategories)
  .post(createCategoryRules, validate, createCategory);

router
  .route('/:id')
  .get(categoryIdRule, validate, getCategory)
  .put(updateCategoryRules, validate, updateCategory)
  .delete(categoryIdRule, validate, deleteCategory);

module.exports = router;
