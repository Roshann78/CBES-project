const router = require('express').Router();
const {
  addReview,
  getProductReviews,
  deleteReview,
} = require('../controllers/reviewController');
const validate = require('../middleware/validate');
const {
  addReviewRules,
  productIdParamRule,
  reviewIdRule,
} = require('../validators');

router
  .route('/')
  .post(addReviewRules, validate, addReview);

router
  .route('/:productId')
  .get(productIdParamRule, validate, getProductReviews);

router
  .route('/:id')
  .delete(reviewIdRule, validate, deleteReview);

module.exports = router;
