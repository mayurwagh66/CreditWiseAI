const mongoose = require('mongoose');

let cachedPromise = global.__creditwiseMongoosePromise || null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/creditwise_ai';

  if (!cachedPromise) {
    cachedPromise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 10000,
      })
      .then((conn) => {
        console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
        return conn;
      })
      .catch((error) => {
        cachedPromise = null;
        global.__creditwiseMongoosePromise = null;
        console.error(`MongoDB connection error: ${error.message}`);
        throw error;
      });
    global.__creditwiseMongoosePromise = cachedPromise;
  }

  return cachedPromise;
};

module.exports = connectDB;
