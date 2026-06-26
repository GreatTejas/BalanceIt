import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";

const geminiRouter = express.Router();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = "gemini-3.5-flash";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

// ======================================
// All nutrient fields we want Gemini to fill,
// matching the Item schema exactly.
// ======================================
const NUTRIENT_SCHEMA = {
  type: "OBJECT",
  properties: {
    calories:      { type: "NUMBER" },
    protein:       { type: "NUMBER" },
    carbohydrates: { type: "NUMBER" },
    fat:           { type: "NUMBER" },
    saturatedFat:  { type: "NUMBER" },

    totalSugar:    { type: "NUMBER" },
    addedSugar:    { type: "NUMBER" },
    fiber:         { type: "NUMBER" },
    waterContent:  { type: "NUMBER" },

    calcium:       { type: "NUMBER" },
    iron:          { type: "NUMBER" },
    magnesium:     { type: "NUMBER" },
    potassium:     { type: "NUMBER" },
    sodium:        { type: "NUMBER" },
    zinc:          { type: "NUMBER" },
    phosphorus:    { type: "NUMBER" },
    iodine:        { type: "NUMBER" },

    vitaminA:      { type: "NUMBER" },
    vitaminB1:     { type: "NUMBER" },
    vitaminB2:     { type: "NUMBER" },
    vitaminB3:     { type: "NUMBER" },
    vitaminB6:     { type: "NUMBER" },
    vitaminB12:    { type: "NUMBER" },
    vitaminC:      { type: "NUMBER" },
    vitaminD:      { type: "NUMBER" },
    vitaminE:      { type: "NUMBER" },
    vitaminK:      { type: "NUMBER" },
    folate:        { type: "NUMBER" },

    // Gemini also tells us what unit these values are FOR
    // e.g. "1 medium banana", "100g", "1 cup cooked"
    suggestedUnit: { type: "STRING" },

    // Short explanation of assumptions made (shown to user, not stored)
    notes: { type: "STRING" },
  },
  required: [
    "calories", "protein", "carbohydrates", "fat", "suggestedUnit",
  ],
};

const NUTRIENT_KEYS = [
  "calories","protein","carbohydrates","fat","saturatedFat",
  "totalSugar","addedSugar","fiber","waterContent",
  "calcium","iron","magnesium","potassium","sodium","zinc","phosphorus","iodine",
  "vitaminA","vitaminB1","vitaminB2","vitaminB3","vitaminB6","vitaminB12",
  "vitaminC","vitaminD","vitaminE","vitaminK","folate",
];

// ======================================
// POST /api/gemini/food-details
// body: { itemName: string, extraPrompt?: string }
// ======================================
geminiRouter.post("/food-details", authMiddleware, async (req, res) => {
  try {
    const { itemName, extraPrompt } = req.body;

    if (!itemName || !itemName.trim()) {
      return res.status(400).json({
        message: "itemName is required",
      });
    }

    if (!GEMINI_API_KEY) {
      return res.status(500).json({
        message: "Gemini API key not configured on server",
      });
    }

    // ==========================================
    // BUILD PROMPT
    // ==========================================
    const basePrompt = `You are a nutrition database assistant. Estimate the nutritional content for the food item: "${itemName.trim()}".

Provide realistic values per a single typical serving (e.g. one piece, one cup, 100g — whichever is most natural for this food). State exactly what serving size your numbers represent in "suggestedUnit" (e.g. "1 medium (118g)", "1 cup cooked", "100g").

Use standard nutrition databases (USDA FoodData Central style) as your reference point. If the food is a branded or restaurant item, use typical/average values. If you are uncertain about a micronutrient, provide your best reasonable estimate rather than 0 — only use 0 if the nutrient is genuinely negligible or absent for this food.

All values must be numbers only (no units in the number fields). Units expected:
- calories: kcal
- protein, carbohydrates, fat, saturatedFat, totalSugar, addedSugar, fiber: grams
- waterContent: grams
- calcium, iron, magnesium, potassium, sodium, zinc, phosphorus: milligrams
- iodine, vitaminA, vitaminB12, vitaminD, vitaminK, folate: micrograms
- vitaminB1, vitaminB2, vitaminB3, vitaminB6, vitaminE: milligrams (vitaminD may be IU if more standard)`;

    const userRefinement = extraPrompt && extraPrompt.trim()
      ? `\n\nAdditional context from the user to refine accuracy (preparation method, brand, portion size, ingredients, etc.): "${extraPrompt.trim()}"`
      : "";

    const fullPrompt = basePrompt + userRefinement;

    // ==========================================
    // CALL GEMINI
    // ==========================================
    const geminiResponse = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: fullPrompt }],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
          responseSchema: NUTRIENT_SCHEMA,
        },
      }),
    });

    if (!geminiResponse.ok) {
      const errBody = await geminiResponse.text();
      console.error("Gemini API error:", geminiResponse.status, errBody);
      return res.status(502).json({
        message: "Failed to get nutrition data from AI service",
      });
    }

    const geminiData = await geminiResponse.json();

    const rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      console.error("Unexpected Gemini response shape:", JSON.stringify(geminiData));
      return res.status(502).json({
        message: "AI service returned an unexpected response",
      });
    }

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (parseErr) {
      console.error("Failed to parse Gemini JSON:", rawText);
      return res.status(502).json({
        message: "AI service returned invalid data",
      });
    }

    // ==========================================
    // SANITIZE — only keep known numeric fields,
    // coerce to Number, default missing ones to 0
    // ==========================================
    const nutrients = {};
    NUTRIENT_KEYS.forEach(key => {
      const val = parsed[key];
      nutrients[key] = typeof val === "number" && !isNaN(val) ? val : 0;
    });

    res.status(200).json({
      message: "Nutrition data generated successfully",
      itemName: itemName.trim(),
      suggestedUnit: typeof parsed.suggestedUnit === "string" ? parsed.suggestedUnit : "serving",
      notes: typeof parsed.notes === "string" ? parsed.notes : "",
      nutrients,
    });

  } catch (error) {
    console.error("Error generating food details:", error);
    res.status(500).json({
      message: "Failed to generate food details",
      error: error.message,
    });
  }
});

export default geminiRouter;