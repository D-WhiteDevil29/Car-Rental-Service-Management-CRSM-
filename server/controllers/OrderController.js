const { default: mongoose } = require('mongoose');
const Order = require('../models/Order');
const Car   = require('../models/Car');

const emitOrderStatusUpdate = (req, order) => {
    const io = req.app.get('io');
    if (!io) return;
    io.emit('orderStatusUpdated', {
        orderId:  order._id,
        carName:  order.carName,
        carModel: order.carModel,
        newStatus: order.orderStatus,
        userId:   order.user.toString(),
    });
};

const createOrder = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const {
            clientName, emailId, contactNumber, city, carName, carModel,
            carRegistrationNumber, leaseVehicleNumber, carRegistrationYear,
            tripStartDate, tripStartTime, tripEndDate, tripEndTime,
            kilometerReadings, carReadings, accessories, orderStatus, carId, bannerImage,
        } = req.body;

        const requiredFields = [
            clientName, emailId, contactNumber, city, carName, carModel,
            carRegistrationNumber, leaseVehicleNumber, carRegistrationYear,
            tripStartDate, tripStartTime, tripEndDate, tripEndTime,
            kilometerReadings, carReadings, accessories, carId,
        ];

        if (requiredFields.some(f => f === undefined || f === null || f === '')) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ message: 'All fields are required including carId' });
        }

        if (!req.user?._id) {
            await session.abortTransaction();
            session.endSession();
            return res.status(401).json({ message: 'Unauthorized: no authenticated user' });
        }

        const car = await Car.findById(carId).session(session);
        if (!car) {
            await session.abortTransaction();
            session.endSession();
            return res.status(404).json({ message: 'Car not found' });
        }

        const startDateTime = new Date(`${new Date(tripStartDate).toISOString().split('T')[0]}T${tripStartTime}:00Z`);
        const endDateTime   = new Date(`${new Date(tripEndDate).toISOString().split('T')[0]}T${tripEndTime}:00Z`);

        if (startDateTime >= endDateTime) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ message: 'Trip start must be before end' });
        }

        const conflict = await Order.findOne({
            car: carId,
            orderStatus: { $in: ['Pending', 'Confirmed'] },
            $or: [
                { tripStartDate: { $lt: new Date(tripEndDate) },   tripEndDate: { $gt: new Date(tripStartDate) } },
            ],
        }).session(session);

        if (conflict) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ message: 'Car is not available for the selected dates' });
        }

        const order = new Order({
            clientName, emailId, contactNumber, city, carName, carModel,
            carRegistrationNumber, leaseVehicleNumber, carRegistrationYear,
            tripStartDate, tripStartTime, tripEndDate, tripEndTime,
            kilometerReadings, carReadings, accessories,
            orderStatus: orderStatus || 'Pending',
            user: req.user._id,
            car: carId,
            bannerImage: bannerImage || car.banner_image || '',
            price_per_day: car.price_per_day,
            carType: car.type,
        });

        await order.save({ session });
        await session.commitTransaction();
        session.endSession();
        return res.status(201).json(order);
    } catch (err) {
        await session.abortTransaction();
        session.endSession();
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
};

