import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { useNavigate } from "react-router";

// ── Mock data (replace with useApp() in your real app) ──
const user = {
  name: "Tejas Karthik",
  goals: {
    calories: 2200, protein: 150, carbohydrates: 250, fat: 65,
    saturatedFat: 20, fiber: 30, totalSugar: 50, addedSugar: 25,
    calcium: 1000, iron: 18, magnesium: 400, potassium: 3500,
    sodium: 2300, zinc: 11, phosphorus: 700, iodine: 150,
    vitaminA: 900, vitaminB1: 1.2, vitaminB2: 1.3, vitaminB3: 16,
    vitaminB6: 1.7, vitaminB12: 2.4, vitaminC: 90, vitaminD: 600,
    vitaminE: 15, vitaminK: 120, folate: 400,
  },
};

const todayNutrients = {
  calories: 412, protein: 62, carbohydrates: 180, fat: 28,
  saturatedFat: 8, fiber: 14, totalSugar: 22, addedSugar: 10,
  calcium: 420, iron: 9, magnesium: 180, potassium: 1600,
  sodium: 980, zinc: 5, phosphorus: 320, iodine: 70,
  vitaminA: 540, vitaminB1: 0.7, vitaminB2: 0.8, vitaminB3: 9,
  vitaminB6: 1.0, vitaminB12: 1.4, vitaminC: 48, vitaminD: 280,
  vitaminE: 8, vitaminK: 60, folate: 220,
};

const weekData = [
  { day: "Mon", calories: 1980 },
  { day: "Tue", calories: 2340 },
  { day: "Wed", calories: 2100 },
  { day: "Thu", calories: 1750 },
  { day: "Fri", calories: 2280 },
  { day: "Sat", calories: 2450 },
  { day: "Sun", calories: 412 },
];

const NUTRIENT_GROUPS = [
  {
    title: "Macronutrients", color: "#27ff60",
    items: [
      { key: "calories", label: "Calories", unit: "kcal" },
      { key: "protein", label: "Protein", unit: "g" },
      { key: "carbohydrates", label: "Carbohydrates", unit: "g" },
      { key: "fat", label: "Total Fat", unit: "g" },
      { key: "saturatedFat", label: "Saturated Fat", unit: "g" },
      { key: "fiber", label: "Dietary Fiber", unit: "g" },
      { key: "totalSugar", label: "Total Sugar", unit: "g" },
      { key: "addedSugar", label: "Added Sugar", unit: "g" },
    ],
  },
  {
    title: "Minerals", color: "#458fff",
    items: [
      { key: "calcium", label: "Calcium", unit: "mg" },
      { key: "iron", label: "Iron", unit: "mg" },
      { key: "magnesium", label: "Magnesium", unit: "mg" },
      { key: "potassium", label: "Potassium", unit: "mg" },
      { key: "sodium", label: "Sodium", unit: "mg" },
      { key: "zinc", label: "Zinc", unit: "mg" },
      { key: "phosphorus", label: "Phosphorus", unit: "mg" },
      { key: "iodine", label: "Iodine", unit: "µg" },
    ],
  },
  {
    title: "Vitamins", color: "#ffff2a",
    items: [
      { key: "vitaminA", label: "Vitamin A", unit: "µg" },
      { key: "vitaminB1", label: "Vitamin B1", unit: "mg" },
      { key: "vitaminB2", label: "Vitamin B2", unit: "mg" },
      { key: "vitaminB3", label: "Vitamin B3", unit: "mg" },
      { key: "vitaminB6", label: "Vitamin B6", unit: "mg" },
      { key: "vitaminB12", label: "Vitamin B12", unit: "µg" },
      { key: "vitaminC", label: "Vitamin C", unit: "mg" },
      { key: "vitaminD", label: "Vitamin D", unit: "IU" },
      { key: "vitaminE", label: "Vitamin E", unit: "mg" },
      { key: "vitaminK", label: "Vitamin K", unit: "µg" },
      { key: "folate", label: "Folate", unit: "µg" },
    ],
  },
];

