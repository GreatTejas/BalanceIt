import express from "express";
import DailyStat from "../models/dailyStats.js";
import Item from "../models/items.js";


const dailyStatsRouter = express.Router();


// ======================================
// GET ALL DAILY STATS
// ======================================

dailyStatsRouter.get("/", async (req, res) => {
  try {
    const stats = await DailyStat.find({})
      .populate("userId", "name email")
      .populate("consumedItems.itemId");

    res.status(200).json(stats);
  } catch (error) {
    console.error("Error getting daily stats:", error);

    res.status(500).json({
      message: "Internal server error"
    });
  }
});


// ======================================
// CREATE DAILY STAT
// ======================================

dailyStatsRouter.post("/", async (req, res) => {
  try {
    const newDailyStat = new DailyStat(req.body);

    await newDailyStat.save();

    res.status(201).json({
      message: "Daily stat created successfully",
      dailyStat: newDailyStat
    });
  } catch (error) {
    console.error("Error creating daily stat:", error);

    res.status(400).json({
      message: "Invalid daily stat data",
      error: error.message
    });
  }
});


// ======================================
// UPDATE DAILY STAT
// ======================================

dailyStatsRouter.put("/:id", async (req, res) => {
  try {
    const updatedDailyStat = await DailyStat.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedDailyStat) {
      return res.status(404).json({
        message: "Daily stat not found"
      });
    }

    res.status(200).json({
      message: "Daily stat updated successfully",
      dailyStat: updatedDailyStat
    });
  } catch (error) {
    console.error("Error updating daily stat:", error);

    res.status(400).json({
      message: "Failed to update daily stat",
      error: error.message
    });
  }
});


// ======================================
// DELETE DAILY STAT
// ======================================

dailyStatsRouter.delete("/:id", async (req, res) => {
  try {
    const deletedDailyStat = await DailyStat.findByIdAndDelete(
      req.params.id
    );

    if (!deletedDailyStat) {
      return res.status(404).json({
        message: "Daily stat not found"
      });
    }

    res.status(200).json({
      message: "Daily stat deleted successfully",
      dailyStat: deletedDailyStat
    });
  } catch (error) {
    console.error("Error deleting daily stat:", error);

    res.status(500).json({
      message: "Failed to delete daily stat",
      error: error.message
    });
  }
});


// ======================================
// GET LAST 7 DAYS STATS OF USER
// ======================================

dailyStatsRouter.get("/user/:userId/last7days", async (req, res) => {
  try {
    const stats = await DailyStat.find({
      userId: req.params.userId
    })
      .sort({ createdAt: -1 })
      .limit(7);

    res.status(200).json(stats);
  } catch (error) {
    console.error("Error fetching last 7 days stats:", error);

    res.status(500).json({
      message: "Failed to fetch stats",
      error: error.message
    });
  }
});

dailyStatsRouter.post("/add-food", async (req, res) => {
  try {

    const {
      userId,
      itemId,
      quantity,
      date
    } = req.body;

    // ==========================================
    // VALIDATION
    // ==========================================

    if (!userId || !itemId || !quantity || !date) {
      return res.status(400).json({
        message: "userId, itemId, quantity and date are required"
      });
    }

    // ==========================================
    // FIND ITEM
    // ==========================================

    const item = await Item.findById(itemId);

    if (!item) {
      return res.status(404).json({
        message: "Food item not found"
      });
    }

    // ==========================================
    // MULTIPLY VALUES BY QUANTITY
    // ==========================================

    const multiplier = quantity;

    // ==========================================
    // UPDATE DAILY STATS
    // ==========================================

    const updatedDailyStat = await DailyStat.findOneAndUpdate(

      {
        userId,
        date
      },

      {
        // ======================================
        // INCREMENT TOTALS
        // ======================================

        $inc: {

          totalCalories: item.calories * multiplier,
          totalProtein: item.protein * multiplier,
          totalCarbohydrates: item.carbohydrates * multiplier,
          totalFat: item.fat * multiplier,
          totalSaturatedFat: item.saturatedFat * multiplier,

          totalSugar: item.totalSugar * multiplier,
          totalAddedSugar: item.addedSugar * multiplier,
          totalFiber: item.fiber * multiplier,

          totalCalcium: item.calcium * multiplier,
          totalIron: item.iron * multiplier,
          totalMagnesium: item.magnesium * multiplier,
          totalPotassium: item.potassium * multiplier,
          totalSodium: item.sodium * multiplier,
          totalZinc: item.zinc * multiplier,
          totalPhosphorus: item.phosphorus * multiplier,
          totalIodine: item.iodine * multiplier,

          totalVitaminA: item.vitaminA * multiplier,
          totalVitaminB1: item.vitaminB1 * multiplier,
          totalVitaminB2: item.vitaminB2 * multiplier,
          totalVitaminB3: item.vitaminB3 * multiplier,
          totalVitaminB6: item.vitaminB6 * multiplier,
          totalVitaminB12: item.vitaminB12 * multiplier,
          totalVitaminC: item.vitaminC * multiplier,
          totalVitaminD: item.vitaminD * multiplier,
          totalVitaminE: item.vitaminE * multiplier,
          totalVitaminK: item.vitaminK * multiplier,
          totalFolate: item.folate * multiplier,

          totalWaterContent: item.waterContent * multiplier
        },

        // ======================================
        // PUSH CONSUMED ITEM
        // ======================================

        $push: {
          consumedItems: {

            itemId: item._id,
            itemName: item.itemName,

            quantity: quantity,

            calories: item.calories * multiplier,
            protein: item.protein * multiplier,
            carbohydrates: item.carbohydrates * multiplier,
            fat: item.fat * multiplier,
            saturatedFat: item.saturatedFat * multiplier,

            totalSugar: item.totalSugar * multiplier,
            addedSugar: item.addedSugar * multiplier,
            fiber: item.fiber * multiplier,

            calcium: item.calcium * multiplier,
            iron: item.iron * multiplier,
            magnesium: item.magnesium * multiplier,
            potassium: item.potassium * multiplier,
            sodium: item.sodium * multiplier,
            zinc: item.zinc * multiplier,
            phosphorus: item.phosphorus * multiplier,
            iodine: item.iodine * multiplier,

            vitaminA: item.vitaminA * multiplier,
            vitaminB1: item.vitaminB1 * multiplier,
            vitaminB2: item.vitaminB2 * multiplier,
            vitaminB3: item.vitaminB3 * multiplier,
            vitaminB6: item.vitaminB6 * multiplier,
            vitaminB12: item.vitaminB12 * multiplier,
            vitaminC: item.vitaminC * multiplier,
            vitaminD: item.vitaminD * multiplier,
            vitaminE: item.vitaminE * multiplier,
            vitaminK: item.vitaminK * multiplier,
            folate: item.folate * multiplier,

            waterContent: item.waterContent * multiplier
          }
        }
      },

      {
        new: true,
        upsert: true
      }
    );

    res.status(200).json({
      message: "Food added successfully",
      dailyStat: updatedDailyStat
    });

  } catch (error) {

    console.error("Error adding food:", error);

    res.status(500).json({
      message: "Failed to add food",
      error: error.message
    });
  }
});

export default dailyStatsRouter;