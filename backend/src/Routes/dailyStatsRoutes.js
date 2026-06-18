import express from "express";
import DailyStat from "../models/dailyStats.js";
import Item from "../models/items.js";
import authMiddleware from "../middleware/authMiddleware.js";
import User from "../models/users.js";

const dailyStatsRouter = express.Router();

// ======================================
// HELPER: build a zeroed-out stat for a day with no log
// ======================================
function createEmptyStat(date) {
  return {
    date,
    totalCalories: 0,
    totalProtein: 0,
    totalCarbohydrates: 0,
    totalFat: 0,
    totalSaturatedFat: 0,

    totalSugar: 0,
    totalAddedSugar: 0,
    totalFiber: 0,

    totalCalcium: 0,
    totalIron: 0,
    totalMagnesium: 0,
    totalPotassium: 0,
    totalSodium: 0,
    totalZinc: 0,
    totalPhosphorus: 0,
    totalIodine: 0,

    totalVitaminA: 0,
    totalVitaminB1: 0,
    totalVitaminB2: 0,
    totalVitaminB3: 0,
    totalVitaminB6: 0,
    totalVitaminB12: 0,
    totalVitaminC: 0,
    totalVitaminD: 0,
    totalVitaminE: 0,
    totalVitaminK: 0,
    totalFolate: 0,

    totalWaterContent: 0,

    consumedItems: [],
  };
}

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
// GET LAST 7 DAYS STATS OF USER
// ======================================

dailyStatsRouter.get(
  "/last7days",
  authMiddleware,
  async (req, res) => {
    try {

      const history = await DailyStat.find({
        userId: req.userId
      });

      const statMap = new Map();

      history.forEach(stat => {
        statMap.set(stat.date, stat.toObject());
      });

      const result = [];

      for (let i = 6; i >= 0; i--) {

        const date = new Date();

        date.setDate(date.getDate() - i);

        const dateStr =
          date.toISOString().split("T")[0];

        result.push(
          statMap.get(dateStr) ||
          createEmptyStat(dateStr)
        );
      }

      res.status(200).json(result);

    } catch (error) {

      console.error(error);

      res.status(500).json({
        message: "Failed to fetch stats"
      });
    }
  }
);
// GET /api/daily-stats/today
dailyStatsRouter.get(
  "/today",
  authMiddleware,
  async (req, res) => {
    try {

      const today =
        new Date().toISOString().slice(0, 10);

      let stat = await DailyStat.findOne({
        userId: req.userId,
        date: today
      }).populate(
        "consumedItems.itemId",
        "image itemName"
      );

      if (!stat) {
        stat = await DailyStat.create({
          userId: req.userId,
          date: today
        });
      }

      res.status(200).json(stat);

    } catch (err) {

      console.error(err);

      res.status(500).json({
        message: "Internal server error"
      });

    }
  }
);

dailyStatsRouter.post(
  "/add-water",
  authMiddleware,
  async (req, res) => {
    try {

      const userId = req.userId;

      const today =
        new Date().toISOString().split("T")[0];

      const updatedDailyStat =
        await DailyStat.findOneAndUpdate(

          {
            userId,
            date: today
          },

          {
            $inc: {
              totalWaterContent: 250
            }
          },

          {
            new: true,
            upsert: true,
            setDefaultsOnInsert: true
          }
        );

      res.status(200).json({
        message: "250ml water added",
        totalWaterContent:
          updatedDailyStat.totalWaterContent
      });

    } catch (error) {

      console.error(
        "Error adding water:",
        error
      );

      res.status(500).json({
        message: "Failed to add water",
        error: error.message
      });
    }
  }
);

dailyStatsRouter.post( "/add-food", authMiddleware, async (req, res) => {
  try {

    const {
      itemId,
      quantity,
      date
    } = req.body;

    const userId = req.userId;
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

// NOTE: now requires `date` in the body so we update the correct day's
// document instead of whichever DailyStat Mongo happens to find first.
dailyStatsRouter.post( "/remove-food", authMiddleware, async (req, res) => {
    try {

      const { consumedItemId, date } = req.body;

      if (!consumedItemId || !date) {
        return res.status(400).json({
          message: "consumedItemId and date are required"
        });
      }

      const dailyStat = await DailyStat.findOne({
        userId: req.userId,
        date
      });

      if (!dailyStat) {
        return res.status(404).json({
          message: "Daily stat not found"
        });
      }

      const consumedItem = dailyStat.consumedItems.id(consumedItemId);

      if (!consumedItem) {
        return res.status(404).json({
          message: "Food entry not found"
        });
      }

      const updatedDailyStat = await DailyStat.findByIdAndUpdate(
        dailyStat._id,
        {
          $inc: {

            totalCalories: -consumedItem.calories,
            totalProtein: -consumedItem.protein,
            totalCarbohydrates: -consumedItem.carbohydrates,
            totalFat: -consumedItem.fat,
            totalSaturatedFat: -consumedItem.saturatedFat,

            totalSugar: -consumedItem.totalSugar,
            totalAddedSugar: -consumedItem.addedSugar,
            totalFiber: -consumedItem.fiber,

            totalCalcium: -consumedItem.calcium,
            totalIron: -consumedItem.iron,
            totalMagnesium: -consumedItem.magnesium,
            totalPotassium: -consumedItem.potassium,
            totalSodium: -consumedItem.sodium,
            totalZinc: -consumedItem.zinc,
            totalPhosphorus: -consumedItem.phosphorus,
            totalIodine: -consumedItem.iodine,

            totalVitaminA: -consumedItem.vitaminA,
            totalVitaminB1: -consumedItem.vitaminB1,
            totalVitaminB2: -consumedItem.vitaminB2,
            totalVitaminB3: -consumedItem.vitaminB3,
            totalVitaminB6: -consumedItem.vitaminB6,
            totalVitaminB12: -consumedItem.vitaminB12,
            totalVitaminC: -consumedItem.vitaminC,
            totalVitaminD: -consumedItem.vitaminD,
            totalVitaminE: -consumedItem.vitaminE,
            totalVitaminK: -consumedItem.vitaminK,
            totalFolate: -consumedItem.folate,

            totalWaterContent: -consumedItem.waterContent
          },

          $pull: {
            consumedItems: {
              _id: consumedItemId
            }
          }
        },
        { new: true }
      );

      res.status(200).json({
        message: "Food removed successfully",
        dailyStat: updatedDailyStat
      });

    } catch (error) {

      console.error("Error removing food:", error);

      res.status(500).json({
        message: "Failed to remove food",
        error: error.message
      });
    }
  }
);

dailyStatsRouter.get(
  "/history",
  authMiddleware,
  async (req, res) => {
    try {

      const days = parseInt(req.query.days) || 7;

      const history = await DailyStat.find({
        userId: req.userId
      });

      const statMap = new Map();

      history.forEach(stat => {
        statMap.set(stat.date, stat.toObject());
      });

      const result = [];

      for (let i = days - 1; i >= 0; i--) {

        const date = new Date();

        date.setDate(date.getDate() - i);

        const dateStr =
          date.toISOString().split("T")[0];

        result.push(
          statMap.get(dateStr) ||
          createEmptyStat(dateStr)
        );
      }

      res.status(200).json(result);

    } catch (error) {

      console.error("Error fetching history:", error);

      res.status(500).json({
        message: "Failed to fetch history",
        error: error.message
      });
    }
  }
);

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

export default dailyStatsRouter;