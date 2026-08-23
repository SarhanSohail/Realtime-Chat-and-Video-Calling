import mongoose from "mongoose";
import { logger } from "../lib/logger.js";

export async function connectDB() {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    logger.info(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}
