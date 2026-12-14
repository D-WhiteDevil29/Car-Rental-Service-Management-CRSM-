const express = require('express');
const { addCar, getAllCars, getCarById, updateCarById, deleteCarById } = require('../controllers/AdminController');
const auth = require('../middlewares/Auth.js');
const router = express.Router();

const adminOnly = (req, res, next) => {
    if (!req.user?.isAdmin) {
        return res.status(403).json({ message: 'Admin access required' });
    }
    next();
};

router.get('/cars',         getAllCars);
router.get('/cars/:id',     getCarById);
router.post('/add-car',     auth, adminOnly, addCar);
router.put('/update-car/:id',  auth, adminOnly, updateCarById);
router.delete('/delete-car/:id', auth, adminOnly, deleteCarById);

module.exports = router;
