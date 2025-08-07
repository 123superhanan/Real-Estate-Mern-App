// routes/auth.js
import express from "express";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { body, validationResult } from "express-validator";

const router = express.Router();

// JWT Generator
const generateToken = (user) => {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "15m",
    issuer: "your-app",
  });
};

// Validation middleware
const validate = (validations) => {
  return async (req, res, next) => {
    await Promise.all(validations.map((v) => v.run(req)));
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  };
};

const SALT_ROUNDS = parseInt(process.env.SALT_ROUNDS || "10", 10);

/**
 * SIGNUP — accepts client role (user | owner | agent | admin)
 */
router.post(
  "/signup",
  validate([
    body("name").notEmpty().trim().escape(),
    body("email").isEmail().normalizeEmail(),
    body("password")
      .isLength({ min: 8 })
      .matches(/[A-Z]/)
      .withMessage("must contain an uppercase letter")
      .matches(/[0-9]/)
      .withMessage("must contain a number")
      .matches(/[\W_]/)
      .withMessage("must contain a special character"),
    // allow client to request one of these roles
    body("role").optional().isIn(["user", "owner", "agent", "admin"]),
  ]),
  async (req, res) => {
    try {
      const { name, email, password } = req.body;
      // take client role if valid; default to 'user'
      const clientRole = (req.body.role || "user").toString();
      const role = ["user", "owner", "agent", "admin"].includes(clientRole)
        ? clientRole
        : "user";

      const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

      const user = await User.create({
        name,
        email,
        password: hashedPassword,
        role,
      });

      return res.status(201).json({
        success: true,
        message: "Signup successful.",
        token: generateToken(user),
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (err) {
      if (err.code === 11000) {
        return res.status(409).json({
          success: false,
          message: "Email already registered",
          field: "email",
        });
      }
      console.error("Signup error:", err);
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

/**
 * LOGIN
 */
router.post(
  "/login",
  validate([
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 6 }),
  ]),
  async (req, res) => {
    try {
      const { email, password } = req.body;

      const user = await User.findOne({ email }).select("+password");
      if (!user) {
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res
          .status(401)
          .json({ success: false, message: "Invalid credentials" });
      }

      return res.status(200).json({
        success: true,
        message: "Login successful",
        token: generateToken(user),
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (err) {
      console.error("Login error:", err);
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

export default router;
