import { useState, useEffect, useCallback } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from "recharts";
import { useNavigate } from "react-router";
import { useAuth, api } from "../context/AuthContext"; // adjust path as needed

// ── Nutrient key mapping: UI key → DailyStat field ──
const DB_KEY = {
  calories:      "totalCalories",
  protein:       "totalProtein",
  carbohydrates: "totalCarbohydrates",
  fat:           "totalFat",
  saturatedFat:  "totalSaturatedFat",
  fiber:         "totalFiber",
  totalSugar:    "totalSugar",
  addedSugar:    "totalAddedSugar",
  calcium:       "totalCalcium",
  iron:          "totalIron",
  magnesium:     "totalMagnesium",
  potassium:     "totalPotassium",
  sodium:        "totalSodium",
  zinc:          "totalZinc",
  phosphorus:    "totalPhosphorus",
  iodine:        "totalIodine",
  vitaminA:      "totalVitaminA",
  vitaminB1:     "totalVitaminB1",
  vitaminB2:     "totalVitaminB2",
  vitaminB3:     "totalVitaminB3",
  vitaminB6:     "totalVitaminB6",
  vitaminB12:    "totalVitaminB12",
  vitaminC:      "totalVitaminC",
  vitaminD:      "totalVitaminD",
  vitaminE:      "totalVitaminE",
  vitaminK:      "totalVitaminK",
  folate:        "totalFolate",
  waterContent: "totalWaterContent",
};

const NUTRIENT_GROUPS = [
  {
    title: "Macronutrients", color: "#27ff60",
    items: [
      { key: "calories",      label: "Calories",       unit: "kcal" },
      { key: "protein",       label: "Protein",        unit: "g" },
      { key: "carbohydrates", label: "Carbohydrates",  unit: "g" },
      { key: "fat",           label: "Total Fat",      unit: "g" },
      { key: "saturatedFat",  label: "Saturated Fat",  unit: "g" },
      { key: "fiber",         label: "Dietary Fiber",  unit: "g" },
      { key: "totalSugar",    label: "Total Sugar",    unit: "g" },
      { key: "addedSugar",    label: "Added Sugar",    unit: "g" },
    ],
  },
  {
    title: "Minerals", color: "#458fff",
    items: [
      { key: "calcium",    label: "Calcium",    unit: "mg" },
      { key: "iron",       label: "Iron",       unit: "mg" },
      { key: "magnesium",  label: "Magnesium",  unit: "mg" },
      { key: "potassium",  label: "Potassium",  unit: "mg" },
      { key: "sodium",     label: "Sodium",     unit: "mg" },
      { key: "zinc",       label: "Zinc",       unit: "mg" },
      { key: "phosphorus", label: "Phosphorus", unit: "mg" },
      { key: "iodine",     label: "Iodine",     unit: "µg" },
    ],
  },
  {
    title: "Vitamins", color: "#ffff2a",
    items: [
      { key: "vitaminA",   label: "Vitamin A",   unit: "µg" },
      { key: "vitaminB1",  label: "Vitamin B1",  unit: "mg" },
      { key: "vitaminB2",  label: "Vitamin B2",  unit: "mg" },
      { key: "vitaminB3",  label: "Vitamin B3",  unit: "mg" },
      { key: "vitaminB6",  label: "Vitamin B6",  unit: "mg" },
      { key: "vitaminB12", label: "Vitamin B12", unit: "µg" },
      { key: "vitaminC",   label: "Vitamin C",   unit: "mg" },
      { key: "vitaminD",   label: "Vitamin D",   unit: "IU" },
      { key: "vitaminE",   label: "Vitamin E",   unit: "mg" },
      { key: "vitaminK",   label: "Vitamin K",   unit: "µg" },
      { key: "folate",     label: "Folate",      unit: "µg" },
    ],
  },
  {
    title: "Hydration",
    color: "#00d4ff",
    items: [
      {
        key: "waterContent",
        label: "Water Intake",
        unit: "ml"
      }
    ]
  }
];

