const Car = require('../models/Car.js');

const addCar = async (req, res) => {
    try {
        const { company, model, year, type, color, price_per_day, number_plate, banner_image_url, images_urls } = req.body;

        if (!company || !model || !year || !price_per_day || !number_plate) {
            return res.status(400).json({ success: false, message: 'Company, model, year, price, and number plate are required' });
        }

        const existing = await Car.findOne({ number_plate });
        if (existing) {
            return res.status(400).json({ success: false, message: 'A car with this number plate already exists' });
        }

        const car = new Car({
            company,
            model,
            year,
            type,
            color,
            price_per_day,
            number_plate,
            banner_image: banner_image_url || '',
            images: Array.isArray(images_urls) ? images_urls : [],
        });

        await car.save();
        return res.status(201).json({ success: true, car });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

const getAllCars = async (req, res) => {
    try {
        const cars = await Car.find().sort({ created_at: -1 });
        return res.status(200).json({ success: true, cars });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

const getCarById = async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);
        if (!car) {
            return res.status(404).json({ success: false, message: 'Car not found' });
        }
        return res.status(200).json({ success: true, car });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

const updateCarById = async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);
        if (!car) {
            return res.status(404).json({ success: false, message: 'Car not found' });
        }

        const { company, model, year, type, color, price_per_day, number_plate, banner_image_url, images_urls } = req.body;

        if (company)      car.company      = company;
        if (model)        car.model        = model;
        if (year)         car.year         = year;
        if (type)         car.type         = type;
        if (color)        car.color        = color;
        if (price_per_day) car.price_per_day = price_per_day;
        if (number_plate) car.number_plate = number_plate;
        if (banner_image_url)                       car.banner_image = banner_image_url;
        if (images_urls && Array.isArray(images_urls)) car.images   = images_urls;

        car.updated_at = Date.now();
        await car.save();

        return res.status(200).json({ success: true, car });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ success: false, message: 'Number plate already registered' });
        }
        return res.status(500).json({ success: false, message: err.message });
    }
};

const deleteCarById = async (req, res) => {
    try {
        const car = await Car.findByIdAndDelete(req.params.id);
        if (!car) {
            return res.status(404).json({ success: false, message: 'Car not found' });
        }
        return res.status(200).json({ success: true, message: 'Car deleted successfully' });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

module.exports = { addCar, getAllCars, getCarById, updateCarById, deleteCarById };
