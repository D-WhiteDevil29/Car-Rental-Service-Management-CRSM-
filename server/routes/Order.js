const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/Auth.js');
const { createOrder, getOrders, getAllOrders, deleteOrder, updateOrder, extendOrder, getCarBookings } = require('../controllers/OrderController');

router.post('/create', authMiddleware, createOrder);
router.get('/', authMiddleware, getOrders);
router.get('/admin', authMiddleware, getAllOrders);
router.delete('/:id', authMiddleware, deleteOrder);
router.put('/:id', authMiddleware, updateOrder);
router.patch('/:id', authMiddleware, updateOrder);
router.patch('/extend/:id', authMiddleware, extendOrder);
router.get('/cars/:id/bookings', authMiddleware, getCarBookings);

module.exports = router;