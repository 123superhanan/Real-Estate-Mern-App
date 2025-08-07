// routes/admin.js
import express from "express";
import mongoose from "mongoose";
import User from "../models/User.js";
import Property from "../models/Property.js";
import { protect } from "../middleware/auth.js";
import { body, query, param, validationResult } from "express-validator";

const router = express.Router();

// helper to handle validationResult
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });
  next();
};

/**
 * GET /api/admin/stats
 * returns quick counts used by the dashboard
 */
router.get("/stats", protect(["admin"]), async (req, res) => {
  try {
    const totalProperties = await Property.countDocuments();
    const approved = await Property.countDocuments({ status: "approved" });
    const pending = await Property.countDocuments({ status: "pending" });
    const rejected = await Property.countDocuments({ status: "rejected" });

    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ status: "active" });
    const admins = await User.countDocuments({ role: "admin" });
    const agents = await User.countDocuments({ role: "agent" });

    return res.json({
      success: true,
      stats: {
        totalProperties,
        approved,
        pending,
        rejected,
        totalUsers,
        activeUsers,
        admins,
        agents,
      },
    });
  } catch (err) {
    console.error("Admin stats error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/**
 * GET /api/admin/properties
 * list properties with optional search, status filter, pagination
 */
router.get(
  "/properties",
  protect(["admin"]),
  [
    query("q").optional().isString(),
    query("status").optional().isIn(["pending", "approved", "rejected"]),
    query("page").optional().toInt(),
    query("limit").optional().toInt(),
  ],
  validate,
  async (req, res) => {
    try {
      const { q, status, page = 1, limit = 20 } = req.query;
      const filter = {};
      if (status) filter.status = status;
      if (q) {
        const re = new RegExp(q, "i");
        filter.$or = [{ title: re }, { location: re }, { "agent.name": re }];
      }

      const skip = (Math.max(1, page) - 1) * limit;
      const [items, total] = await Promise.all([
        Property.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        Property.countDocuments(filter),
      ]);

      res.json({
        success: true,
        items,
        meta: { total, page: Number(page), limit: Number(limit) },
      });
    } catch (err) {
      console.error("Admin properties list error:", err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }
);

/**
 * PATCH /api/admin/properties/:id/approve
 * PATCH /api/admin/properties/:id/reject
 * DELETE /api/admin/properties/:id
 */
router.patch(
  "/properties/:id/approve",
  protect(["admin"]),
  async (req, res) => {
    try {
      const { id } = req.params;
      const property = await Property.findByIdAndUpdate(
        id,
        { status: "approved" },
        { new: true }
      );
      if (!property)
        return res
          .status(404)
          .json({ success: false, message: "Property not found" });
      return res.json({ success: true, property });
    } catch (err) {
      console.error("Approve property error:", err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }
);

router.patch("/properties/:id/reject", protect(["admin"]), async (req, res) => {
  try {
    const { id } = req.params;
    const property = await Property.findByIdAndUpdate(
      id,
      { status: "rejected" },
      { new: true }
    );
    if (!property)
      return res
        .status(404)
        .json({ success: false, message: "Property not found" });
    return res.json({ success: true, property });
  } catch (err) {
    console.error("Reject property error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.delete("/properties/:id", protect(["admin"]), async (req, res) => {
  try {
    const { id } = req.params;
    const property = await Property.findByIdAndDelete(id);
    if (!property)
      return res
        .status(404)
        .json({ success: false, message: "Property not found" });
    return res.json({ success: true, message: "Property deleted" });
  } catch (err) {
    console.error("Delete property error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/**
 * USER MANAGEMENT
 * GET /api/admin/users
 * PATCH /api/admin/users/:id/role  -> change user role
 * PATCH /api/admin/users/:id/status -> suspend/activate
 * DELETE /api/admin/users/:id -> soft-delete or hard delete
 */
router.get(
  "/users",
  protect(["admin"]),
  [
    query("q").optional().isString(),
    query("page").optional().toInt(),
    query("limit").optional().toInt(),
  ],
  validate,
  async (req, res) => {
    try {
      const { q, page = 1, limit = 20 } = req.query;
      const filter = {};
      if (q) {
        const re = new RegExp(q, "i");
        filter.$or = [{ name: re }, { email: re }, { role: re }];
      }
      const skip = (Math.max(1, page) - 1) * limit;
      const [items, total] = await Promise.all([
        User.find(filter)
          .select("-password")
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        User.countDocuments(filter),
      ]);
      res.json({
        success: true,
        items,
        meta: { total, page: Number(page), limit: Number(limit) },
      });
    } catch (err) {
      console.error("Admin users list error:", err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }
);

router.patch(
  "/users/:id/role",
  protect(["admin"]),
  [
    param("id").isMongoId(),
    body("role").isIn(["user", "owner", "agent", "admin"]),
  ],
  validate,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { role } = req.body;
      if (!mongoose.Types.ObjectId.isValid(id))
        return res.status(400).json({ success: false, message: "Invalid id" });

      const user = await User.findByIdAndUpdate(
        id,
        { role },
        { new: true }
      ).select("-password");
      if (!user)
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      return res.json({ success: true, user });
    } catch (err) {
      console.error("Change role error:", err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }
);

router.patch(
  "/users/:id/status",
  protect(["admin"]),
  [
    param("id").isMongoId(),
    body("status").isIn(["active", "suspended", "deleted"]),
  ],
  validate,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const user = await User.findByIdAndUpdate(
        id,
        { status },
        { new: true }
      ).select("-password");
      if (!user)
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      return res.json({ success: true, user });
    } catch (err) {
      console.error("Change status error:", err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }
);

router.delete("/users/:id", protect(["admin"]), async (req, res) => {
  try {
    const { id } = req.params;
    // Soft delete recommended: mark status deleted instead of remove
    const user = await User.findByIdAndUpdate(
      id,
      { status: "deleted" },
      { new: true }
    ).select("-password");
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    return res.json({ success: true, message: "User soft-deleted", user });
  } catch (err) {
    console.error("Delete user error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

export default router;
