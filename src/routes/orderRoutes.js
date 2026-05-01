const router = require('express').Router();
const {
  getOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
} = require('../controllers/orderController');
const validate = require('../middleware/validate');
const {
  createOrderRules,
  updateOrderStatusRules,
  orderIdRule,
} = require('../validators');

router
  .route('/')
  .get(getOrders)
  .post(createOrderRules, validate, createOrder);

router
  .route('/:id')
  .get(orderIdRule, validate, getOrder);

router
  .route('/:id/status')
  .put(updateOrderStatusRules, validate, updateOrderStatus);

module.exports = router;
