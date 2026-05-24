import express from "express";
import User from "../models/users.js";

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

    res.status(500).json({
      message: "Internal server error"
    });
  }
});


// ======================================
// CREATE USER
// ======================================

userRouter.post("/", async (req, res) => {
  try {

    const newUser = new User(req.body);

    await newUser.save();

    res.status(201).json({
      message: "User created successfully",
      user: newUser
    });

  } catch (error) {

    console.error("Error creating user:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: "Email already exists"
      });
    }

    res.status(400).json({
      message: "Invalid user data",
      error: error.message
    });
  }
});


// ======================================
// UPDATE USER
// ======================================

userRouter.put("/:id", async (req, res) => {
  try {

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedUser) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json({
      message: "User updated successfully",
      user: updatedUser
    });

  } catch (error) {

    console.error("Error updating user:", error);

    res.status(400).json({
      message: "Failed to update user",
      error: error.message
    });
  }
});


// ======================================
// DELETE USER
// ======================================

userRouter.delete("/:id", async (req, res) => {
  try {

    const deletedUser = await User.findByIdAndDelete(
      req.params.id
    );

    if (!deletedUser) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json({
      message: "User deleted successfully",
      user: deletedUser
    });

  } catch (error) {

    console.error("Error deleting user:", error);

    res.status(500).json({
      message: "Failed to delete user",
      error: error.message
    });
  }
});

export default userRouter;