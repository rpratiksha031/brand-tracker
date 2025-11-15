const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { authLimiter, validate, schemas } = require("../middleware/security");

// Register with rate limiting and validation
router.post(
  "/register",
  authLimiter,
  validate(schemas.auth.register),
  async (req, res) => {
    try {
      const { name, email, password } = req.validatedBody;

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res
          .status(400)
          .json({ success: false, error: "Email already exists" });
      }

      const user = new User({ name, email, password });
      await user.save();

      const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
        expiresIn: "7d",
      });

      res.status(201).json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }
);

// Login with rate limiting and validation
router.post(
  "/login",
  authLimiter,
  validate(schemas.auth.login),
  async (req, res) => {
    try {
      const { email, password } = req.validatedBody;

      const user = await User.findOne({ email });
      if (!user) {
        return res
          .status(401)
          .json({ success: false, error: "Invalid credentials" });
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res
          .status(401)
          .json({ success: false, error: "Invalid credentials" });
      }

      const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
        expiresIn: "7d",
      });

      res.json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }
);

module.exports = router;
