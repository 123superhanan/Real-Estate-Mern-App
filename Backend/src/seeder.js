import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import Property from "./models/Property.js";
import mockProperties from "./data/mockProperties.js";

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    console.log("🌱 Seeding database...");

    //  Clear old data
    await Property.deleteMany();
    console.log(" Old properties removed");

    //  Insert mock data
    await Property.insertMany(mockProperties);
    console.log(" Mock properties added!");

    process.exit();
  } catch (err) {
    console.error(" Seeding failed:", err);
    process.exit(1);
  }
};

seedData();