const getOrders = async (req, res) => {
    try {
        if (!req.user?._id) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
        return res.json(orders);
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
};

const getAllOrders = async (req, res) => {
    try {
        if (!req.user?._id) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        if (!req.user.isAdmin) {
            return res.status(403).json({ message: 'Admin access required' });
        }
        const orders = await Order.find({}).sort({ createdAt: -1 }).populate('user', 'username email');
        return res.json(orders);
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
};

const deleteOrder = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        if (!req.user?._id) {
            await session.abortTransaction();
            session.endSession();
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const order = await Order.findById(req.params.id).session(session);
        if (!order) {
            await session.abortTransaction();
            session.endSession();
            return res.status(404).json({ message: 'Order not found' });
        }

        if (order.user.toString() !== req.user._id && !req.user.isAdmin) {
            await session.abortTransaction();
            session.endSession();
            return res.status(403).json({ message: 'You can only delete your own orders' });
        }

        if (order.orderStatus !== 'Pending' && !req.user.isAdmin) {
            await session.abortTransaction();
            session.endSession();
            return res.status(403).json({ message: 'Only pending orders can be cancelled by users' });
        }

        await Order.deleteOne({ _id: req.params.id }, { session });
        await session.commitTransaction();
        session.endSession();
        return res.json({ message: 'Order deleted successfully' });
    } catch (err) {
        await session.abortTransaction();
        session.endSession();
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
};

const updateOrder = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        if (!req.user?._id) {
            await session.abortTransaction();
            session.endSession();
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const order = await Order.findById(req.params.id).session(session);
        if (!order) {
            await session.abortTransaction();
            session.endSession();
            return res.status(404).json({ message: 'Order not found' });
        }

        if (order.user.toString() !== req.user._id && !req.user.isAdmin) {
            await session.abortTransaction();
            session.endSession();
            return res.status(403).json({ message: 'You can only update your own orders' });
        }

        if (order.orderStatus !== 'Pending' && !req.user.isAdmin) {
            await session.abortTransaction();
            session.endSession();
            return res.status(403).json({ message: 'Only pending orders can be edited by users' });
        }

        const {
            clientName, emailId, contactNumber, city, carName, carModel,
            carRegistrationNumber, leaseVehicleNumber, carRegistrationYear,
            tripStartDate, tripStartTime, tripEndDate, tripEndTime,
            kilometerReadings, carReadings, accessories, orderStatus,
        } = req.body;

        if (tripStartDate || tripStartTime || tripEndDate || tripEndTime) {
            const startDate = tripStartDate ? new Date(tripStartDate) : order.tripStartDate;
            const startTime = tripStartTime || order.tripStartTime;
            const endDate   = tripEndDate   ? new Date(tripEndDate)   : order.tripEndDate;
            const endTime   = tripEndTime   || order.tripEndTime;

            const startDateTime = new Date(`${startDate.toISOString().split('T')[0]}T${startTime}:00Z`);
            const endDateTime   = new Date(`${endDate.toISOString().split('T')[0]}T${endTime}:00Z`);

            if (startDateTime >= endDateTime) {
                await session.abortTransaction();
                session.endSession();
                return res.status(400).json({ message: 'Trip start must be before end' });
            }

            const conflict = await Order.findOne({
                car: order.car,
                _id: { $ne: req.params.id },
                orderStatus: { $in: ['Pending', 'Confirmed'] },
                tripStartDate: { $lt: endDate },
                tripEndDate:   { $gt: startDate },
            }).session(session);

            if (conflict) {
                await session.abortTransaction();
                session.endSession();
                return res.status(400).json({ message: 'Updated dates conflict with an existing booking' });
            }

            if (tripStartDate) order.tripStartDate = tripStartDate;
            if (tripStartTime) order.tripStartTime = tripStartTime;
            if (tripEndDate)   order.tripEndDate   = tripEndDate;
            if (tripEndTime)   order.tripEndTime   = tripEndTime;
        }

        const prevStatus = order.orderStatus;

        if (clientName)             order.clientName             = clientName;
        if (emailId)                order.emailId                = emailId;
        if (contactNumber)          order.contactNumber          = contactNumber;
        if (city)                   order.city                   = city;
        if (carName)                order.carName                = carName;
        if (carModel)               order.carModel               = carModel;
        if (carRegistrationNumber)  order.carRegistrationNumber  = carRegistrationNumber;
        if (leaseVehicleNumber)     order.leaseVehicleNumber     = leaseVehicleNumber;
        if (carRegistrationYear)    order.carRegistrationYear    = carRegistrationYear;
        if (kilometerReadings)      order.kilometerReadings      = kilometerReadings;
        if (carReadings)            order.carReadings            = carReadings;
        if (accessories)            order.accessories            = accessories;
        if (orderStatus)            order.orderStatus            = orderStatus;

        await order.save({ session });
        await session.commitTransaction();
        session.endSession();

        if (orderStatus && orderStatus !== prevStatus) {
            emitOrderStatusUpdate(req, order);
        }

        return res.json(order);
    } catch (err) {
        await session.abortTransaction();
        session.endSession();
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
};

const extendOrder = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        if (!req.user?._id) {
            await session.abortTransaction();
            session.endSession();
            return res.status(401).json({ message: 'Unauthorized' });
        }
        if (!req.user.isAdmin) {
            await session.abortTransaction();
            session.endSession();
            return res.status(403).json({ message: 'Admin access required' });
        }

        const { newTripEndDate, newTripEndTime } = req.body;
        if (!newTripEndDate || !newTripEndTime) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ message: 'New end date and time are required' });
        }

        const order = await Order.findById(req.params.id).session(session);
        if (!order) {
            await session.abortTransaction();
            session.endSession();
            return res.status(404).json({ message: 'Order not found' });
        }

        const currentEnd = new Date(`${order.tripEndDate.toISOString().split('T')[0]}T${order.tripEndTime}:00Z`);
        const newEnd     = new Date(`${new Date(newTripEndDate).toISOString().split('T')[0]}T${newTripEndTime}:00Z`);

        if (newEnd <= currentEnd) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ message: 'New end must be after current end' });
        }

        const conflict = await Order.findOne({
            car: order.car,
            _id: { $ne: req.params.id },
            orderStatus: { $in: ['Pending', 'Confirmed'] },
            tripStartDate: { $lt: new Date(newTripEndDate) },
            tripEndDate:   { $gt: order.tripStartDate },
        }).session(session);

        if (conflict) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ message: 'Extension conflicts with an existing booking' });
        }

        order.tripEndDate = newTripEndDate;
        order.tripEndTime = newTripEndTime;

        await order.save({ session });
        await session.commitTransaction();
        session.endSession();

        emitOrderStatusUpdate(req, order);

        return res.json({ message: 'Order extended successfully', order });
    } catch (err) {
        await session.abortTransaction();
        session.endSession();
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
};

const getCarBookings = async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);
        if (!car) {
            return res.status(404).json({ message: 'Car not found' });
        }

        const bookings = await Order.find({
            car: req.params.id,
            orderStatus: { $in: ['Pending', 'Confirmed'] },
        }).select('tripStartDate tripStartTime tripEndDate tripEndTime orderStatus');

        return res.json(bookings);
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
};

module.exports = { createOrder, getOrders, getAllOrders, deleteOrder, updateOrder, extendOrder, getCarBookings };
