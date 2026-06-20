import express from "express";
import User from "../models/users.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { uploadUserPhoto } from "../middleware/upload.js";
import cloudinary from "../config/cloudinary.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const userRouter = express.Router();

// ======================================
// GET ALL USERS
// ======================================
userRouter.get("/", async (req, res) => {
  try {
    const users = await User.find({});
    res.status(200).json(users);
  } catch (error) {
    console.error("Error getting users:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ======================================
// CREATE USER
// ======================================
userRouter.post("/", async (req, res) => {
  try {
    const newUser = new User(req.body);
    await newUser.save();
    res.status(201).json({ message: "User created successfully", user: newUser });
  } catch (error) {
    console.error("Error creating user:", error);
    if (error.code === 11000) {
      return res.status(400).json({ message: "Email already exists" });
    }
    res.status(400).json({ message: "Invalid user data", error: error.message });
  }
});

// ======================================
// SIGNUP
// ======================================
userRouter.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ ...req.body, password: hashedPassword });
    await user.save();
    res.status(201).json({ message: "User created successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// ======================================
// LOGIN
// ======================================
userRouter.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.status(200).json({ message: "Login successful", token, userId: user._id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// ======================================
// GET PROFILE
// ======================================
userRouter.get("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    console.error("Error fetching profile:", error);
    res.status(500).json({ message: "Failed to fetch profile", error: error.message });
  }
});

// ======================================
// UPDATE PROFILE (with optional photo upload)
// ======================================
// Frontend must send multipart/form-data when including a photo:
//   const fd = new FormData();
//   fd.append("name", name);
//   fd.append("image", file);          // optional
//   fd.append("dailyGoals", JSON.stringify(dailyGoalsObj)); // see note below
//   api.put("/user/profile", fd, { headers: { "Content-Type": "multipart/form-data" } });
//
// If no photo is being changed, plain JSON still works fine (multer just
// sees no file and req.body is parsed normally by express.json()).
userRouter.put("/profile", authMiddleware, uploadUserPhoto.single("image"), async (req, res) => {
  try {
    const { dailyGoals, ...topLevel } = req.body;

    // Build a flat $set object so Mongoose merges nested fields
    // instead of replacing the entire dailyGoals subdocument.
    const setPayload = { ...topLevel };

    // dailyGoals arrives as a JSON string when sent via FormData (multipart
    // forms can't carry nested objects natively) — parse it back out.
    if (dailyGoals) {
      const parsedGoals =
        typeof dailyGoals === "string" ? JSON.parse(dailyGoals) : dailyGoals;

      Object.entries(parsedGoals).forEach(([k, v]) => {
        setPayload[`dailyGoals.${k}`] = v;
      });
    }

    // Handle new photo upload
    if (req.file) {
      const existing = await User.findById(req.userId).select("image");
      if (existing?.image?.public_id) {
        cloudinary.uploader.destroy(existing.image.public_id).catch(() => {});
      }
      setPayload.image = {
        url: req.file.path,
        public_id: req.file.filename,
      };
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.userId,
      { $set: setPayload },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Profile update error:", error);

    if (req.file?.filename) {
      cloudinary.uploader.destroy(req.file.filename).catch(() => {});
    }

    res.status(400).json({
      message: "Failed to update profile",
      error: error.message,
      errors: error.errors,
    });
  }
});


// ======================================
// UPDATE USER BY ID
// ======================================
userRouter.put("/:id", async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ message: "User updated successfully", user: updatedUser });
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(400).json({ message: "Failed to update user", error: error.message });
  }
});

// ======================================
// DELETE USER
// ======================================
userRouter.delete("/:id", async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);
    if (!deletedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Clean up their Cloudinary photo too
    if (deletedUser.image?.public_id) {
      cloudinary.uploader.destroy(deletedUser.image.public_id).catch(() => {});
    }

    res.status(200).json({ message: "User deleted successfully", user: deletedUser });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ message: "Failed to delete user", error: error.message });
  }
});

export default userRouter;