const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const carSchema = new Schema({
    company: { type: String, required: true },
    model: { type: String, required: true },
    year: { type: Number, required: true },
    type: { type: String, required: false },
    color: { type: String, required: false },
    price_per_day: { type: Number, required: true },
    available: { type: Boolean, default: true },
    banner_image: { type: String, required: false },
    images: [{ type: String, required: false }],
    number_plate: { type: String, required: true, unique: true },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now }
});

carSchema.pre('save', function (next) {
    this.updated_at = Date.now();
    next();
});

const Car = mongoose.model('Car', carSchema);
module.exports = Car;
