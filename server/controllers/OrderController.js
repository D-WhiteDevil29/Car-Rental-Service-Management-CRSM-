const { default: mongoose } = require('mongoose');
const Order = require('../models/Order');
const Car = require('../models/Car');

const createOrder = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const {
            clientName, emailId, contactNumber, city, carName, carModel,
            carRegistrationNumber, leaseVehicleNumber, carRegistrationYear,
            tripStartDate, tripStartTime, tripEndDate, tripEndTime,
            kilometerReadings, carReadings, accessories, orderStatus, carId, bannerImage
        } = req.body;

        if (!clientName || !emailId || !contactNumber || !city || !carName || !carModel ||
            !carRegistrationNumber || !leaseVehicleNumber || !carRegistrationYear ||
            !tripStartDate || !tripStartTime || !tripEndDate || !tripEndTime ||
            !kilometerReadings || !carReadings || !accessories || !carId || !bannerImage) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ message: 'All fields are required, including carId' });
        }

        if (!req.user || !req.user._id) {
            await session.abortTransaction();
            session.endSession();
            console.error('Authentication error: req.user is undefined or missing _id', { user: req.user });
            return res.status(401).json({ message: 'Unauthorized: No authenticated user found' });
        }

        const car = await Car.findById(carId).session(session);
        if (!car) {
            await session.abortTransaction();
            session.endSession();
            return res.status(404).json({ message: 'Car not found' });
        }

        const startDateTime = new Date(`${new Date(tripStartDate).toISOString().split('T')[0]}T${tripStartTime}:00Z`);
        const endDateTime = new Date(`${new Date(tripEndDate).toISOString().split('T')[0]}T${tripEndTime}:00Z`);

        if (startDateTime >= endDateTime) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ message: 'Trip start date and time must be before end date and time' });
        }

        const conflictingOrders = await Order.find({
            car: carId,
            $or: [
                {
                    $and: [
                        { tripStartDate: { $lte: new Date(tripEndDate) } },
                        { tripEndDate: { $gte: new Date(tripStartDate) } },
                        {
                            $or: [
                                { $and: [{ tripStartDate: { $eq: new Date(tripStartDate) } }, { tripStartTime: { $lte: tripEndTime } }] },
                                { $and: [{ tripEndDate: { $eq: new Date(tripEndDate) } }, { tripEndTime: { $gte: tripStartTime } }] },
                                { $and: [{ tripStartDate: { $lt: new Date(tripEndDate) } }, { tripEndDate: { $gt: new Date(tripStartDate) } }] }
                            ]
                        }
                    ]
                }
            ]
        }).session(session);

        if (conflictingOrders.length > 0) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ message: 'Car is not available for the selected dates and times' });
        }

        const order = new Order({
            clientName, emailId, contactNumber, city, carName, carModel,
            carRegistrationNumber, leaseVehicleNumber, carRegistrationYear,
            tripStartDate, tripStartTime, tripEndDate, tripEndTime,
            kilometerReadings, carReadings, accessories,
            orderStatus: orderStatus || 'Pending',
            user: req.user._id,
            car: carId,
            bannerImage,
        });

        await order.save({ session });
        await session.commitTransaction();
        session.endSession();
        res.status(201).json(order);
    } catch (err) {
        await session.abortTransaction();
        session.endSession();
        console.error('Create order error:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

const getOrders = async (req, res) => {
    try {
        if (!req.user || !req.user._id) {
            console.error('Authentication error: req.user is undefined or missing _id', { user: req.user });
            return res.status(401).json({ message: 'Unauthorized: No authenticated user found' });
        }

        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (err) {
        console.error('Get orders error:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

const getAllOrders = async (req, res) => {
    try {
        if (!req.user || !req.user._id) {
            console.error('Authentication error: req.user is undefined or missing _id', { user: req.user });
            return res.status(401).json({ message: 'Unauthorized: No authenticated user found' });
        }

        if (!req.user.isAdmin) {
            return res.status(403).json({ message: 'Forbidden: Admin access required' });
        }

        const orders = await Order.find({}).sort({ createdAt: -1 }).populate('user', 'name email');
        res.json(orders);
    } catch (err) {
        console.error('Get all orders error:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

const deleteOrder = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        if (!req.user || !req.user._id) {
            console.error('Authentication error: req.user is undefined or missing _id', { user: req.user });
            return res.status(401).json({ message: 'Unauthorized: No authenticated user found' });
        }

        const orderId = req.params.id;
        const order = await Order.findById(orderId).session(session);
        if (!order) {
            await session.abortTransaction();
            session.endSession();
            return res.status(404).json({ message: 'Order not found' });
        }

        if (order.user.toString() !== req.user._id && !req.user.isAdmin) {
            await session.abortTransaction();
            session.endSession();
            return res.status(403).json({ message: 'Forbidden: You can only delete your own orders' });
        }

        if (order.orderStatus !== 'Pending' && !req.user.isAdmin) {
            await session.abortTransaction();
            session.endSession();
            return res.status(403).json({ message: 'Forbidden: Only admins can delete orders after confirmation' });
        }

        await Order.deleteOne({ _id: orderId }, { session });
        await session.commitTransaction();
        session.endSession();
        res.json({ message: 'Order deleted successfully' });
    } catch (err) {
        await session.abortTransaction();
        session.endSession();
        console.error('Delete order error:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

const updateOrder = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        if (!req.user || !req.user._id) {
            console.error('Authentication error: req.user is undefined or missing _id', { user: req.user });
            return res.status(401).json({ message: 'Unauthorized: No authenticated user found' });
        }

        const orderId = req.params.id;
        const {
            clientName, emailId, contactNumber, city, carName, carModel,
            carRegistrationNumber, leaseVehicleNumber, carRegistrationYear,
            tripStartDate, tripStartTime, tripEndDate, tripEndTime,
            kilometerReadings, carReadings, accessories, orderStatus,
        } = req.body;

        const order = await Order.findById(orderId).session(session);
        if (!order) {
            await session.abortTransaction();
            session.endSession();
            return res.status(404).json({ message: 'Order not found' });
        }

        if (order.user.toString() !== req.user._id && !req.user.isAdmin) {
            await session.abortTransaction();
            session.endSession();
            return res.status(403).json({ message: 'Forbidden: You can only update your own orders' });
        }

        if (order.orderStatus !== 'Pending' && !req.user.isAdmin) {
            await session.abortTransaction();
            session.endSession();
            return res.status(403).json({ message: 'Forbidden: Only admins can update orders after confirmation' });
        }

        if (tripStartDate || tripStartTime || tripEndDate || tripEndTime) {
            const startDate = tripStartDate ? new Date(tripStartDate) : order.tripStartDate;
            const startTime = tripStartTime || order.tripStartTime;
            const endDate = tripEndDate ? new Date(tripEndDate) : order.tripEndDate;
            const endTime = tripEndTime || order.tripEndTime;

            const startDateTime = new Date(`${startDate.toISOString().split('T')[0]}T${startTime}:00Z`);
            const endDateTime = new Date(`${endDate.toISOString().split('T')[0]}T${endTime}:00Z`);

            if (startDateTime >= endDateTime) {
                await session.abortTransaction();
                session.endSession();
                return res.status(400).json({ message: 'Trip start date and time must be before end date and time' });
            }

            const conflictingOrders = await Order.find({
                car: order.car,
                _id: { $ne: orderId },
                $or: [
                    {
                        $and: [
                            { tripStartDate: { $lte: endDate } },
                            { tripEndDate: { $gte: startDate } },
                            {
                                $or: [
                                    { $and: [{ tripStartDate: { $eq: startDate } }, { tripStartTime: { $lte: endTime } }] },
                                    { $and: [{ tripEndDate: { $eq: endDate } }, { tripEndTime: { $gte: startTime } }] },
                                    { $and: [{ tripStartDate: { $lt: endDate } }, { tripEndDate: { $gt: startDate } }] }
                                ]
                            }
                        ]
                    }
                ]
            }).session(session);

            if (conflictingOrders.length > 0) {
                await session.abortTransaction();
                session.endSession();
                return res.status(400).json({ message: 'Updated dates and times conflict with existing bookings' });
            }

            if (tripStartDate) order.tripStartDate = tripStartDate;
            if (tripStartTime) order.tripStartTime = tripStartTime;
            if (tripEndDate) order.tripEndDate = tripEndDate;
            if (tripEndTime) order.tripEndTime = tripEndTime;
        }

        if (clientName) order.clientName = clientName;
        if (emailId) order.emailId = emailId;
        if (contactNumber) order.contactNumber = contactNumber;
        if (city) order.city = city;
        if (carName) order.carName = carName;
        if (carModel) order.carModel = carModel;
        if (carRegistrationNumber) order.carRegistrationNumber = carRegistrationNumber;
        if (leaseVehicleNumber) order.leaseVehicleNumber = leaseVehicleNumber;
        if (carRegistrationYear) order.carRegistrationYear = carRegistrationYear;
        if (kilometerReadings) order.kilometerReadings = kilometerReadings;
        if (carReadings) order.carReadings = carReadings;
        if (accessories) order.accessories = accessories;
        if (orderStatus) order.orderStatus = orderStatus;

        await order.save({ session });
        await session.commitTransaction();
        session.endSession();
        res.json(order);
    } catch (err) {
        await session.abortTransaction();
        session.endSession();
        console.error('Update order error:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

const extendOrder = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        if (!req.user || !req.user._id) {
            console.error('Authentication error: req.user is undefined or missing _id', { user: req.user });
            return res.status(401).json({ message: 'Unauthorized: No authenticated user found' });
        }

        if (!req.user.isAdmin) {
            await session.abortTransaction();
            session.endSession();
            return res.status(403).json({ message: 'Forbidden: Admin access required' });
        }

        const orderId = req.params.id;
        const { newTripEndDate, newTripEndTime } = req.body;

        if (!newTripEndDate || !newTripEndTime) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ message: 'New trip end date and time are required' });
        }

        const order = await Order.findById(orderId).session(session);
        if (!order) {
            await session.abortTransaction();
            session.endSession();
            return res.status(404).json({ message: 'Order not found' });
        }

        const currentEndDateTime = new Date(`${order.tripEndDate.toISOString().split('T')[0]}T${order.tripEndTime}:00Z`);
        const newEndDateTime = new Date(`${new Date(newTripEndDate).toISOString().split('T')[0]}T${newTripEndTime}:00Z`);

        if (newEndDateTime <= currentEndDateTime) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ message: 'New trip end date and time must be after the current end date and time' });
        }

        const conflictingOrders = await Order.find({
            car: order.car,
            _id: { $ne: orderId },
            $or: [
                {
                    $and: [
                        { tripStartDate: { $lte: new Date(newTripEndDate) } },
                        { tripEndDate: { $gte: order.tripStartDate } },
                        {
                            $or: [
                                { $and: [{ tripStartDate: { $eq: order.tripStartDate } }, { tripStartTime: { $lte: newTripEndTime } }] },
                                { $and: [{ tripEndDate: { $eq: new Date(newTripEndDate) } }, { tripEndTime: { $gte: order.tripStartTime } }] },
                                { $and: [{ tripStartDate: { $lt: new Date(newTripEndDate) } }, { tripEndDate: { $gt: order.tripStartDate } }] }
                            ]
                        }
                    ]
                }
            ]
        }).session(session);

        if (conflictingOrders.length > 0) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ message: 'Extension conflicts with existing bookings' });
        }

        order.tripEndDate = newTripEndDate;
        order.tripEndTime = newTripEndTime;

        await order.save({ session });
        await session.commitTransaction();
        session.endSession();
        res.json({ message: 'Order extended successfully', order });
    } catch (err) {
        await session.abortTransaction();
        session.endSession();
        console.error('Extend order error:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

const getCarBookings = async (req, res) => {
    try {
        const carId = req.params.id;
        const car = await Car.findById(carId);
        if (!car) {
            return res.status(404).json({ message: 'Car not found' });
        }

        const bookings = await Order.find({
            car: carId,
            orderStatus: { $in: ['Pending', 'Confirmed'] }
        }).select('tripStartDate tripStartTime tripEndDate tripEndTime orderStatus');

        res.json(bookings);
    } catch (err) {
        console.error('Get car bookings error:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

module.exports = { createOrder, getOrders, getAllOrders, deleteOrder, updateOrder, extendOrder, getCarBookings };