const SUMMARY_ITEMS = [
  { key: "calories",      label: "Calories", unit: "kcal", color: "#ffff2a" },
  { key: "protein",       label: "Protein",  unit: "g",    color: "#27ff60" },
  { key: "carbohydrates", label: "Carbs",    unit: "g",    color: "#458fff" },
  { key: "fat",           label: "Fat",      unit: "g",    color: "#f55a3a" },
];

// ── Helpers ──
function todayStr() {
  return new Date().toISOString().slice(0, 10); // "2026-06-16"
}

function last7Days() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    return d.toISOString().slice(0, 10);
  });
}

function dayLabel(dateStr) {
  return new Date(dateStr + "T12:00:00").toLocaleDateString("en-US", { weekday: "short" });
}

// Convert a DailyStat doc → flat UI nutrient map
function statToNutrients(stat) {
  if (!stat) return null;
  return Object.fromEntries(
    Object.entries(DB_KEY).map(([uiKey, dbKey]) => [uiKey, stat[dbKey] ?? 0])
  );
}

// Sum an array of nutrient maps
function sumNutrients(maps) {
  const result = {};
  for (const map of maps) {
    for (const [k, v] of Object.entries(map)) {
      result[k] = (result[k] ?? 0) + v;
    }
  }
  return result;
}

