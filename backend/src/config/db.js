const dns = require('dns');
const mongoose = require('mongoose');
const env = require('./env');

/**
 * Establishes the Mongoose connection to MongoDB.
 */
async function connectDB() {
  if (env.mongodbUri.startsWith('mongodb+srv://')) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(env.mongodbUri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
}

module.exports = { connectDB };
