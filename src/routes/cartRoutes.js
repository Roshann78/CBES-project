const router = require('express').Router();
const {
  getCart,
  addToCart,
  removeFromCart,
} = require('../controllers/cartController');
const validate = require('../middleware/validate');
const {
  addToCartRules,
  removeFromCartRules,
} = require('../validators');

router
  .route('/')
  .get(getCart)
  .post(addToCartRules, validate, addToCart);

router
  .route('/:productId')
  .delete(removeFromCartRules, validate, removeFromCart);

module.exports = router;
