// src/routes/propertyRoutes.js
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import Property from "../models/Property.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Use project root's public/uploads to avoid mismatches
const uploadsDir = path.join(process.cwd(), "public", "uploads");
// ensure uploads directory exists
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    // consider using uuid if you want stronger uniqueness
    cb(null, `${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png/;
    const extname = filetypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimetype = filetypes.test(file.mimetype);
    if (extname && mimetype) cb(null, true);
    else cb(new Error("Only images (JPEG, JPG, PNG) are allowed"));
  },
});

// Create property endpoint
router.post(
  "/",
  protect(["owner", "admin"]),
  // multer will populate req.files
  upload.array("images", 8),
  async (req, res) => {
    try {
      // Convert form data to proper types
      const propertyData = {
        ...req.body,
        price: req.body.price ? parseFloat(req.body.price) : undefined,
        bedrooms: req.body.bedrooms ? parseInt(req.body.bedrooms) : undefined,
        bathrooms: req.body.bathrooms
          ? parseInt(req.body.bathrooms)
          : undefined,
        area: req.body.area ? parseInt(req.body.area) : undefined,
        owner: req.user.id,
        // save public URL path to images
        images: (req.files || []).map((file) => `/uploads/${file.filename}`),
      };

      const property = await Property.create(propertyData);
      const populated = await Property.findById(property._id).populate(
        "owner",
        "name email"
      );
      res.status(201).json({ success: true, property: populated });
    } catch (error) {
      console.error("Property creation error:", error);
      // If multer threw an error it may have been handled earlier; handle generically
      res.status(500).json({
        success: false,
        message: error.message || "Failed to create property",
      });
    }
  }
);

// (optional) multer error handler: catches file too large / invalid file types
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    // Multer-specific errors
    return res.status(400).json({ success: false, message: err.message });
  }
  if (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
  next();
});

// Get all properties
router.get("/", async (req, res) => {
  try {
    const properties = await Property.find({})
      .populate("owner", "name email")
      .sort({ createdAt: -1 });
    res.json({ success: true, properties });
  } catch (error) {
    console.error("Fetch properties error:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch properties" });
  }
});
// Get single property by id
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    // Optionally validate id format if using mongoose:
    // if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ success: false, message: 'Invalid id' });

    const property = await Property.findById(id).populate(
      "owner",
      "name email"
    );

    if (!property) {
      return res
        .status(404)
        .json({ success: false, message: "Property not found" });
    }

    res.json({ success: true, property });
  } catch (error) {
    console.error("Fetch single property error:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch property" });
  }
});
// propertyRoutes.js

const BACKEND_ORIGIN = process.env.BACKEND_ORIGIN || "http://localhost:5000";

// Create property endpoint
router.post(
  "/",
  protect(["owner", "admin"]),
  upload.array("images", 8),
  async (req, res) => {
    try {
      const propertyData = {
        ...req.body,
        price: parseFloat(req.body.price),
        bedrooms: parseInt(req.body.bedrooms),
        bathrooms: parseInt(req.body.bathrooms),
        area: parseInt(req.body.area),
        owner: req.user.id,
        images:
          req.files?.map(
            (file) => `${BACKEND_ORIGIN}/uploads/${file.filename}`
          ) || [],
      };

      const property = await Property.create(propertyData);
      res.status(201).json({
        success: true,
        property: await Property.findById(property._id).populate(
          "owner",
          "name email"
        ),
      });
    } catch (error) {
      console.error("Property creation error:", error);
      res.status(500).json({
        success: false,
        message: error.message || "Failed to create property",
      });
    }
  }
);

export default router;
