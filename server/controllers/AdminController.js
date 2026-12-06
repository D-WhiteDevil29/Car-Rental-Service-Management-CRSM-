const Car = require("../models/Car.js");

// Add a car with image URLs provided by the client
const addCar = async (req, res) => {
    try {
        const { company, model, year, type, color, price_per_day, number_plate, banner_image_url, images_urls } = req.body;

        if (!banner_image_url || !images_urls || !Array.isArray(images_urls)) {
            return res.status(400).json({ success: false, message: "Banner image URL and image URLs are required" });
        }

        const car = new Car({
            company,
            model,
            year,
            type,
            color,
            price_per_day,
            number_plate,
            banner_image: banner_image_url,
            images: images_urls
        });

        await car.save();
        res.status(201).json({ success: true, car });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get all cars from MongoDB
const getAllCars = async (req, res) => {
    try {
        const cars = await Car.find();
        res.status(200).json({ success: true, message: "All cars fetched successfully !!!", cars });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error !!!", error });
    }
};

// Get a car by ID from MongoDB
const getCarById = async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);
        if (car) {
            res.status(200).json({ success: true, message: "Car fetched successfully !!!", car });
        } else {
            res.status(404).json({ success: false, message: "Car not found !!!" });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error !!!", error });
    }
};

// Update a car by ID with new data and image URLs
const updateCarById = async (req, res) => {
    try {
        const carId = req.params.id;
        const car = await Car.findById(carId);

        if (!car) {
            return res.status(404).json({ success: false, message: "Car not found" });
        }

        const { company, model, year, type, color, price_per_day, number_plate, banner_image_url, images_urls, deleteImages } = req.body;

        // Update car fields
        car.company = company || car.company;
        car.model = model || car.model;
        car.year = year || car.year;
        car.type = type || car.type;
        car.color = color || car.color;
        car.price_per_day = price_per_day || car.price_per_day;
        car.number_plate = number_plate || car.number_plate;

        // Update banner image URL if provided
        if (banner_image_url) {
            car.banner_image = banner_image_url;
        }

        // Update images URLs if provided
        if (images_urls && Array.isArray(images_urls)) {
            car.images = images_urls;
        }

        // Remove images if specified
        if (deleteImages && Array.isArray(deleteImages)) {
            car.images = car.images.filter(img => !deleteImages.includes(img));
        }

        car.updated_at = Date.now();
        await car.save();

        res.status(200).json({ success: true, car });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete a car by ID and handle related data
const deleteCarById = async (req, res) => {
    try {
        const carId = req.params.id;
        const car = await Car.findById(carId);

        if (!car) {
            return res.status(404).json({ success: false, message: "Car not found" });
        }

        await car.remove();

        res.status(200).json({ success: true, message: "Car deleted successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { addCar, getAllCars, getCarById, updateCarById, deleteCarById };
