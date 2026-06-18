import mongoose from "mongoose";

const dailyStatSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    date: {
      type: String, // "2026-05-24"
      required: true
    },

    // =========================
    // DAILY TOTALS
    // =========================

    // Energy & macros
    totalCalories: {
      type: Number,
      default: 0
    },

    totalProtein: {
      type: Number,
      default: 0
    },

    totalCarbohydrates: {
      type: Number,
      default: 0
    },

    totalFat: {
      type: Number,
      default: 0
    },

    totalSaturatedFat: {
      type: Number,
      default: 0
    },

    // Sugar & fiber
    totalSugar: {
      type: Number,
      default: 0
    },

    totalAddedSugar: {
      type: Number,
      default: 0
    },

    totalFiber: {
      type: Number,
      default: 0
    },

    // Minerals
    totalCalcium: {
      type: Number,
      default: 0
    },

    totalIron: {
      type: Number,
      default: 0
    },

    totalMagnesium: {
      type: Number,
      default: 0
    },

    totalPotassium: {
      type: Number,
      default: 0
    },

    totalSodium: {
      type: Number,
      default: 0
    },

    totalZinc: {
      type: Number,
      default: 0
    },

    totalPhosphorus: {
      type: Number,
      default: 0
    },

    totalIodine: {
      type: Number,
      default: 0
    },

    // Vitamins
    totalVitaminA: {
      type: Number,
      default: 0
    },

    totalVitaminB1: {
      type: Number,
      default: 0
    },

    totalVitaminB2: {
      type: Number,
      default: 0
    },

    totalVitaminB3: {
      type: Number,
      default: 0
    },

    totalVitaminB6: {
      type: Number,
      default: 0
    },

    totalVitaminB12: {
      type: Number,
      default: 0
    },

    totalVitaminC: {
      type: Number,
      default: 0
    },

    totalVitaminD: {
      type: Number,
      default: 0
    },

    totalVitaminE: {
      type: Number,
      default: 0
    },

    totalVitaminK: {
      type: Number,
      default: 0
    },

    totalFolate: {
      type: Number,
      default: 0
    },

    // Water
    totalWaterContent: {
      type: Number,
      default: 0
    },

    // =========================
    // ITEMS CONSUMED
    // =========================

    consumedItems: [
      {
        itemId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Item"
        },

        itemName: String,

        quantity: {
          type: Number,
          default: 1
        },

        calories: Number,
        protein: Number,
        carbohydrates: Number,
        fat: Number,
        saturatedFat: Number,

        totalSugar: Number,
        addedSugar: Number,
        fiber: Number,

        calcium: Number,
        iron: Number,
        magnesium: Number,
        potassium: Number,
        sodium: Number,
        zinc: Number,
        phosphorus: Number,
        iodine: Number,

        vitaminA: Number,
        vitaminB1: Number,
        vitaminB2: Number,
        vitaminB3: Number,
        vitaminB6: Number,
        vitaminB12: Number,
        vitaminC: Number,
        vitaminD: Number,
        vitaminE: Number,
        vitaminK: Number,
        folate: Number,

        waterContent: Number
      },
      {
        timestamps: true   // ← ADDED: gives each consumedItems entry its own
                            //   createdAt/updatedAt so the frontend can show
                            //   the real time each food was logged (08:30 AM etc.)
                            //   instead of falling back to undefined.
      }
    ]
  },
  {
    timestamps: true
  }
);

const DailyStat = mongoose.model("DailyStat", dailyStatSchema);

export default DailyStat;