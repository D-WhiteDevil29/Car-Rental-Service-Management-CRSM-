const express = require('express');
const router = express.Router();
const auth = require('../middlewares/Auth.js');
const {
    createOrder, getOrders, getAllOrders,
    deleteOrder, updateOrder, extendOrder, getCarBookings,
} = require('../controllers/OrderController');

router.post('/create',              auth, createOrder);
router.get('/',                     auth, getOrders);
router.get('/admin',                auth, getAllOrders);
router.patch('/extend/:id',         auth, extendOrder);
router.get('/cars/:id/bookings',    auth, getCarBookings);
router.put('/:id',                  auth, updateOrder);
router.delete('/:id',              auth, deleteOrder);

module.exports = router;
