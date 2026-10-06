const mongoose = require('mongoose');

async function connectDB() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not configured');
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
  } catch (error) {
    if (error.message && /bad auth|authentication failed/i.test(error.message)) {
      throw new Error('MongoDB authentication failed. Check the Atlas database username, password, and URL-encoded special characters in MONGO_URI.');
    }
    throw new Error(`MongoDB connection failed: ${error.message}`);
  }
}

module.exports = connectDB;
