import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import Item from "../models/items.js";
import DailyStat from "../models/dailyStats.js";


const geminiRouter = express.Router();

let currentKeyIndex = 0;

function getApiKey() {
  const keys = [
    process.env.GEMINI_CHAT_API_KEY,
    process.env.GEMINI_API_KEY,
  ].filter(Boolean);

  if (keys.length === 0) return null;
  const key = keys[currentKeyIndex % keys.length];
  currentKeyIndex++;
  return key;
}

const GEMINI_MODEL = "gemini-2.5-flash";
const CHAT_MODEL   = "gemini-2.5-flash";

const CANDIDATE_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-1.5-flash",
  "gemini-1.5-pro",
  "gemini-pro",
];

const CANDIDATE_VERSIONS = ["v1beta", "v1"];

let cachedWorkingModel = null;
let cachedWorkingVersion = null;

async function callGeminiApi(preferredModel, payload) {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error("No Gemini API key configured");

  // Fast path: if we already discovered a working model, try it first
  if (cachedWorkingModel && cachedWorkingVersion) {
    const url = `https://generativelanguage.googleapis.com/${cachedWorkingVersion}/models/${cachedWorkingModel}:generateContent?key=${apiKey}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify(payload),
    });
    if (res.ok) return res;
  }

  // 1. Query Google API directly for available models for this key
  try {
    const listUrl = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
    const listRes = await fetch(listUrl, { headers: { "x-goog-api-key": apiKey } });
    if (listRes.ok) {
      const listData = await listRes.json();
      // Only use gemini-* models, exclude gemma and other non-standard models
      const PREFERRED_ORDER = [
        "gemini-2.5-flash", "gemini-2.0-flash", "gemini-2.5-pro",
        "gemini-2.0-flash-001", "gemini-2.0-flash-lite", "gemini-1.5-flash", "gemini-1.5-pro",
      ];

      const available = (listData.models || [])
        .filter(m =>
          m.supportedGenerationMethods?.includes("generateContent") &&
          m.name.replace(/^models\//, "").startsWith("gemini-")
        )
        .map(m => m.name.replace(/^models\//, ""))
        .sort((a, b) => {
          const ia = PREFERRED_ORDER.indexOf(a);
          const ib = PREFERRED_ORDER.indexOf(b);
          if (ia !== -1 && ib !== -1) return ia - ib;
          if (ia !== -1) return -1;
          if (ib !== -1) return 1;
          return 0;
        });

      if (available.length > 0) {
        console.log(`[Gemini API] Gemini models to try:`, available);
        for (const model of available) {
          for (const ver of ["v1beta", "v1"]) {
            const url = `https://generativelanguage.googleapis.com/${ver}/models/${model}:generateContent?key=${apiKey}`;
            const res = await fetch(url, {
              method: "POST",
              headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
              body: JSON.stringify(payload),
            });
            if (res.ok) {
              cachedWorkingModel = model;
              cachedWorkingVersion = ver;
              console.log(`[Gemini API] ✅ Working model locked: ${model} (${ver})`);
              return res;
            }
          }
        }
      }
    } else {
      const errText = await listRes.text();
      console.error("[Gemini API] ListModels response:", listRes.status, errText);
    }
  } catch (err) {
    console.error("[Gemini API] Model listing error:", err.message);
  }

  // 2. Fallback candidate list if ListModels didn't return an active model
  const candidates = [
    "gemini-2.0-flash",
    "gemini-1.5-flash",
    "gemini-1.5-pro",
    "gemini-pro"
  ];

  for (const model of candidates) {
    for (const ver of ["v1beta", "v1"]) {
      const url = `https://generativelanguage.googleapis.com/${ver}/models/${model}:generateContent?key=${apiKey}`;
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          cachedWorkingModel = model;
          cachedWorkingVersion = ver;
          console.log(`[Gemini API] ✅ Working candidate model locked: ${model} (${ver})`);
          return res;
        }
      } catch (e) {}
    }
  }

  // Return standard response for error inspection
  const finalUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
  return fetch(finalUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify(payload),
  });
}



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
    if (!getApiKey())  return res.status(500).json({ message: "Gemini API key not configured on server" });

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

    const geminiResponse = await callGeminiApi(GEMINI_MODEL, {
      contents: [{ role: "user", parts: [{ text: basePrompt + userRefinement }] }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema: NUTRIENT_SCHEMA,
      },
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
    const key = getApiKey();
    if (!key) {
      return res.status(200).json({
        reply: "⚠️ Gemini API key missing. Please set GEMINI_CHAT_API_KEY in backend/.env!"
      });
    }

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

    const geminiResponse = await callGeminiApi(CHAT_MODEL, {
      contents,
      generationConfig: { temperature: 0.7, maxOutputTokens: 300 },
    });

    if (!geminiResponse.ok) {
      const errText = await geminiResponse.text();
      console.error(`Gemini API Error (status ${geminiResponse.status}):`, errText);
      const isKeyErr = errText.includes("API_KEY_INVALID") || errText.includes("API key not valid") || errText.includes("404");
      const userErr = isKeyErr
        ? "Please set a valid Gemini API Key (starts with AIzaSy...) in your backend/.env file."
        : "AI service unavailable right now";
      return res.status(502).json({ message: userErr });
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
    if (!getApiKey()) return res.status(500).json({ message: "Gemini API key not configured on server" });

    const { foodName, nutrients = {}, todayTotals = {}, goals = {} } = req.body;
    if (!foodName) return res.status(400).json({ message: "foodName is required" });

    const remainingProtein = Math.max(0, (goals.protein || 50) - (todayTotals.totalProtein || 0));
    const remainingCal     = Math.max(0, (goals.calories || 2000) - (todayTotals.totalCalories || 0));
    const totalCalToday    = Math.round(todayTotals.totalCalories || 0);
    const goalCal          = goals.calories || 2000;

    const prompt = `You are a concise nutrition coach. A user just logged "${foodName}" (${Math.round(nutrients.calories || 0)} kcal, ${(nutrients.protein || 0).toFixed(1)}g protein, ${(nutrients.fat || 0).toFixed(1)}g fat).

Today so far: ${totalCalToday} / ${goalCal} kcal. Remaining protein: ${remainingProtein.toFixed(1)}g. Remaining calories: ${remainingCal} kcal.

Write exactly ONE short, friendly, data-specific sentence (max 25 words). Use actual numbers. No greeting.`;

    const geminiResponse = await callGeminiApi(CHAT_MODEL, {
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.8, maxOutputTokens: 80 },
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

// ======================================
// POST /api/gemini/log-food
// Natural-language food logging agent
// body: { message }
// Returns: { isLogIntent, logged, item?, quantity?, calories?, foodName? }
// ======================================
geminiRouter.post("/log-food", authMiddleware, async (req, res) => {
  try {
    const key = getApiKey();
    if (!key) return res.status(200).json({ isLogIntent: false });

    const { message } = req.body;
    if (!message?.trim()) return res.status(400).json({ message: "message is required" });

    // ── Step 1: Parse intent with Gemini ──────────────────────────────
    const parsePrompt = `You are a food logging intent parser. Analyze this message and respond with JSON only.

Message: "${message.trim()}"

Determine if the user is trying to log/add food they ate or drank.
Log intents include phrases like: "I ate", "I had", "add", "log", "I drank", "ate", "had", "I just ate", "I consumed".

Respond with this exact JSON:
{
  "isLogIntent": true or false,
  "foodName": "name of the food item (lowercase, clean name)" or null,
  "quantity": number (default 1 if not specified) or null,
  "unit": "serving/ml/g/piece/cup/bowl" or null
}

Examples:
- "I ate an apple" → { "isLogIntent": true, "foodName": "apple", "quantity": 1, "unit": "piece" }
- "add two bananas" → { "isLogIntent": true, "foodName": "banana", "quantity": 2, "unit": "piece" }
- "log 250ml milk" → { "isLogIntent": true, "foodName": "milk", "quantity": 250, "unit": "ml" }
- "I had chicken biryani for lunch" → { "isLogIntent": true, "foodName": "chicken biryani", "quantity": 1, "unit": "serving" }
- "Am I eating enough protein?" → { "isLogIntent": false, "foodName": null, "quantity": null, "unit": null }`;

    const parseResponse = await callGeminiApi(CHAT_MODEL, {
      contents: [{ role: "user", parts: [{ text: parsePrompt }] }],
      generationConfig: { temperature: 0.1, maxOutputTokens: 100, responseMimeType: "application/json" },
    });


    if (!parseResponse.ok) {
      console.error("Gemini log-food intent parse error:", parseResponse.status, await parseResponse.text());
      return res.status(200).json({ isLogIntent: false });
    }

    const parseData = await parseResponse.json();
    const rawText  = parseData?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";

    let parsed;
    try { parsed = JSON.parse(rawText); }
    catch { return res.status(200).json({ isLogIntent: false }); }

    // Not a log intent — let the caller handle as a regular chat message
    if (!parsed.isLogIntent || !parsed.foodName) {
      return res.status(200).json({ isLogIntent: false });
    }

    const { foodName, quantity = 1, unit = "serving" } = parsed;

    // ── Step 2: Fuzzy-search Items DB ─────────────────────────────────
    // Try exact match first, then progressively looser matches
    const words   = foodName.trim().split(/\s+/);
    const regexes = [
      new RegExp(`^${foodName}$`, "i"),                          // exact
      new RegExp(foodName.replace(/\s+/g, ".*"), "i"),           // all words in order
      new RegExp(words.map(w => `(?=.*${w})`).join(""), "i"),    // all words (any order)
      new RegExp(words[0], "i"),                                  // first word only
    ];

    let item = null;
    for (const regex of regexes) {
      item = await Item.findOne({ itemName: regex });
      if (item) break;
    }

    // Food not found in DB
    if (!item) {
      return res.status(200).json({
        isLogIntent: true,
        logged: false,
        foodName: parsed.foodName,
      });
    }

    // ── Step 3: Log it to today's DailyStat ──────────────────────────
    const today      = new Date().toISOString().slice(0, 10);
    const userId     = req.userId;
    const multiplier = Number(quantity) || 1;

    await DailyStat.findOneAndUpdate(
      { userId, date: today },
      {
        $inc: {
          totalCalories:      item.calories      * multiplier,
          totalProtein:       item.protein       * multiplier,
          totalCarbohydrates: item.carbohydrates * multiplier,
          totalFat:           item.fat           * multiplier,
          totalSaturatedFat:  item.saturatedFat  * multiplier,
          totalSugar:         item.totalSugar    * multiplier,
          totalAddedSugar:    item.addedSugar    * multiplier,
          totalFiber:         item.fiber         * multiplier,
          totalCalcium:       item.calcium       * multiplier,
          totalIron:          item.iron          * multiplier,
          totalMagnesium:     item.magnesium     * multiplier,
          totalPotassium:     item.potassium     * multiplier,
          totalSodium:        item.sodium        * multiplier,
          totalZinc:          item.zinc          * multiplier,
          totalPhosphorus:    item.phosphorus    * multiplier,
          totalIodine:        item.iodine        * multiplier,
          totalVitaminA:      item.vitaminA      * multiplier,
          totalVitaminB1:     item.vitaminB1     * multiplier,
          totalVitaminB2:     item.vitaminB2     * multiplier,
          totalVitaminB3:     item.vitaminB3     * multiplier,
          totalVitaminB6:     item.vitaminB6     * multiplier,
          totalVitaminB12:    item.vitaminB12    * multiplier,
          totalVitaminC:      item.vitaminC      * multiplier,
          totalVitaminD:      item.vitaminD      * multiplier,
          totalVitaminE:      item.vitaminE      * multiplier,
          totalVitaminK:      item.vitaminK      * multiplier,
          totalFolate:        item.folate        * multiplier,
          totalWaterContent:  item.waterContent  * multiplier,
        },
        $push: {
          consumedItems: {
            itemId:        item._id,
            itemName:      item.itemName,
            quantity:      multiplier,
            calories:      item.calories      * multiplier,
            protein:       item.protein       * multiplier,
            carbohydrates: item.carbohydrates * multiplier,
            fat:           item.fat           * multiplier,
            saturatedFat:  item.saturatedFat  * multiplier,
            totalSugar:    item.totalSugar    * multiplier,
            addedSugar:    item.addedSugar    * multiplier,
            fiber:         item.fiber         * multiplier,
            calcium:       item.calcium       * multiplier,
            iron:          item.iron          * multiplier,
            magnesium:     item.magnesium     * multiplier,
            potassium:     item.potassium     * multiplier,
            sodium:        item.sodium        * multiplier,
            zinc:          item.zinc          * multiplier,
            phosphorus:    item.phosphorus    * multiplier,
            iodine:        item.iodine        * multiplier,
            vitaminA:      item.vitaminA      * multiplier,
            vitaminB1:     item.vitaminB1     * multiplier,
            vitaminB2:     item.vitaminB2     * multiplier,
            vitaminB3:     item.vitaminB3     * multiplier,
            vitaminB6:     item.vitaminB6     * multiplier,
            vitaminB12:    item.vitaminB12    * multiplier,
            vitaminC:      item.vitaminC      * multiplier,
            vitaminD:      item.vitaminD      * multiplier,
            vitaminE:      item.vitaminE      * multiplier,
            vitaminK:      item.vitaminK      * multiplier,
            folate:        item.folate        * multiplier,
            waterContent:  item.waterContent  * multiplier,
          },
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
      isLogIntent: true,
      logged:      true,
      item:        { _id: item._id, itemName: item.itemName, calories: item.calories },
      quantity:    multiplier,
      unit,
      calories:    Math.round(item.calories * multiplier),
    });

  } catch (error) {
    console.error("Log food agent error:", error);
    res.status(500).json({ message: "Failed to process food log", error: error.message });
  }
});

export default geminiRouter;