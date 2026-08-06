import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";

const geminiRouter = express.Router();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Model for structured food data (existing)
const GEMINI_MODEL = "gemini-3.5-flash";
const GEMINI_URL   = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

// Model for chat / tips (widely available free-tier model)
const CHAT_MODEL = "gemini-1.5-flash";
const CHAT_URL   = `https://generativelanguage.googleapis.com/v1beta/models/${CHAT_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

// ======================================
// Nutrient schema for /food-details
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
    suggestedUnit: { type: "STRING" },
    notes:         { type: "STRING" },
  },
  required: ["calories", "protein", "carbohydrates", "fat", "suggestedUnit"],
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
    if (!itemName?.trim()) return res.status(400).json({ message: "itemName is required" });
    if (!GEMINI_API_KEY)  return res.status(500).json({ message: "Gemini API key not configured on server" });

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

    const userRefinement = extraPrompt?.trim()
      ? `\n\nAdditional context from the user: "${extraPrompt.trim()}"`
      : "";

    const geminiResponse = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: basePrompt + userRefinement }] }],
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
      return res.status(502).json({ message: "Failed to get nutrition data from AI service" });
    }

    const geminiData = await geminiResponse.json();
    const rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return res.status(502).json({ message: "AI service returned an unexpected response" });

    let parsed;
    try { parsed = JSON.parse(rawText); }
    catch { return res.status(502).json({ message: "AI service returned invalid data" }); }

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
    res.status(500).json({ message: "Failed to generate food details", error: error.message });
  }
});

// ======================================
// POST /api/gemini/chat
// body: { message, history, context }
// context: { todayLog, goals, remaining, profile }
// ======================================
geminiRouter.post("/chat", authMiddleware, async (req, res) => {
  try {
    if (!GEMINI_API_KEY) return res.status(500).json({ message: "Gemini API key not configured on server" });

    const { message, history = [], context = {} } = req.body;
    if (!message?.trim()) return res.status(400).json({ message: "message is required" });

    const { todayLog = [], goals = {}, remaining = {}, profile = {} } = context;

    const logSummary = todayLog.length === 0
      ? "No food has been logged today yet."
      : todayLog.map(item =>
          `- ${item.itemName}: ${Math.round(item.calories || 0)} kcal, ${(item.protein || 0).toFixed(1)}g protein, ${(item.carbohydrates || 0).toFixed(1)}g carbs, ${(item.fat || 0).toFixed(1)}g fat`
        ).join("\n");

    const systemPrompt = `You are a friendly, knowledgeable AI nutrition coach for the BalanceIt app. Give concise, personalized advice based on the user's actual food data. Be encouraging and practical. Keep replies to 2-3 sentences max unless a list is clearly needed.

USER PROFILE:
- Name: ${profile.name || "User"}, Age: ${profile.age || "?"}, Gender: ${profile.gender || "?"}
- Weight: ${profile.weight || "?"}kg, Height: ${profile.height || "?"}cm
- Activity Level: ${profile.activityLevel || "unknown"}

TODAY'S FOOD LOG:
${logSummary}

DAILY GOALS vs REMAINING:
- Calories: ${Math.round(remaining.calories ?? 0)} kcal remaining (goal: ${goals.calories || 2000} kcal)
- Protein: ${(remaining.protein ?? 0).toFixed(1)}g remaining (goal: ${goals.protein || 50}g)
- Carbohydrates: ${(remaining.carbohydrates ?? 0).toFixed(1)}g remaining (goal: ${goals.carbohydrates || 250}g)
- Fat: ${(remaining.fat ?? 0).toFixed(1)}g remaining (goal: ${goals.fat || 65}g)
- Fiber: ${(remaining.fiber ?? 0).toFixed(1)}g remaining (goal: ${goals.fiber || 30}g)
- Water: ${((remaining.water ?? 0) / 1000).toFixed(1)}L remaining (goal: ${((goals.waterContent || 3000) / 1000).toFixed(1)}L)

Answer the user's question using this data. Be specific with numbers when relevant.`;

    const contents = [
      { role: "user",  parts: [{ text: systemPrompt }] },
      { role: "model", parts: [{ text: "Got it! I'm ready to help with personalized nutrition advice." }] },
      ...history.map(msg => ({ role: msg.role === "user" ? "user" : "model", parts: [{ text: msg.text }] })),
      { role: "user",  parts: [{ text: message.trim() }] },
    ];

    const geminiResponse = await fetch(CHAT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents, generationConfig: { temperature: 0.7, maxOutputTokens: 300 } }),
    });

    if (!geminiResponse.ok) {
      console.error("Gemini chat error:", geminiResponse.status, await geminiResponse.text());
      return res.status(502).json({ message: "AI service unavailable right now" });
    }

    const data  = await geminiResponse.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!reply) return res.status(502).json({ message: "AI returned an unexpected response" });

    res.status(200).json({ reply: reply.trim() });
  } catch (error) {
    console.error("Chat error:", error);
    res.status(500).json({ message: "Failed to get AI response", error: error.message });
  }
});

// ======================================
// POST /api/gemini/food-tip
// Called automatically after food is logged
// body: { foodName, nutrients, todayTotals, goals }
// ======================================
geminiRouter.post("/food-tip", authMiddleware, async (req, res) => {
  try {
    if (!GEMINI_API_KEY) return res.status(500).json({ message: "Gemini API key not configured on server" });

    const { foodName, nutrients = {}, todayTotals = {}, goals = {} } = req.body;
    if (!foodName) return res.status(400).json({ message: "foodName is required" });

    const remainingProtein = Math.max(0, (goals.protein || 50) - (todayTotals.totalProtein || 0));
    const remainingCal     = Math.max(0, (goals.calories || 2000) - (todayTotals.totalCalories || 0));
    const totalCalToday    = Math.round(todayTotals.totalCalories || 0);
    const goalCal          = goals.calories || 2000;

    const prompt = `You are a concise nutrition coach. A user just logged "${foodName}" (${Math.round(nutrients.calories || 0)} kcal, ${(nutrients.protein || 0).toFixed(1)}g protein, ${(nutrients.fat || 0).toFixed(1)}g fat).

Today so far: ${totalCalToday} / ${goalCal} kcal. Remaining protein: ${remainingProtein.toFixed(1)}g. Remaining calories: ${remainingCal} kcal.

Write exactly ONE short, friendly, data-specific sentence (max 25 words). Use actual numbers. No greeting.`;

    const geminiResponse = await fetch(CHAT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.8, maxOutputTokens: 80 },
      }),
    });

    if (!geminiResponse.ok) return res.status(502).json({ tip: "Great choice! Keep tracking your meals." });

    const data = await geminiResponse.json();
    const tip  = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    res.status(200).json({ tip: tip?.trim() || "Great choice! Keep up the healthy eating." });
  } catch (error) {
    console.error("Food tip error:", error);
    res.status(500).json({ tip: "Great choice! Keep tracking your meals." });
  }
});

export default geminiRouter;