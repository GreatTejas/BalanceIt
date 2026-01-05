import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    // Basic info
    itemName: {
      type: String,
      required: true,
      trim: true,
      unique: true
    },
    unit: {
      type: String, // e.g. "PPC", "P100g"
      required: true
    },

    //image
    image:
    {
      url: {
        type: String,
        required: true
      },
      public_id:
      {
        type: String,
        required: true
      }
    },

    // Energy & macros
    calories: {
      type: Number, // kcal
      required: true
    },
    protein: {
      type: Number, // grams
      default: 0
    },
    carbohydrates: {
      type: Number, // grams
      default: 0
    },
    fat: {
      type: Number, // grams
      default: 0
    },
    saturatedFat: {
      type: Number, // grams
      default: 0
    },

    // Sugar & fiber
    totalSugar: {
      type: Number, // grams
      default: 0
    },
    addedSugar: {
      type: Number, // grams
      default: 0
    },
    fiber: {
      type: Number, // grams
      default: 0
    },

    // Minerals (mg unless specified)
    calcium: {
      type: Number,
      default: 0
    },
    iron: {
      type: Number,
      default: 0
    },
    magnesium: {
      type: Number,
      default: 0
    },
    potassium: {
      type: Number,
      default: 0
    },
    sodium: {
      type: Number,
      default: 0
    },
    zinc: {
      type: Number,
      default: 0
    },
    phosphorus: {
      type: Number,
      default: 0
    },
    iodine: {
      type: Number, // µg
      default: 0
    },

    // Vitamins
    vitaminA: {
      type: Number, // µg
      default: 0
    },
    vitaminB1: {
      type: Number, // mg
      default: 0
    },
    vitaminB2: {
      type: Number, // mg
      default: 0
    },
    vitaminB3: {
      type: Number, // mg
      default: 0
    },
    vitaminB6: {
      type: Number, // mg
      default: 0
    },
    vitaminB12: {
      type: Number, // µg
      default: 0
    },
    vitaminC: {
      type: Number, // mg
      default: 0
    },
    vitaminD: {
      type: Number, // IU
      default: 0
    },
    vitaminE: {
      type: Number, // mg
      default: 0
    },
    vitaminK: {
      type: Number, // µg
      default: 0
    },
    folate: {
      type: Number, // µg
      default: 0
    },

    // Misc
    waterContent: {
      type: Number, // grams
      default: 0
    }
  },
  {
    timestamps: true
  }
);

const Item=mongoose.model("Item",itemSchema);

export default Item;
