const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = async () => {
    try {
        // Warning: Using a placeholder URI. The user needs to provide a valid MongoDB connection string.
        const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/sharesphere');
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error connecting to MongoDB: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;
