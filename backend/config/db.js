import mongoose from "mongoose";
import dns from 'dns';


dns.setServers(["1.1.1.1","8.8.8.8"]);

export async function connectDB() {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`MongoDB connection error: ${err.message}`);
    process.exit(1);
  }
}
