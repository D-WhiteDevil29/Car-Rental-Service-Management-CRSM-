const express = require('express');
const { addCar, getAllCars, getCarById, updateCarById, deleteCarById } = require('../controllers/AdminController');
const router = express.Router();

// Route to add a car
router.post('/add-car', addCar);

// Route to get all cars
router.get('/cars', getAllCars);

// Route to get a car by ID
router.get('/cars/:id', getCarById);

// Route to update a car by ID
router.put('/update-car/:id', updateCarById);

// Route to delete a car by ID
router.delete('/delete-car/:id', deleteCarById);

module.exports = router;
