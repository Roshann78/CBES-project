const router = require('express').Router();
const {
  getAllProducts,
  getProductById,
  getProductsByCategory,
  getTopRatedProducts,
  getFeaturedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const validate = require('../middleware/validate');
const {
  createProductRules,
  updateProductRules,
  productIdRule,
  productQueryRules,
  categoryParamRule,
} = require('../validators');

router.get('/top-rated', getTopRatedProducts);
router.get('/featured', getFeaturedProducts);
router.get('/category/:category', categoryParamRule, validate, getProductsByCategory);

router
  .route('/')
  .get(productQueryRules, validate, getAllProducts)
  .post(createProductRules, validate, createProduct);

router
  .route('/:id')
  .get(productIdRule, validate, getProductById)
  .put(updateProductRules, validate, updateProduct)
  .delete(productIdRule, validate, deleteProduct);

module.exports = router;
