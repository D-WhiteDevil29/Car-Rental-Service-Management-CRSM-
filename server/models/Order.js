const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    clientName: {
        type: String,
        required: [true, 'Client name is required'],
        trim: true,
    },
    emailId: {
        type: String,
        required: [true, 'Email is required'],
        trim: true,
        lowercase: true,
        match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    contactNumber: {
        type: String,
        required: [true, 'Contact number is required'],
        trim: true,
        match: [/^\d{10}$/, 'Contact number must be 10 digits'],
    },
    city: {
        type: String,
        required: [true, 'City is required'],
        trim: true,
    },
    carName: {
        type: String,
        required: [true, 'Car name is required'],
        trim: true,
    },
    carModel: {
        type: String,
        required: [true, 'Car model is required'],
        trim: true,
    },
    carRegistrationNumber: {
        type: String,
        required: [true, 'Car registration number is required'],
        trim: true
    },
    leaseVehicleNumber: {
        type: String,
        required: [true, 'Lease vehicle number is required'],
        trim: true,
    },
    carRegistrationYear: {
        type: Number,
        required: [true, 'Car registration year is required'],
        min: [1900, 'Year must be after 1900'],
        max: [new Date().getFullYear() + 1, 'Year cannot be in the future'],
    },
    tripStartDate: {
        type: Date,
        required: [true, 'Trip start date is required'],
    },
    tripStartTime: {
        type: String,
        required: [true, 'Trip start time is required'],
        match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Trip start time must be in HH:mm format (24-hour)'],
    },
    tripEndDate: {
        type: Date,
        required: [true, 'Trip end date is required'],
    },
    tripEndTime: {
        type: String,
        required: [true, 'Trip end time is required'],
        match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Trip end time must be in HH:mm format (24-hour)'],
    },
    kilometerReadings: {
        type: Number,
        required: [true, 'Kilometer readings are required'],
        min: [0, 'Kilometer readings cannot be negative'],
    },
    carReadings: {
        type: String,
        required: [true, 'Car readings are required'],
        trim: true,
    },
    accessories: {
        type: [String],
        required: [true, 'Accessories are required'],
        validate: {
            validator: function (arr) {
                return arr.length > 0;
            },
            message: 'At least one accessory is required',
        },
    },
    orderStatus: {
        type: String,
        enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
        default: 'Pending',
        required: true,
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    car: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Car',
        required: [true, 'Car reference is required'],
    },
    bannerImage: {
        type: String,
    },
    price_per_day: {
        type: Number,
        min: [0, 'Price cannot be negative'],
    },
    carType: {
        type: String,
        trim: true,
    },
}, {
    timestamps: true,
});

// Custom validator to ensure trip end date/time is after start date/time
orderSchema.pre('validate', function (next) {
    const startDateTime = new Date(`${this.tripStartDate.toISOString().split('T')[0]}T${this.tripStartTime}:00Z`);
    const endDateTime = new Date(`${this.tripEndDate.toISOString().split('T')[0]}T${this.tripEndTime}:00Z`);
    if (endDateTime <= startDateTime) {
        return next(new Error('Trip end date and time must be after start date and time'));
    }
    next();
});

module.exports = mongoose.model('Order', orderSchema);