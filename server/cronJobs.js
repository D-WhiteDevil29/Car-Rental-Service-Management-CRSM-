const cron = require('node-cron');
const Order = require('./models/Order');
const Car = require('./models/Car');

const updateOrdersAndCars = async () => {
    const now = new Date();
    const currentDate = now.toISOString().split('T')[0];
    const currentTime = now.toTimeString().slice(0, 5);

    // Update ended orders to 'Completed'
    const endedOrders = await Order.find({
        orderStatus: 'Confirmed',
        $or: [
            { tripEndDate: { $lt: new Date(currentDate) } },
            {
                tripEndDate: { $eq: new Date(currentDate) },
                tripEndTime: { $lt: currentTime }
            }
        ]
    });

    for (const order of endedOrders) {
        order.orderStatus = 'Completed';
        await order.save();
    }

    // Update car availability
    const cars = await Car.find();
    for (const car of cars) {
        const activeOrders = await Order.find({
            car: car._id,
            orderStatus: 'Confirmed',
        });

        let isAvailable = true;
        for (const order of activeOrders) {
            const startDateTime = new Date(`${order.tripStartDate.toISOString().split('T')[0]}T${order.tripStartTime}:00Z`);
            const endDateTime = new Date(`${order.tripEndDate.toISOString().split('T')[0]}T${order.tripEndTime}:00Z`);
            if (startDateTime <= now && now <= endDateTime) {
                isAvailable = false;
                break;
            }
        }
        car.available = isAvailable;
        await car.save();
    }
};

// Run every minute
cron.schedule('* * * * *', updateOrdersAndCars);

module.exports = { updateOrdersAndCars };