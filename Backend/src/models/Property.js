// src/models/Property.js
import mongoose from "mongoose";

const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    price: Number,
    location: String,
    images: { type: [String], default: [] },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    // references to users (these are what .populate('owner') expects)
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    // any other fields...
  },
  { timestamps: true }
);

// Prevent OverwriteModelError during hot reload
const Property =
  mongoose.models.Property || mongoose.model("Property", propertySchema);

export default Property;