const SUMMARY_ITEMS = [
  { key: "calories", label: "Calories", unit: "kcal", color: "#ffff2a" },
  { key: "protein",  label: "Protein",  unit: "g",    color: "#27ff60" },
  { key: "carbohydrates", label: "Carbs", unit: "g",  color: "#458fff" },
  { key: "fat",      label: "Fat",      unit: "g",    color: "#f55a3a"},
];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const val = payload[0].value;
  const pct = Math.round((val / user.goals.calories) * 100);
  return (
    <div style={{
      background: "#141414", border: "1px solid #2a2a2a",
      borderRadius: 10, padding: "10px 14px",
    }}>
      <div style={{ fontFamily: "'Familjen Grotesk',sans-serif", fontWeight: 700, color: "#f0f0f0", fontSize: 13 }}>{label}</div>
      <div style={{ fontFamily: "'DM Mono',monospace", color: "#ffff2a", fontSize: 13, marginTop: 2 }}>{val} kcal</div>
      <div style={{ fontSize: 11, color: pct >= 100 ? "#ffff2a" : "#27ae60", marginTop: 2 }}>{pct}% of goal</div>
    </div>
  );
}

function NutrientRow({ label, value, goal, unit, color }) {
  const pct = Math.min(goal > 0 ? (value / goal) * 100 : 0, 100);
  const over = goal > 0 && value > goal;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{ fontSize: 12, color: "#aaa", fontFamily: "'DM Sans',sans-serif" }}>{label}</span>
        <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 11, color: over ? "#ffff2a" : "#e0e0e0" }}>
          {value}<span style={{ color: "#555", marginLeft: 2 }}>{unit}</span>
          <span style={{ color: "#444", margin: "0 4px" }}>/</span>
          <span style={{ color: "#555" }}>{goal}{unit}</span>
        </span>
      </div>
      <div style={{ height: 3, background: "#1a1a1a", borderRadius: 4, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: over ? "#ffff2a" : color, borderRadius: 4, transition: "width 0.6s ease" }} />
      </div>
    </div>
  );
}

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=Familjen+Grotesk:wght@400;500;600;700&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .sp-page {
    min-height: 100vh;
    background: #0a0a0a;
    color: #e0e0e0;
    font-family: 'DM Sans', sans-serif;
    padding-top: 64px;
    padding-bottom: 56px;
  }

  /* Shared navbar identical to HomePage */
  .sp-navbar {
    position: fixed;
    top: 0; left: 0; right: 0;
    z-index: 100;
    display: flex;
    align-items: center;
    color: #27ae60;
    justify-content: space-between;
    padding: 0 12px;
    height: 75px;
    background: rgba(10, 10, 10, 0.72);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border-bottom: 1px solid rgba(39, 174, 96, 0.35);
  }
  @media (min-width: 768px) { .sp-navbar { padding: 0 40px; } }
  @media (min-width: 1024px) { .sp-navbar { padding: 0 56px; } }

  .sp-brand {
    font-size: 34px;
    font-weight: 800;
    letter-spacing: -0.01em;
    color: #f0f0f0;
    font-family: 'Familjen Grotesk', sans-serif;
    display: flex;
    align-items: center;
    line-height: 1;
  }

  .sp-brand-dot { width: 7px; height: 7px; border-radius: 50%; background: #27ae60; display: inline-block; margin-right: 8px; }
  .sp-brand-accent { color: #27ae60; }

  .sp-avatar {
    width: 50px; height: 50px;
    border-radius: 10px;
    background: #0a1a0f;
    border: 1px solid #1a5c32;
    color: #27ae60;
    font-family: 'Familjen Grotesk', sans-serif;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
    transition: background 0.15s, border-color 0.15s;
  }
  .sp-avatar:hover { background: #0f2416; border-color: #27ae60; }

  /* Layout */
  .sp-layout {
    max-width: 1400px;
    margin: 0 auto;
    padding: 0 16px;
  }
  @media (min-width: 768px) { .sp-layout { padding: 0 40px; } }
  @media (min-width: 1024px) { .sp-layout { padding: 0 56px; } }

  /* Hero */
  .sp-hero {
    padding: 32px 0 8px;
  }
  .sp-page-eyebrow {
    font-size: 11px; font-weight: 700; letter-spacing: 0.2em;
    text-transform: uppercase; color: #27ae60;
    font-family: 'DM Mono', monospace; margin-bottom: 6px;
    display: flex; align-items: center; gap: 6px;
  }
  .sp-page-title {
    font-family: 'Familjen Grotesk', sans-serif;
    font-size: clamp(28px, 4vw, 40px);
    font-weight: 800; color: #f5f5f5;
    letter-spacing: -0.02em; line-height: 1.05;
    margin-bottom: 24px;
  }

  /* Tab switcher */
  .sp-tabs {
    display: inline-flex;
    background: #0f0f0f;
    border: 1px solid #1e1e1e;
    border-radius: 10px;
    padding: 4px;
    gap: 4px;
    margin-bottom: 28px;
  }
  .sp-tab {
    padding: 8px 20px;
    border-radius: 7px;
    font-size: 12px; font-weight: 600;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer; border: none;
    transition: background 0.15s, color 0.15s;
    color: #555; background: transparent;
    letter-spacing: 0.03em;
  }
  .sp-tab.active {
    background: #27ae60; color: #fff;
  }
  .sp-tab:not(.active):hover { color: #aaa; }

  /* Two-col grid */
  .sp-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 16px;
  }
  @media (min-width: 768px) {
    .sp-grid { grid-template-columns: 1fr 1fr; gap: 24px; align-items: start; }
    .sp-full { grid-column: span 2; }
  }

  /* Card */
  .sp-card {
    background: #0f0f0f;
    border: 1px solid #1e1e1e;
    border-radius: 16px;
    padding: 20px;
  }

  .sp-card-label {
    font-size: 9px; font-weight: 700;
    letter-spacing: 0.18em; text-transform: uppercase;
    color: #555; margin-bottom: 14px;
    font-family: 'DM Mono', monospace;
  }

  .sp-card-title {
    font-family: 'Familjen Grotesk', sans-serif;
    font-size: 15px; font-weight: 700; color: #e0e0e0;
    margin-bottom: 3px;
  }
  .sp-card-sub { font-size: 11px; color: #555; margin-bottom: 16px; }

  /* Summary grid */
  .sp-summary-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }

  .sp-summary-item {
    background: #111;
    border: 1px solid #1c1c1c;
    border-radius: 12px;
    padding: 14px;
  }

  .sp-summary-top {
    display: flex; align-items: center;
    justify-content: space-between; margin-bottom: 8px;
  }
  .sp-summary-key { font-size: 10px; color: #666; font-weight: 500; text-transform: uppercase; letter-spacing: 0.08em; }
  .sp-summary-val {
    font-family: 'Familjen Grotesk', sans-serif;
    font-size: 24px; font-weight: 800; color: #f0f0f0; line-height: 1; margin-bottom: 6px;
  }
  .sp-summary-unit { font-size: 10px; color: #555; margin-left: 3px; }
  .sp-summary-bar-bg { height: 2px; background: #1a1a1a; border-radius: 4px; overflow: hidden; margin-bottom: 4px; }
  .sp-summary-bar-fill { height: 100%; border-radius: 4px; }
  .sp-summary-pct { font-size: 10px; }

  /* Nutrient group */
  .sp-group-header {
    display: flex; align-items: center; gap: 8px; margin-bottom: 16px;
  }
  .sp-group-emoji { font-size: 16px; }
  .sp-group-title {
    font-family: 'Familjen Grotesk', sans-serif;
    font-size: 14px; font-weight: 700; color: #e0e0e0;
  }
  .sp-group-badge {
    margin-left: auto;
    font-size: 9px; color: #555;
    font-family: 'DM Mono', monospace;
    background: #161616; border: 1px solid #1c1c1c;
    border-radius: 4px; padding: 2px 6px;
  }

  .sp-nutrient-list { display: flex; flex-direction: column; gap: 12px; }

  .sp-divider { height: 1px; background: #181818; margin: 16px 0; }

  /* Chart ref line label */
  .sp-chart-legend {
    display: flex; align-items: center; gap: 6px;
    margin-top: 12px; font-size: 10px; color: #555;
  }
  .sp-chart-legend-line {
    width: 24px; height: 0;
    border-top: 2px dashed #ffff2a;
    opacity: 0.5;
  }
`;

export default function StatsPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("today");

  const weekNutrients = Object.fromEntries(
    Object.entries(todayNutrients).map(([k, v]) => [k, +(v * 6.2).toFixed(2)])
  );
  const nutrients = tab === "today" ? todayNutrients : weekNutrients;
  const mult = tab === "today" ? 1 : 7;

  return (
    <>
      <style>{styles}</style>

      {/* Navbar */}
      <nav className="sp-navbar">
        <div className="sp-brand">
          Balance<span className="sp-brand-accent">-It</span>
        </div>
        <button className="sp-avatar" onClick={() => navigate("/profile")}>
          {user.name.split(" ").map(n => n[0]).join("")}
        </button>
      </nav>

      <div className="sp-page">
        <div className="sp-layout">

          {/* Hero */}
          <div className="sp-hero">
            <div className="sp-page-eyebrow">
              <span>◆</span> Analytics
            </div>
            <h1 className="sp-page-title">Nutrition Stats</h1>

            {/* Tab switcher */}
            <div className="sp-tabs">
              <button className={`sp-tab${tab === "today" ? " active" : ""}`} onClick={() => setTab("today")}>
                Today
              </button>
              <button className={`sp-tab${tab === "week" ? " active" : ""}`} onClick={() => setTab("week")}>
                This Week
              </button>
            </div>
          </div>

          <div className="sp-grid">

            {/* Weekly bar chart — full width */}
            {tab === "week" && (
              <div className="sp-card sp-full">
                <div className="sp-card-label">Weekly Overview</div>
                <div className="sp-card-title">Calorie Intake</div>
                <div className="sp-card-sub">Daily breakdown vs {user.goals.calories} kcal goal</div>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={weekData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e1e1e" vertical={false} />
                    <XAxis dataKey="day" tick={{ fill: "#666", fontSize: 11, fontFamily: "'DM Mono',monospace" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#555", fontSize: 10, fontFamily: "'DM Mono',monospace" }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                    <ReferenceLine y={user.goals.calories} stroke="#ffff2a" strokeDasharray="5 3" strokeOpacity={0.5} />
                    <Bar dataKey="calories" fill="#1e4a2e" radius={[5, 5, 0, 0]}
                      activeBar={{ fill: "#27ae60" }} />
                  </BarChart>
                </ResponsiveContainer>
                <div className="sp-chart-legend">
                  <span className="sp-chart-legend-line" />
                  <span>Daily calorie goal</span>
                </div>
              </div>
            )}

            {/* Summary cards — Today only */}
            {tab === "today" && (
              <div className="sp-card sp-full">
                <div className="sp-card-label">Today's Summary</div>
                <div className="sp-summary-grid">
                  {SUMMARY_ITEMS.map(item => {
                    const val = Math.round(nutrients[item.key]);
                    const goal = user.goals[item.key] * mult;
                    const pct = Math.min(Math.round((val / goal) * 100), 100);
                    return (
                      <div key={item.key} className="sp-summary-item">
                        <div className="sp-summary-top">
                          <span className="sp-summary-key">{item.label}</span>
                          <span style={{ fontSize: 16 }}>{item.emoji}</span>
                        </div>
                        <div className="sp-summary-val">
                          {val}<span className="sp-summary-unit">{item.unit}</span>
                        </div>
                        <div className="sp-summary-bar-bg">
                          <div className="sp-summary-bar-fill" style={{ width: `${pct}%`, background: item.color }} />
                        </div>
                        <div className="sp-summary-pct" style={{ color: item.color }}>{pct}% of goal</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Nutrient groups */}
            {NUTRIENT_GROUPS.map(group => (
              <div key={group.title} className="sp-card">
                <div className="sp-group-header">
                  <span className="sp-group-emoji">{group.emoji}</span>
                  <span className="sp-group-title">{group.title}</span>
                  {tab === "week" && <span className="sp-group-badge">7-day total</span>}
                </div>
                <div className="sp-nutrient-list">
                  {group.items.map(({ key, label, unit }, i) => (
                    <div key={key}>
                      <NutrientRow
                        label={label}
                        value={Number((nutrients[key] || 0).toFixed(2))}
                        goal={user.goals[key] * mult}
                        unit={unit}
                        color={group.color}
                      />
                      {i < group.items.length - 1 && <div className="sp-divider" style={{ margin: "10px 0 0" }} />}
                    </div>
                  ))}
                </div>
              </div>
            ))}

          </div>
        </div>
      </div>
    </>
  );
}

