import { createContext, useContext, useState, useCallback } from "react";
import { api } from "./AuthContext";

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const [isOpen,    setIsOpen]    = useState(false);
  const [messages,  setMessages]  = useState([
    { role: "bot", text: "👋 Hi! I'm your AI nutrition coach. Ask me anything about your diet today!", timestamp: new Date() }
  ]);
  const [isTyping,  setIsTyping]  = useState(false);
  const [pendingTip, setPendingTip] = useState(null); // { foodName, tip }

  const openChat  = () => setIsOpen(true);
  const closeChat = () => setIsOpen(false);
  const toggleChat = () => setIsOpen(o => !o);
  const dismissTip = () => setPendingTip(null);

  // Send a chat message — first checks if it's a food log intent
  const sendMessage = useCallback(async (text, navigate) => {
    if (!text?.trim()) return;

    const userMsg = { role: "user", text: text.trim(), timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    try {
      // ── Step 1: Check if this is a food logging intent ──────────────
      const logRes = await api.post("/gemini/log-food", { message: text.trim() });
      const logData = logRes.data;

      if (logData.isLogIntent) {
        if (logData.logged) {
          // ✅ Successfully logged
          const qty      = logData.quantity;
          const foodName = logData.item.itemName;
          const kcal     = logData.calories;

          const confirmMsg = `✅ Logged ${qty} ${logData.unit}${qty > 1 ? "s" : ""} of **${foodName}** (${kcal} kcal). Your food log has been updated!`;

          setMessages(prev => [...prev, { role: "bot", text: confirmMsg, timestamp: new Date(), isLog: true }]);

          // Trigger auto-tip with updated stats
          api.get("/daily-stats/today").then(({ data: todayStats }) => {
            triggerTip({ itemName: foodName, calories: logData.item.calories }, todayStats);
          }).catch(() => {});

        } else {
          // ❌ Food not in database -> Redirect to Add Item page with AI auto-fill
          const foodTitle = logData.foodName.charAt(0).toUpperCase() + logData.foodName.slice(1);
          const redirectMsg = `✨ **"${foodTitle}"** isn't in your library yet! Taking you to **Add Food Item** to auto-fill its nutrition with AI...`;
          
          setMessages(prev => [...prev, { role: "bot", text: redirectMsg, timestamp: new Date() }]);

          if (navigate) {
            setTimeout(() => {
              setIsOpen(false);
              navigate("/add-item", {
                state: {
                  prefillName: logData.foodName,
                  autoLog: true,
                  quantity: logData.quantity || 1,
                  unit: logData.unit || "serving",
                },
              });
            }, 1000);
          }
        }

        setIsTyping(false);
        return; // Don't proceed to normal chat
      }

      // ── Step 2: Not a log intent → normal chat with context ─────────
      const [statsRes, profileRes] = await Promise.allSettled([
        api.get("/daily-stats/today"),
        api.get("/user/profile"),
      ]);

      const todayStats = statsRes.status === "fulfilled" ? statsRes.value.data : {};
      const profile    = profileRes.status === "fulfilled" ? profileRes.value.data : {};
      const goals      = profile.dailyGoals || {};

      const remaining = {
        calories:      Math.max(0, (goals.calories || 2000) - (todayStats.totalCalories || 0)),
        protein:       Math.max(0, (goals.protein  || 50)   - (todayStats.totalProtein  || 0)),
        carbohydrates: Math.max(0, (goals.carbohydrates || 250) - (todayStats.totalCarbohydrates || 0)),
        fat:           Math.max(0, (goals.fat || 65) - (todayStats.totalFat || 0)),
        fiber:         Math.max(0, (goals.fiber || 30) - (todayStats.totalFiber || 0)),
        water:         Math.max(0, (goals.waterContent || 3000) - (todayStats.totalWaterContent || 0)),
      };

      const todayLog = (todayStats.consumedItems || []).map(item => ({
        itemName:      item.itemName,
        calories:      item.calories || 0,
        protein:       item.protein || 0,
        carbohydrates: item.carbohydrates || 0,
        fat:           item.fat || 0,
      }));

      const history = messages.slice(1).slice(-10);

      const { data } = await api.post("/gemini/chat", {
        message: text.trim(),
        history,
        context: { todayLog, goals, remaining, profile },
      });

      setMessages(prev => [...prev, { role: "bot", text: data.reply, timestamp: new Date() }]);

    } catch (err) {
      const errMsg = err.response?.data?.message || "AI coach is unavailable right now. Try again shortly.";
      setMessages(prev => [...prev, { role: "bot", text: errMsg, timestamp: new Date() }]);
    } finally {
      setIsTyping(false);
    }
  }, [messages]);


  // Trigger auto-tip after food is logged
  const triggerTip = useCallback(async (food, todayStats) => {
    try {
      const profileRes = await api.get("/user/profile");
      const goals = profileRes.data?.dailyGoals || {};

      const { data } = await api.post("/gemini/food-tip", {
        foodName:   food.itemName || food.name || "food",
        nutrients: {
          calories: food.calories || 0,
          protein:  food.protein  || 0,
          fat:      food.fat      || 0,
        },
        todayTotals: {
          totalCalories: todayStats?.totalCalories || 0,
          totalProtein:  todayStats?.totalProtein  || 0,
        },
        goals,
      });

      if (data.tip) {
        setPendingTip({ foodName: food.itemName || food.name || "Food", tip: data.tip });
        // Auto-dismiss after 8 seconds
        setTimeout(() => setPendingTip(null), 8000);
      }
    } catch {
      // Silently fail — tips are non-critical
    }
  }, []);

  return (
    <ChatContext.Provider value={{
      isOpen, openChat, closeChat, toggleChat,
      messages, isTyping, sendMessage,
      pendingTip, dismissTip, triggerTip,
    }}>
      {children}
    </ChatContext.Provider>
  );
}

export const useChat = () => useContext(ChatContext);
