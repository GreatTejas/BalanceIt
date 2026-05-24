import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true
    },

    age: {
      type: Number,
      default: 0
    },

    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      default: "Other"
    },

    weight: {
      type: Number,
      default: 0
    },

    height: {
      type: Number,
      default: 0
    },

    // =====================================
    // DAILY GOALS
    // =====================================

    dailyGoals: {

      // Energy & macros
      calories: {
        type: Number,
        default: 2000
      },

      protein: {
        type: Number,
        default: 50
      },

      carbohydrates: {
        type: Number,
        default: 250
      },

      fat: {
        type: Number,
        default: 60
      },

      saturatedFat: {
        type: Number,
        default: 20
      },

      // Sugar & fiber
      totalSugar: {
        type: Number,
        default: 50
      },

      addedSugar: {
        type: Number,
        default: 25
      },

      fiber: {
        type: Number,
        default: 30
      },

      // Minerals
      calcium: {
        type: Number,
        default: 1000
      },

      iron: {
        type: Number,
        default: 10
      },

      magnesium: {
        type: Number,
        default: 400
      },

      potassium: {
        type: Number,
        default: 3400
      },

      sodium: {
        type: Number,
        default: 2300
      },

      zinc: {
        type: Number,
        default: 11
      },

      phosphorus: {
        type: Number,
        default: 700
      },

      iodine: {
        type: Number,
        default: 150
      },

      // Vitamins
      vitaminA: {
        type: Number,
        default: 900
      },

      vitaminB1: {
        type: Number,
        default: 1.2
      },

      vitaminB2: {
        type: Number,
        default: 1.3
      },

      vitaminB3: {
        type: Number,
        default: 16
      },

      vitaminB6: {
        type: Number,
        default: 1.3
      },

      vitaminB12: {
        type: Number,
        default: 2.4
      },

      vitaminC: {
        type: Number,
        default: 90
      },

      vitaminD: {
        type: Number,
        default: 600
      },

      vitaminE: {
        type: Number,
        default: 15
      },

      vitaminK: {
        type: Number,
        default: 120
      },

      folate: {
        type: Number,
        default: 400
      },

      // Water
      waterContent: {
        type: Number,
        default: 3000
      }
    },

    image: {
      url: {
        type: String,
        default: ""
      },

      public_id: {
        type: String,
        default: ""
      }
    }
  },
  {
    timestamps: true
  }
);

const User = mongoose.model("User", userSchema);

export default User;