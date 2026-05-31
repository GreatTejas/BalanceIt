import express from "express";
import DailyStat from "../models/dailyStats.js";
import Item from "../models/items.js";
import authMiddleware from "../middleware/authMiddleware.js";
import User from "../models/users.js";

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

dailyStatsRouter.get(
  "/last7days",
  authMiddleware,
  async (req, res) => {
    try {

      const stats = await DailyStat.find({
        userId: req.userId
      })
        .sort({ date: -1 })
        .limit(7);

      res.status(200).json(stats);

    } catch (error) {

      console.error("Error fetching stats:", error);

      res.status(500).json({
        message: "Failed to fetch stats",
        error: error.message
      });
    }
  }
);

dailyStatsRouter.get(
  "/today",
  authMiddleware,
  async (req, res) => {
    try {

      const today = new Date().toISOString().split("T")[0];

      const [stat, user] = await Promise.all([
        DailyStat.findOne({
          userId: req.userId,
          date: today
        }),
        User.findById(req.userId)
      ]);

      if (!user) {
        return res.status(404).json({
          message: "User not found"
        });
      }

      if (!stat) {
        return res.status(200).json({
          calories: {
            consumed: 0,
            goal: user.dailyGoals.calories,
            percentage: 0
          }
        });
      }

      res.status(200).json({

        calories: {
          consumed: stat.totalCalories,
          goal: user.dailyGoals.calories,
          percentage:
            (stat.totalCalories / user.dailyGoals.calories) * 100
        },

        protein: {
          consumed: stat.totalProtein,
          goal: user.dailyGoals.protein,
          percentage:
            (stat.totalProtein / user.dailyGoals.protein) * 100
        },

        carbohydrates: {
          consumed: stat.totalCarbohydrates,
          goal: user.dailyGoals.carbohydrates,
          percentage:
            (stat.totalCarbohydrates /
              user.dailyGoals.carbohydrates) * 100
        },

        fat: {
          consumed: stat.totalFat,
          goal: user.dailyGoals.fat,
          percentage:
            (stat.totalFat / user.dailyGoals.fat) * 100
        },

        iron: {
          consumed: stat.totalIron,
          goal: user.dailyGoals.iron,
          percentage:
            (stat.totalIron / user.dailyGoals.iron) * 100
        },

        vitaminC: {
          consumed: stat.totalVitaminC,
          goal: user.dailyGoals.vitaminC,
          percentage:
            (stat.totalVitaminC / user.dailyGoals.vitaminC) * 100
        },

        water: {
          consumed: stat.totalWaterContent,
          goal: user.dailyGoals.waterContent,
          percentage:
            (stat.totalWaterContent /
              user.dailyGoals.waterContent) * 100
        }

      });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        message: "Server error"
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

dailyStatsRouter.post( "/remove-food", authMiddleware, async (req, res) => {
    try {

      const { consumedItemId } = req.body;

      const dailyStat = await DailyStat.findOne({
        userId: req.userId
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

      await DailyStat.findByIdAndUpdate(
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
        }
      );

      res.status(200).json({
        message: "Food removed successfully"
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
      })
      .sort({ date: -1 })
      .limit(days);

      res.status(200).json(history);

    } catch (error) {

      console.error(error);

      res.status(500).json({
        message: "Failed to fetch history"
      });
    }
  }
);

export default dailyStatsRouter;