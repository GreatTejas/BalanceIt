import express from "express";
import Item from "../models/items.js";
import upload from "../middleware/upload.js";
import cloudinary from "../Config/cloudinary.js";

const itemsRouter = express.Router();

itemsRouter.get("/", async (req, res) => {
  try {
    const items = await Item.find({});
    res.status(200).json(items);
  } catch (error) {
    console.error("Error in get items", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ======================================
// CREATE ITEM (with image upload)
// ======================================
itemsRouter.post("/", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Image is required" });
    }

    const { itemName, unit, ...nutrientFields } = req.body;

    if (!itemName || !unit) {
      return res.status(400).json({ message: "itemName and unit are required" });
    }

    const newItem = new Item({
      itemName,
      unit,
      image: {
        url: req.file.path,
        public_id: req.file.filename,
      },
      ...Object.fromEntries(
        Object.entries(nutrientFields).map(([k, v]) => [k, Number(v) || 0])
      ),
    });

    await newItem.save();

    res.status(201).json({
      message: "New item created successfully",
      item: newItem,
    });
  } catch (error) {
    console.error("Error creating item", error);

    if (req.file?.filename) {
      cloudinary.uploader.destroy(req.file.filename).catch(() => {});
    }

    if (error.code === 11000) {
      return res.status(400).json({ message: "Item already exists" });
    }

    res.status(400).json({ message: "Invalid item data", error: error.message });
  }
});

itemsRouter.put("/:id", upload.single("image"), async (req, res) => {
  try {
    const { itemName, unit, ...nutrientFields } = req.body;

    const updates = {
      ...(itemName && { itemName }),
      ...(unit && { unit }),
      ...Object.fromEntries(
        Object.entries(nutrientFields).map(([k, v]) => [k, Number(v) || 0])
      ),
    };

    if (req.file) {
      const existing = await Item.findById(req.params.id);
      if (existing?.image?.public_id) {
        cloudinary.uploader.destroy(existing.image.public_id).catch(() => {});
      }
      updates.image = {
        url: req.file.path,
        public_id: req.file.filename,
      };
    }

    const updatedItem = await Item.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedItem) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.status(200).json({
      message: "Item updated successfully",
      item: updatedItem,
    });
  } catch (error) {
    console.error("Error updating item:", error);

    if (req.file?.filename) {
      cloudinary.uploader.destroy(req.file.filename).catch(() => {});
    }

    if (error.code === 11000) {
      return res.status(400).json({ message: "Item name already exists" });
    }

    res.status(400).json({ message: "Failed to update item", error: error.message });
  }
});

itemsRouter.delete("/:id", async (req, res) => {
  try {
    const deletedItem = await Item.findByIdAndDelete(req.params.id);

    if (!deletedItem) {
      return res.status(404).json({ message: "Item not found" });
    }

    if (deletedItem.image?.public_id) {
      cloudinary.uploader.destroy(deletedItem.image.public_id).catch(() => {});
    }

    res.status(200).json({
      message: "Item deleted successfully",
      item: deletedItem,
    });
  } catch (error) {
    console.error("Error deleting item:", error);
    res.status(500).json({
      message: "Failed to delete item",
      error: error.message,
    });
  }
});

export default itemsRouter;
