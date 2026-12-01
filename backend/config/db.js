
import mongoose from "mongoose";

let connectionPromise = null;

const connectDB = async () => {
  // Reuse an established connection
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  // Reuse a connection attempt already in progress
  if (mongoose.connection.readyState === 2 && connectionPromise) {
    return connectionPromise;
  }

  // Start a fresh connection
  connectionPromise = mongoose
    .connect(process.env.MONGODB_URI)
    .then((connection) => {
      console.log(
        `MongoDB Connected: ${connection.connection.host}`
      );

      return connection;
    })
    .catch((error) => {
      connectionPromise = null;

      console.error("MongoDB Connection Failed:", error.message);

      throw error;
    });

  return connectionPromise;
};

export default connectDB;
