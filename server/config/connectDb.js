import mongoose from "mongoose";

/**
 * Connects the backend to MongoDB Atlas using the MONGODB_URL environment variable.
 * Exits the process if the URL is missing or the connection fails.
 */
const connectDB = async () => {
  const mongoUrl = process.env.MONGODB_URL;

  if (!mongoUrl) {
    console.error("MongoDB connection error: MONGODB_URL is not defined in .env");
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(mongoUrl);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
