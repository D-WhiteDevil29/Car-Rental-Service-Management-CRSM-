// import mongoose from "mongoose";
const mongoose = require('mongoose');

const ConnectDB = async () => {
    try {
        const connection = await mongoose.connect(process.env.MONGO_URI, {
            dbName: 'CRSM'
        });
        if (connection) {
            console.log('Database Connected Successfully !!!');
            return connection;
        }
    } catch (error) {
        console.log("Error in connecting the database...", error);
        return;
    }
}

module.exports = ConnectDB;