// ── Sub-components ──
function CustomTooltip({ active, payload, label, calorieGoal }) {
  if (!active || !payload?.length) return null;
  const val = payload[0].value;
  const pct = Math.round((val / calorieGoal) * 100);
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

function SkeletonCard({ height = 120 }) {
  return (
    <div className="sp-card sp-full" style={{ height, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{ color: "#333", fontSize: 12, fontFamily: "'DM Mono',monospace", letterSpacing: "0.1em" }}>
        Loading…
      </span>
    </div>
  );
}

// ── Styles ──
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
    font-size: 34px; font-weight: 800; letter-spacing: -0.01em;
    color: #f0f0f0; font-family: 'Familjen Grotesk', sans-serif;
    display: flex; align-items: center; line-height: 1;
  }
  .sp-brand-accent { color: #27ae60; }

  .avatar-btn { width: 36px; height: 36px; background: none; border: none; color: #555; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: color 0.15s; padding: 0; }
  .avatar-btn:hover { color: #27ae60; }

  .sp-layout { max-width: 1400px; margin: 0 auto; padding: 0 16px; }
  @media (min-width: 768px)  { .sp-layout { padding: 0 40px; } }
  @media (min-width: 1024px) { .sp-layout { padding: 0 56px; } }

  .sp-hero { padding: 32px 0 8px; }
  .sp-page-eyebrow {
    font-size: 11px; font-weight: 700; letter-spacing: 0.2em;
    text-transform: uppercase; color: #27ae60;
    font-family: 'DM Mono', monospace; margin-bottom: 6px;
    display: flex; align-items: center; gap: 6px;
  }
  .sp-page-title {
    font-family: 'Familjen Grotesk', sans-serif;
    font-size: clamp(28px, 4vw, 40px); font-weight: 800;
    color: #f5f5f5; letter-spacing: -0.02em; line-height: 1.05;
    margin-bottom: 24px;
  }

  .sp-tabs {
    display: inline-flex; background: #0f0f0f;
    border: 1px solid #1e1e1e; border-radius: 10px;
    padding: 4px; gap: 4px; margin-bottom: 28px;
  }
  .sp-tab {
    padding: 8px 20px; border-radius: 7px;
    font-size: 12px; font-weight: 600;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer; border: none;
    transition: background 0.15s, color 0.15s;
    color: #555; background: transparent; letter-spacing: 0.03em;
  }
  .sp-tab.active { background: #27ae60; color: #fff; }
  .sp-tab:not(.active):hover { color: #aaa; }

  .sp-grid { display: grid; grid-template-columns: 1fr; gap: 16px; }
  @media (min-width: 768px) {
    .sp-grid { grid-template-columns: 1fr 1fr; gap: 24px; align-items: start; }
    .sp-full { grid-column: span 2; }
  }

  .sp-card { background: #0f0f0f; border: 1px solid #1e1e1e; border-radius: 16px; padding: 20px; }
  .sp-card-label {
    font-size: 9px; font-weight: 700; letter-spacing: 0.18em;
    text-transform: uppercase; color: #555; margin-bottom: 14px;
    font-family: 'DM Mono', monospace;
  }
  .sp-card-title { font-family: 'Familjen Grotesk', sans-serif; font-size: 15px; font-weight: 700; color: #e0e0e0; margin-bottom: 3px; }
  .sp-card-sub { font-size: 11px; color: #555; margin-bottom: 16px; }

  .sp-summary-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .sp-summary-item { background: #111; border: 1px solid #1c1c1c; border-radius: 12px; padding: 14px; }
  .sp-summary-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
  .sp-summary-key { font-size: 10px; color: #666; font-weight: 500; text-transform: uppercase; letter-spacing: 0.08em; }
  .sp-summary-val { font-family: 'Familjen Grotesk', sans-serif; font-size: 24px; font-weight: 800; color: #f0f0f0; line-height: 1; margin-bottom: 6px; }
  .sp-summary-unit { font-size: 10px; color: #555; margin-left: 3px; }
  .sp-summary-bar-bg { height: 2px; background: #1a1a1a; border-radius: 4px; overflow: hidden; margin-bottom: 4px; }
  .sp-summary-bar-fill { height: 100%; border-radius: 4px; }
  .sp-summary-pct { font-size: 10px; }

  .sp-group-header { display: flex; align-items: center; gap: 8px; margin-bottom: 16px; }
  .sp-group-title { font-family: 'Familjen Grotesk', sans-serif; font-size: 14px; font-weight: 700; color: #e0e0e0; }
  .sp-group-badge {
    margin-left: auto; font-size: 9px; color: #555;
    font-family: 'DM Mono', monospace;
    background: #161616; border: 1px solid #1c1c1c;
    border-radius: 4px; padding: 2px 6px;
  }

  .sp-nutrient-list { display: flex; flex-direction: column; gap: 12px; }
  .sp-divider { height: 1px; background: #181818; margin: 16px 0; }

  .sp-chart-legend { display: flex; align-items: center; gap: 6px; margin-top: 12px; font-size: 10px; color: #555; }
  .sp-chart-legend-line { width: 24px; height: 0; border-top: 2px dashed #ffff2a; opacity: 0.5; }

  .sp-error {
    font-size: 12px; color: #f55a3a; font-family: 'DM Mono', monospace;
    background: #1a0a08; border: 1px solid #3a1810;
    border-radius: 10px; padding: 12px 16px;
  }
`;

// ── Main component ──
export default function StatsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [tab, setTab]           = useState("today");
  const [todayStat, setTodayStat]   = useState(null);
  const [weekStats, setWeekStats]   = useState([]);  // array of DailyStat docs for last 7 days
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  const goals = user?.dailyGoals ?? {};

  // ── Fetch today's stat ──
  const fetchToday = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get(`/daily-stats/today`);
      setTodayStat(data);
    } catch (e) {
      setError("Failed to load today's data.");
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Fetch last 7 days ──
  const fetchWeek = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get(`/daily-stats/last7days`);
      setWeekStats(data);
    } catch {
      setError("Failed to load weekly data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === "today") fetchToday();
    else fetchWeek();
  }, [tab, fetchToday, fetchWeek]);

  // ── Derived data ──
  const todayNutrients  = statToNutrients(todayStat) ?? Object.fromEntries(Object.keys(DB_KEY).map(k => [k, 0]));

  const weekNutrientMaps = weekStats.map(s => statToNutrients(s) ?? Object.fromEntries(Object.keys(DB_KEY).map(k => [k, 0])));
  const weekTotalNutrients = sumNutrients(weekNutrientMaps);

  const weekChartData = weekStats.map(s => ({
    day: dayLabel(s.date),
    calories: Math.round(s.totalCalories ?? 0),
  }));

  const nutrients = tab === "today" ? todayNutrients : weekTotalNutrients;
  const mult      = tab === "today" ? 1 : 7;

  const initials = user?.name?.split(" ").map(n => n[0]).join("") ?? "?";

  return (
    <>
      <style>{styles}</style>

      <nav className="sp-navbar">
        <div className="sp-brand">
          Balance<span className="sp-brand-accent">-It</span>
        </div>
        <button className="avatar-btn" onClick={() => navigate("/profile")}>
          <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
            <circle cx={12} cy={7} r={4}/>
          </svg>
        </button>
      </nav>

      <div className="sp-page">
        <div className="sp-layout">

          <div className="sp-hero">
            <div className="sp-page-eyebrow"><span>◆</span> Analytics</div>
            <h1 className="sp-page-title">Nutrition Stats</h1>
            <div className="sp-tabs">
              <button className={`sp-tab${tab === "today" ? " active" : ""}`} onClick={() => setTab("today")}>Today</button>
              <button className={`sp-tab${tab === "week"  ? " active" : ""}`} onClick={() => setTab("week")}>This Week</button>
            </div>
          </div>

          <div className="sp-grid">

            {error && <div className="sp-error sp-full">{error}</div>}

            {loading ? (
              <>
                <SkeletonCard height={160} />
                <SkeletonCard height={280} />
                <SkeletonCard height={280} />
                <SkeletonCard height={280} />
              </>
            ) : (
              <>
                {/* ── Weekly bar chart ── */}
                {tab === "week" && (
                  <div className="sp-card sp-full">
                    <div className="sp-card-label">Weekly Overview</div>
                    <div className="sp-card-title">Calorie Intake</div>
                    <div className="sp-card-sub">Daily breakdown vs {goals.calories ?? 0} kcal goal</div>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={weekChartData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e1e1e" vertical={false} />
                        <XAxis dataKey="day" tick={{ fill: "#666", fontSize: 11, fontFamily: "'DM Mono',monospace" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: "#555", fontSize: 10, fontFamily: "'DM Mono',monospace" }} axisLine={false} tickLine={false} />
                        <Tooltip content={<CustomTooltip calorieGoal={goals.calories ?? 2000} />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                        <ReferenceLine y={goals.calories} stroke="#ffff2a" strokeDasharray="5 3" strokeOpacity={0.5} />
                        <Bar dataKey="calories" fill="#1e4a2e" radius={[5, 5, 0, 0]} activeBar={{ fill: "#27ae60" }} />
                      </BarChart>
                    </ResponsiveContainer>
                    <div className="sp-chart-legend">
                      <span className="sp-chart-legend-line" />
                      <span>Daily calorie goal</span>
                    </div>
                  </div>
                )}

                {/* ── Today summary cards ── */}
                {tab === "today" && (
                  <div className="sp-card sp-full">
                    <div className="sp-card-label">Today's Summary</div>
                    <div className="sp-summary-grid">
                      {SUMMARY_ITEMS.map(item => {
                        const val  = Math.round(nutrients[item.key] ?? 0);
                        const goal = (goals[item.key] ?? 0) * mult;
                        const pct  = goal > 0 ? Math.min(Math.round((val / goal) * 100), 100) : 0;
                        return (
                          <div key={item.key} className="sp-summary-item">
                            <div className="sp-summary-top">
                              <span className="sp-summary-key">{item.label}</span>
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

                {/* ── Nutrient groups ── */}
                {NUTRIENT_GROUPS.map(group => (
                  <div key={group.title} className="sp-card">
                    <div className="sp-group-header">
                      <span className="sp-group-title">{group.title}</span>
                      {tab === "week" && <span className="sp-group-badge">7-day total</span>}
                    </div>
                    <div className="sp-nutrient-list">
                      {group.items.map(({ key, label, unit }, i) => (
                        <div key={key}>
                          <NutrientRow
                            label={label}
                            value={Number((nutrients[key] ?? 0).toFixed(2))}
                            goal={(goals[key] ?? 0) * mult}
                            unit={unit}
                            color={group.color}
                          />
                          {i < group.items.length - 1 && <div className="sp-divider" style={{ margin: "10px 0 0" }} />}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </>
            )}

          </div>
        </div>
      </div>
    </>
  );
}