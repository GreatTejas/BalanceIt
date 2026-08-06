import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth, api } from "../context/AuthContext";

const GOAL_GROUPS = [
  {
    title: "Calories & Macros", color: "#27ff60",
    items: [
      { key: "calories",      label: "Calories",       unit: "kcal" },
      { key: "protein",       label: "Protein",        unit: "g" },
      { key: "carbohydrates", label: "Carbohydrates",  unit: "g" },
      { key: "fat",           label: "Fat",            unit: "g" },
      { key: "saturatedFat",  label: "Saturated Fat",  unit: "g" },
      { key: "fiber",         label: "Dietary Fiber",  unit: "g" },
      { key: "totalSugar",    label: "Total Sugar",    unit: "g" },
      { key: "addedSugar",    label: "Added Sugar",    unit: "g" },
    ],
  },
  {
    title: "Minerals", color: "#4a8fff",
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
    title: "Vitamins", color: "#fffd30",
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
];

const BMI_RANGES = [
  { label: "Underweight", range: "< 18.5",    color: "#4a8fff", w: 25   },
  { label: "Normal",      range: "18.5–24.9", color: "#27ae60", w: 32.5 },
  { label: "Overweight",  range: "25–29.9",   color: "#c8972a", w: 25   },
  { label: "Obese",       range: "≥ 30",      color: "#c04040", w: 17.5 },
];

const ACTIVITY_OPTIONS = ["Sedentary", "Lightly Active", "Moderately Active", "Very Active", "Extra Active"];
const GENDER_OPTIONS   = ["Male", "Female", "Other"];

/* ── Nutrition Goal Calculator (Mifflin-St Jeor + macro splits) ── */
function generateGoals({ age, gender, weight, height, activityLevel }) {
  const a = Number(age), w = Number(weight), h = Number(height);
  if (!a || !w || !h) return null;

  // Step 1: BMR
  let bmr;
  if (gender === "Male")        bmr = 10 * w + 6.25 * h - 5 * a + 5;
  else if (gender === "Female") bmr = 10 * w + 6.25 * h - 5 * a - 161;
  else                          bmr = 10 * w + 6.25 * h - 5 * a - 78; // Other: midpoint

  // Step 2: TDEE via activity multiplier
  const MULTIPLIERS = {
    "Sedentary": 1.2, "Lightly Active": 1.375,
    "Moderately Active": 1.55, "Very Active": 1.725, "Extra Active": 1.9,
  };
  const calories = Math.round(bmr * (MULTIPLIERS[activityLevel] || 1.2));

  // Step 3: Macro splits
  const protein       = Math.round((calories * 0.25) / 4);
  const carbohydrates = Math.round((calories * 0.45) / 4);
  const fat           = Math.round((calories * 0.30) / 9);
  const saturatedFat  = Math.round(fat * 0.33);
  const fiber         = Math.round((calories / 1000) * 14);
  const totalSugar    = Math.round((calories * 0.10) / 4);
  const addedSugar    = Math.round((calories * 0.05) / 4);
  // Water: 35ml per kg, rounded to nearest 250ml
  const waterContent  = Math.round((35 * w) / 250) * 250;

  return { calories, protein, carbohydrates, fat, saturatedFat,
           fiber, totalSugar, addedSugar, waterContent };
}

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=Familjen+Grotesk:wght@400;500;600;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }

  .pp-page { min-height: 100vh; background: #0a0a0a; color: #e0e0e0; font-family: 'DM Sans', sans-serif; padding-top: 64px; padding-bottom: 80px; }

  .pp-navbar { position: fixed; top: 0; left: 0; right: 0; z-index: 100; display: flex; align-items: center; justify-content: space-between; padding: 0 12px; height: 75px; background: rgba(10,10,10,0.82); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); border-bottom: 1px solid rgba(39,174,96,0.2); }
  @media (min-width: 768px)  { .pp-navbar { padding: 0 40px; } }
  @media (min-width: 1024px) { .pp-navbar { padding: 0 56px; } }

  .pp-brand { font-size: 26px; font-weight: 800; letter-spacing: -0.01em; color: #f0f0f0; font-family: 'Familjen Grotesk', sans-serif; display: flex; align-items: center; line-height: 1; }
  .pp-brand-accent { color: #27ae60; }
  .avatar-btn { width: 36px; height: 36px; background: none; border: none; color: #555; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: color 0.15s; padding: 0; }
  .avatar-btn:hover { color: #27ae60; }
  .pp-layout { max-width: 1400px; margin: 0 auto; padding: 0 16px; }
  @media (min-width: 768px)  { .pp-layout { padding: 0 40px; } }
  @media (min-width: 1024px) { .pp-layout { padding: 0 56px; } }

  .pp-hero { padding: 28px 0 20px; display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; }
  .pp-eyebrow { font-size: 11px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #27ae60; font-family: 'DM Mono', monospace; margin-bottom: 6px; }
  .pp-name { font-family: 'Familjen Grotesk', sans-serif; font-size: clamp(24px, 5vw, 40px); font-weight: 800; color: #f5f5f5; letter-spacing: -0.02em; line-height: 1.05; }

  .pp-photo-wrap { position: relative; flex-shrink: 0; }
  .pp-photo { width: 72px; height: 72px; border-radius: 16px; background: #111; border: 1px solid #1e1e1e; display: flex; align-items: center; justify-content: center; font-family: 'Familjen Grotesk', sans-serif; font-size: 22px; font-weight: 800; color: #27ae60; overflow: hidden; }
  .pp-photo img { width: 100%; height: 100%; object-fit: cover; }
  .pp-photo-edit-btn { position: absolute; bottom: -4px; right: -4px; width: 24px; height: 24px; border-radius: 7px; background: #27ae60; border: 2px solid #0a0a0a; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #fff; }

  .pp-edit-cta { display: inline-flex; align-items: center; gap: 7px; padding: 9px 18px; background: #111; border: 1px solid #1e1e1e; border-radius: 10px; color: #aaa; font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif; margin-bottom: 24px; }
  .pp-edit-cta:hover { border-color: #27ae60; color: #27ae60; background: #0d1f14; }

  .pp-cols { display: flex; flex-direction: column; gap: 12px; }
  .pp-left-col { display: flex; flex-direction: column; gap: 12px; }
  .pp-right-col { display: flex; flex-direction: column; }
  @media (min-width: 900px) {
    .pp-cols { flex-direction: row; align-items: flex-start; gap: 24px; }
    .pp-left-col { width: 340px; flex-shrink: 0; position: sticky; top: 80px; }
    .pp-right-col { flex: 1; min-width: 0; }
  }
  @media (min-width: 1200px) { .pp-left-col { width: 380px; } }

  .pp-card { background: #0f0f0f; border: 1px solid #1e1e1e; border-radius: 16px; padding: 18px 20px; }
  .pp-card-lbl { font-size: 9px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: #444; margin-bottom: 14px; font-family: 'DM Mono', monospace; }

  .pp-stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .pp-stat { background: #111; border: 1px solid #1c1c1c; border-radius: 12px; padding: 14px 12px; }
  .pp-stat-lbl { font-size: 10px; color: #555; font-family: 'DM Mono', monospace; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 4px; }
  .pp-stat-val { font-family: 'Familjen Grotesk', sans-serif; font-size: 20px; font-weight: 800; color: #f0f0f0; line-height: 1; }
  .pp-stat-unit { font-size: 10px; color: #555; margin-left: 3px; }

  .pp-bmi-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
  .pp-bmi-num { font-family: 'Familjen Grotesk', sans-serif; font-size: 44px; font-weight: 900; line-height: 1; letter-spacing: -0.03em; }
  .pp-bmi-status { font-size: 12px; font-weight: 600; margin-top: 3px; }
  .pp-bmi-legend { display: flex; flex-direction: column; gap: 5px; }
  .pp-bmi-legend-row { display: flex; align-items: center; gap: 6px; font-size: 10px; color: #666; font-family: 'DM Mono', monospace; white-space: nowrap; }
  .pp-bmi-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
  .pp-bmi-bar { display: flex; height: 5px; border-radius: 5px; overflow: hidden; margin-bottom: 8px; }
  .pp-bmi-seg { height: 100%; }
  .pp-bmi-ptr-wrap { position: relative; height: 10px; }
  .pp-bmi-ptr { position: absolute; top: 0; width: 10px; height: 10px; border-radius: 50%; border: 2px solid #0a0a0a; transform: translateX(-50%); transition: left 0.5s ease; }

  .pp-water-row { display: flex; align-items: center; justify-content: space-between; }
  .pp-water-num { font-family: 'Familjen Grotesk', sans-serif; font-size: 30px; font-weight: 800; color: #4a8fff; line-height: 1; }
  .pp-water-unit { font-size: 12px; color: #555; margin-left: 3px; }
  .pp-water-sub { font-size: 11px; color: #555; margin-top: 3px; }
  .pp-water-bar-bg { height: 3px; background: #1a1a1a; border-radius: 4px; overflow: hidden; margin-top: 12px; }
  .pp-water-bar { height: 100%; background: #4a8fff; border-radius: 4px; }

  .pp-sec-head { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
  .pp-sec-title { font-family: 'Familjen Grotesk', sans-serif; font-size: 15px; font-weight: 800; color: #e0e0e0; }

  .pp-group { background: #0f0f0f; border: 1px solid #1e1e1e; border-radius: 14px; overflow: hidden; margin-bottom: 10px; }
  .pp-group-btn { width: 100%; padding: 14px 18px; display: flex; align-items: center; justify-content: space-between; background: transparent; border: none; cursor: pointer; transition: background 0.12s; }
  .pp-group-btn:hover { background: rgba(255,255,255,0.02); }
  .pp-group-left { display: flex; align-items: center; gap: 10px; }
  .pp-group-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
  .pp-group-title { font-family: 'Familjen Grotesk', sans-serif; font-size: 13px; font-weight: 700; color: #e0e0e0; }
  .pp-chevron { color: #444; transition: transform 0.2s; }
  .pp-chevron.open { transform: rotate(180deg); }
  .pp-group-divider { height: 1px; background: #181818; }
  .pp-group-items { padding: 14px 18px 18px; display: flex; flex-direction: column; gap: 12px; }
  .pp-goal-row { display: flex; flex-direction: column; gap: 4px; }
  .pp-goal-top { display: flex; justify-content: space-between; align-items: baseline; }
  .pp-goal-lbl { font-size: 12px; color: #aaa; }
  .pp-goal-val { font-family: 'DM Mono', monospace; font-size: 12px; color: #e0e0e0; }
  .pp-goal-unit { font-size: 10px; color: #555; margin-left: 2px; }
  .pp-goal-bar-bg { height: 2px; background: #1a1a1a; border-radius: 3px; overflow: hidden; }
  .pp-goal-bar { height: 100%; border-radius: 3px; width: 100%; }

  /* Skeleton */
  .pp-skeleton { background: #111; border-radius: 12px; animation: ppSk 1.4s ease-in-out infinite; }
  @keyframes ppSk { 0%,100%{opacity:0.4} 50%{opacity:0.8} }

  /* Save feedback toast */
  .pp-toast { position: fixed; bottom: 90px; left: 50%; transform: translateX(-50%); background: #0d2b1a; border: 1px solid #27ae60; border-radius: 10px; padding: 10px 20px; color: #27ae60; font-size: 13px; font-weight: 600; font-family: 'DM Sans', sans-serif; z-index: 600; display: flex; align-items: center; gap: 8px; animation: toastIn 0.2s ease; white-space: nowrap; }
  @keyframes toastIn { from { opacity:0; transform: translateX(-50%) translateY(8px); } to { opacity:1; transform: translateX(-50%) translateY(0); } }

  /* Error banner */
  .pp-error { background: #1a0a0a; border: 1px solid #3a1414; border-radius: 10px; padding: 10px 16px; color: #e05555; font-size: 12px; margin-bottom: 16px; display: flex; align-items: center; gap: 8px; }

  /* Modal */
  .pp-overlay { position: fixed; inset: 0; z-index: 500; background: rgba(0,0,0,0.78); backdrop-filter: blur(8px); display: flex; align-items: flex-end; justify-content: center; }
  @media (min-width: 640px) { .pp-overlay { align-items: center; padding: 20px; } }
  .pp-modal { background: #0f0f0f; border: 1px solid #222; border-radius: 22px 22px 0 0; width: 100%; max-width: 580px; max-height: 92vh; display: flex; flex-direction: column; animation: ppUp 0.22s ease; }
  @media (min-width: 640px) { .pp-modal { border-radius: 20px; max-height: 86vh; } }
  @keyframes ppUp { from{transform:translateY(30px);opacity:0} to{transform:translateY(0);opacity:1} }

  .pp-modal-head { flex-shrink: 0; padding: 18px 20px 14px; background: #0f0f0f; border-bottom: 1px solid #1a1a1a; border-radius: 22px 22px 0 0; }
  @media (min-width: 640px) { .pp-modal-head { border-radius: 20px 20px 0 0; } }
  .pp-modal-head-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
  .pp-modal-title { font-family: 'Familjen Grotesk', sans-serif; font-size: 17px; font-weight: 800; color: #f0f0f0; }
  .pp-modal-close { width: 30px; height: 30px; border-radius: 8px; background: #1a1a1a; border: 1px solid #2a2a2a; color: #888; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: color 0.15s; }
  .pp-modal-close:hover { color: #e0e0e0; }
  .pp-modal-tabs { display: flex; gap: 4px; background: #141414; border-radius: 9px; padding: 3px; }
  .pp-modal-tab { flex: 1; padding: 8px; border-radius: 7px; border: none; cursor: pointer; font-family: 'DM Sans', sans-serif; font-size: 12px; font-weight: 700; transition: all 0.15s; background: transparent; color: #555; }
  .pp-modal-tab.active { background: #27ae60; color: #fff; }
  .pp-modal-tab:not(.active):hover { color: #aaa; }

  .pp-modal-body { flex: 1; overflow-y: auto; padding: 20px; scrollbar-width: thin; scrollbar-color: #2a2a2a transparent; -webkit-overflow-scrolling: touch; }
  .pp-modal-body::-webkit-scrollbar { width: 4px; }
  .pp-modal-body::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 4px; }

  .pp-modal-foot { flex-shrink: 0; display: flex; gap: 10px; padding: 14px 20px; background: #0f0f0f; border-top: 1px solid #1a1a1a; }
  .pp-modal-cancel { flex: 1; padding: 12px; background: #141414; border: 1px solid #1e1e1e; border-radius: 10px; color: #888; font-family: 'Familjen Grotesk', sans-serif; font-size: 13px; font-weight: 700; cursor: pointer; transition: all 0.15s; }
  .pp-modal-cancel:hover { color: #e0e0e0; border-color: #333; }
  .pp-modal-save { flex: 2; padding: 12px; background: #27ae60; border: none; border-radius: 10px; color: #fff; font-family: 'Familjen Grotesk', sans-serif; font-size: 13px; font-weight: 800; cursor: pointer; transition: background 0.15s; display: flex; align-items: center; justify-content: center; gap: 8px; }
  .pp-modal-save:hover:not(:disabled) { background: #1e9652; }
  .pp-modal-save:disabled { background: #1a3a28; color: #3a6a4a; cursor: not-allowed; }

  .pp-form-section { margin-bottom: 22px; }
  .pp-form-sec-title { font-size: 10px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: #555; font-family: 'DM Mono', monospace; margin-bottom: 10px; display: flex; align-items: center; gap: 8px; }
  .pp-form-sec-line { flex: 1; height: 1px; background: #1e1e1e; }
  .pp-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .pp-form-field { display: flex; flex-direction: column; gap: 5px; }
  .pp-form-label { font-size: 10px; font-weight: 600; color: #666; text-transform: uppercase; letter-spacing: 0.1em; font-family: 'DM Mono', monospace; }
  .pp-form-input { background: #111; border: 1px solid #1e1e1e; border-radius: 9px; color: #f0f0f0; font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 500; padding: 10px 12px; outline: none; transition: border-color 0.15s; width: 100%; -moz-appearance: textfield; }
  .pp-form-input::-webkit-outer-spin-button, .pp-form-input::-webkit-inner-spin-button { -webkit-appearance: none; }
  .pp-form-input::placeholder { color: #333; }
  .pp-form-input:focus { border-color: #27ae60; }
  .pp-form-select { background: #111; border: 1px solid #1e1e1e; border-radius: 9px; color: #f0f0f0; font-family: 'DM Sans', sans-serif; font-size: 13px; padding: 10px 12px; outline: none; cursor: pointer; width: 100%; transition: border-color 0.15s; }
  .pp-form-select:focus { border-color: #27ae60; }
  .pp-form-photo-row { display: flex; align-items: center; gap: 14px; margin-bottom: 4px; }
  .pp-form-photo-prev { width: 60px; height: 60px; border-radius: 14px; background: #111; border: 1px solid #1e1e1e; display: flex; align-items: center; justify-content: center; font-family: 'Familjen Grotesk', sans-serif; font-size: 16px; font-weight: 800; color: #27ae60; overflow: hidden; flex-shrink: 0; }
  .pp-form-photo-prev img { width: 100%; height: 100%; object-fit: cover; }
  .pp-form-upload-btn { display: inline-flex; align-items: center; gap: 6px; background: #111; border: 1px solid #1e1e1e; border-radius: 8px; padding: 8px 14px; color: #aaa; font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif; }
  .pp-form-upload-btn:hover { border-color: #27ae60; color: #27ae60; }
  .pp-form-upload-hint { font-size: 10px; color: #444; margin-top: 4px; font-family: 'DM Mono', monospace; }
  .pp-goals-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  @media (min-width: 400px) { .pp-goals-grid { grid-template-columns: 1fr 1fr 1fr; } }
  @keyframes spin { to { transform: rotate(360deg); } }
  .pp-spinner { width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; }

  /* Auto-generate banner */
  .pp-gen-banner { background: linear-gradient(135deg, #0d1f14 0%, #0a1520 100%); border: 1px solid #1e3a28; border-radius: 13px; padding: 14px 16px; margin-bottom: 20px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .pp-gen-banner-text { flex: 1; min-width: 0; }
  .pp-gen-banner-title { font-family: 'Familjen Grotesk', sans-serif; font-size: 13px; font-weight: 800; color: #e0e0e0; margin-bottom: 3px; }
  .pp-gen-banner-sub { font-size: 10px; color: #555; font-family: 'DM Mono', monospace; line-height: 1.5; }
  .pp-gen-btn { flex-shrink: 0; display: flex; align-items: center; gap: 6px; padding: 9px 14px; background: #27ae60; border: none; border-radius: 9px; color: #fff; font-family: 'Familjen Grotesk', sans-serif; font-size: 12px; font-weight: 800; cursor: pointer; transition: background 0.15s; white-space: nowrap; }
  .pp-gen-btn:hover:not(:disabled) { background: #1e9652; }
  .pp-gen-btn:disabled { background: #1a3a28; color: #3a6a4a; cursor: not-allowed; }
  .pp-gen-success { display: flex; align-items: center; gap: 6px; background: #0d2b1a; border: 1px solid #27ae60; border-radius: 8px; padding: 8px 12px; color: #27ae60; font-size: 11px; font-weight: 600; font-family: 'DM Sans', sans-serif; margin-bottom: 16px; animation: toastIn 0.2s ease; }
  .pp-gen-warn { display: flex; align-items: center; gap: 6px; background: #1a1208; border: 1px solid #4a3a10; border-radius: 8px; padding: 8px 12px; color: #c8972a; font-size: 11px; font-weight: 600; font-family: 'DM Sans', sans-serif; margin-bottom: 16px; animation: toastIn 0.2s ease; }
`;

function Chevron({ open }) {
  return (
    <svg className={`pp-chevron${open ? " open" : ""}`} width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <polyline points="6 9 12 15 18 9"/>
    </svg>
  );
}

function GoalGroup({ group, goals }) {
  const [open, setOpen] = useState(group.title.includes("Calorie"));
  return (
    <div className="pp-group">
      <button className="pp-group-btn" onClick={() => setOpen(o => !o)}>
        <div className="pp-group-left">
          <span className="pp-group-dot" style={{ background: group.color }} />
          <span className="pp-group-title">{group.title}</span>
        </div>
        <Chevron open={open} />
      </button>
      {open && <>
        <div className="pp-group-divider" />
        <div className="pp-group-items">
          {group.items.map(({ key, label, unit }) => (
            <div key={key} className="pp-goal-row">
              <div className="pp-goal-top">
                <span className="pp-goal-lbl">{label}</span>
                <span className="pp-goal-val">{goals?.[key] ?? "—"}<span className="pp-goal-unit">{unit}</span></span>
              </div>
              <div className="pp-goal-bar-bg">
                <div className="pp-goal-bar" style={{ background: group.color + "55" }} />
              </div>
            </div>
          ))}
        </div>
      </>}
    </div>
  );
}

/* ── Edit Modal ── */
function EditModal({ user, onClose, onSaved }) {
  const { updateProfile } = useAuth();
  const [tab, setTab]     = useState("details");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [photoPreview, setPhotoPreview] = useState(user.image?.url || "");
  const [photoFile, setPhotoFile] = useState(null); // holds the actual File object selected by the user
  const [form, setForm] = useState({
    name:          user.name          || "",
    age:           user.age           || "",
    weight:        user.weight        || "",
    height:        user.height        || "",
    gender:        user.gender        || "Male",
    activityLevel: user.activityLevel || "Sedentary",
  });

  // Goals — map from user.dailyGoals
  const dg = user.dailyGoals || {};
  const [goals, setGoals] = useState({
    calories:      dg.calories      ?? 2000,
    protein:       dg.protein       ?? 50,
    carbohydrates: dg.carbohydrates ?? 250,
    fat:           dg.fat           ?? 60,
    saturatedFat:  dg.saturatedFat  ?? 20,
    fiber:         dg.fiber         ?? 30,
    totalSugar:    dg.totalSugar    ?? 50,
    addedSugar:    dg.addedSugar    ?? 25,
    calcium:       dg.calcium       ?? 1000,
    iron:          dg.iron          ?? 10,
    magnesium:     dg.magnesium     ?? 400,
    potassium:     dg.potassium     ?? 3400,
    sodium:        dg.sodium        ?? 2300,
    zinc:          dg.zinc          ?? 11,
    phosphorus:    dg.phosphorus    ?? 700,
    iodine:        dg.iodine        ?? 150,
    vitaminA:      dg.vitaminA      ?? 900,
    vitaminB1:     dg.vitaminB1     ?? 1.2,
    vitaminB2:     dg.vitaminB2     ?? 1.3,
    vitaminB3:     dg.vitaminB3     ?? 16,
    vitaminB6:     dg.vitaminB6     ?? 1.3,
    vitaminB12:    dg.vitaminB12    ?? 2.4,
    vitaminC:      dg.vitaminC      ?? 90,
    vitaminD:      dg.vitaminD      ?? 600,
    vitaminE:      dg.vitaminE      ?? 15,
    vitaminK:      dg.vitaminK      ?? 120,
    folate:        dg.folate        ?? 400,
    waterContent:  dg.waterContent  ?? 3000,
  });

  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const setG = (k, v) => setGoals(p => ({ ...p, [k]: v }));

  const [generating, setGenerating] = useState(false);
  const [genMsg, setGenMsg] = useState(null); // { type: 'success'|'warn', text }

  const handleGenerate = () => {
    const { age, gender, weight, height, activityLevel } = form;
    if (!age || !weight || !height) {
      setGenMsg({ type: "warn", text: "Please fill in Age, Weight, and Height in the Details tab first." });
      setTimeout(() => setGenMsg(null), 4000);
      return;
    }
    setGenerating(true);
    // Small delay for perceived "thinking" effect
    setTimeout(() => {
      const computed = generateGoals({ age, gender, weight, height, activityLevel });
      if (computed) {
        setGoals(prev => ({ ...prev, ...computed }));
        setGenMsg({ type: "success", text: `Goals generated for ${activityLevel.toLowerCase()} ${gender.toLowerCase()} · ${Math.round(computed.calories)} kcal/day` });
        setTimeout(() => setGenMsg(null), 5000);
      }
      setGenerating(false);
    }, 600);
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhotoFile(file);                         // keep the actual File for upload
    setPhotoPreview(URL.createObjectURL(file)); // local preview only
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError("");
    try {
      // Build payload matching your mongoose schema exactly
      const payload = {
        name:          form.name,
        age:           Number(form.age)    || 0,
        weight:        Number(form.weight) || 0,
        height:        Number(form.height) || 0,
        gender:        form.gender,
        activityLevel: form.activityLevel,
        // dailyGoals is the schema field name
        dailyGoals: Object.fromEntries(
          Object.entries(goals).map(([k, v]) => [k, Number(v) || 0])
        ),
      };
      await updateProfile(payload, photoFile);   // PUT /api/user/profile — photoFile triggers multipart upload when present
      onSaved();
      onClose();
    } catch (err) {
      setSaveError(err.response?.data?.message || "Failed to save. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const initials = form.name.split(" ").map(n => n[0]).join("").toUpperCase() || "U";

  return (
    <div className="pp-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="pp-modal">
        <div className="pp-modal-head">
          <div className="pp-modal-head-row">
            <span className="pp-modal-title">Edit Profile</span>
            <button className="pp-modal-close" onClick={onClose}>
              <svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
          <div className="pp-modal-tabs">
            {[["details","Details"],["goals","Daily Goals"]].map(([id,lbl]) => (
              <button key={id} className={`pp-modal-tab${tab===id?" active":""}`} onClick={()=>setTab(id)}>{lbl}</button>
            ))}
          </div>
        </div>

        <div className="pp-modal-body">
          {saveError && (
            <div style={{ background:"#1a0a0a", border:"1px solid #3a1414", borderRadius:9, padding:"10px 14px", color:"#e05555", fontSize:12, marginBottom:16, display:"flex", alignItems:"center", gap:7 }}>
              <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><circle cx={12} cy={12} r={10}/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              {saveError}
            </div>
          )}

          {tab === "details" && <>
            {/* Photo */}
            <div className="pp-form-section">
              <div className="pp-form-sec-title">Photo <span className="pp-form-sec-line" /></div>
              <div className="pp-form-photo-row">
                <div className="pp-form-photo-prev">
                  {photoPreview ? <img src={photoPreview} alt="preview" /> : initials}
                </div>
                <div>
                  <label className="pp-form-upload-btn">
                    <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                    Upload Photo
                    <input type="file" accept="image/*" style={{ display:"none" }} onChange={handlePhoto} />
                  </label>
                  <div className="pp-form-upload-hint">JPG or PNG, max 5 MB</div>
                </div>
              </div>
            </div>

            {/* Personal details */}
            <div className="pp-form-section">
              <div style={{ background:"#111", border:"1px solid #1e1e1e", borderRadius:14, overflow:"hidden" }}>
                <div style={{ padding:"12px 16px", borderBottom:"1px solid #1a1a1a" }}>
                  <p style={{ fontFamily:"'DM Mono',monospace", fontSize:10, fontWeight:700, letterSpacing:"0.12em", textTransform:"uppercase", color:"#555", margin:0 }}>Personal Details</p>
                </div>
                <div style={{ padding:16 }}>
                  <div className="pp-form-field" style={{ marginBottom:14 }}>
                    <label className="pp-form-label">Full Name</label>
                    <input className="pp-form-input" type="text" value={form.name} onChange={e=>setF("name",e.target.value)} placeholder="Your name" />
                  </div>
                  <div className="pp-form-grid">
                    <div className="pp-form-field">
                      <label className="pp-form-label">Age</label>
                      <input className="pp-form-input" type="number" min="1" max="120" value={form.age} onChange={e=>setF("age",e.target.value)} />
                    </div>
                    <div className="pp-form-field">
                      <label className="pp-form-label">Gender</label>
                      <select className="pp-form-select" value={form.gender} onChange={e=>setF("gender",e.target.value)}>
                        {GENDER_OPTIONS.map(g=><option key={g}>{g}</option>)}
                      </select>
                    </div>
                    <div className="pp-form-field">
                      <label className="pp-form-label">Weight <span style={{color:"#444"}}>kg</span></label>
                      <input className="pp-form-input" type="number" min="1" step="0.1" value={form.weight} onChange={e=>setF("weight",e.target.value)} />
                    </div>
                    <div className="pp-form-field">
                      <label className="pp-form-label">Height <span style={{color:"#444"}}>cm</span></label>
                      <input className="pp-form-input" type="number" min="1" step="0.1" value={form.height} onChange={e=>setF("height",e.target.value)} />
                    </div>
                  </div>
                  <div className="pp-form-field" style={{ marginTop:10 }}>
                    <label className="pp-form-label">Activity Level</label>
                    <select className="pp-form-select" value={form.activityLevel} onChange={e=>setF("activityLevel",e.target.value)}>
                      {ACTIVITY_OPTIONS.map(a=><option key={a}>{a}</option>)}
                    </select>
                    <span style={{ fontSize:10, color:"#444", fontFamily:"'DM Mono',monospace", marginTop:3 }}>Used to calculate your daily calorie goal</span>
                  </div>
                </div>
              </div>
            </div>
          </>}

          {tab === "goals" && <>
            {/* Auto-Generate Banner */}
            <div className="pp-gen-banner">
              <div className="pp-gen-banner-text">
                <div className="pp-gen-banner-title">✦ Auto-Generate Goals</div>
                <div className="pp-gen-banner-sub">Mifflin-St Jeor formula · standard macro splits<br/>Set activity level in Details tab first</div>
              </div>
              <button className="pp-gen-btn" onClick={handleGenerate} disabled={generating}>
                {generating
                  ? <><span className="pp-spinner" style={{ borderTopColor:"#fff", width:11, height:11 }} /> Generating…</>
                  : <>Generate →</>}
              </button>
            </div>

            {/* Generation feedback */}
            {genMsg && (
              <div className={genMsg.type === "success" ? "pp-gen-success" : "pp-gen-warn"}>
                {genMsg.type === "success"
                  ? <svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                  : <svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><circle cx={12} cy={12} r={10}/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>}
                {genMsg.text}
              </div>
            )}

            {/* Water */}
            <div className="pp-form-section">
              <div className="pp-form-sec-title">Water <span className="pp-form-sec-line" /></div>
              <div className="pp-form-field">
                <label className="pp-form-label">Daily Goal (ml)</label>
                <input className="pp-form-input" type="number" min="0" step="250" value={goals.waterContent} onChange={e=>setG("waterContent",e.target.value)} />
              </div>
            </div>

            {/* Nutrient groups */}
            {GOAL_GROUPS.map(group => (
              <div key={group.title} className="pp-form-section">
                <div className="pp-form-sec-title" style={{ color:group.color }}>
                  {group.title} <span className="pp-form-sec-line" style={{ background:group.color+"33" }} />
                </div>
                <div className="pp-goals-grid">
                  {group.items.map(({ key, label, unit }) => (
                    <div key={key} className="pp-form-field">
                      <label className="pp-form-label">{label} <span style={{color:"#444"}}>({unit})</span></label>
                      <input
                        className="pp-form-input"
                        type="number" min="0" step="0.1"
                        value={goals[key] ?? ""}
                        onChange={e=>setG(key,e.target.value)}
                        style={goals[key] ? { borderColor: group.color+"55" } : {}}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </>}
        </div>

        <div className="pp-modal-foot">
          <button className="pp-modal-cancel" onClick={onClose} disabled={saving}>Cancel</button>
          <button className="pp-modal-save" onClick={handleSave} disabled={saving}>
            {saving ? <><span className="pp-spinner" /> Saving…</> : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Main Page ── */
export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, fetchProfile, logout } = useAuth();
  const [editOpen, setEditOpen] = useState(false);
  const [toast, setToast]       = useState(false);

  const showToast = () => {
    setToast(true);
    setTimeout(() => setToast(false), 2500);
  };

  const handleSaved = async () => {
    await fetchProfile(); // re-fetch user from backend so UI reflects saved data
    showToast();
  };

  if (!user) return (
    <div style={{ minHeight:"100vh", background:"#0a0a0a", display:"flex", alignItems:"center", justifyContent:"center" }}>
      <div className="pp-skeleton" style={{ width:200, height:20 }} />
    </div>
  );

  const { name, age, weight, height, gender, dailyGoals: dg = {}, image } = user;
  const bmi      = weight && height ? (weight / ((height / 100) ** 2)).toFixed(1) : "—";
  const bmiNum   = parseFloat(bmi);
  const bmiRange = isNaN(bmiNum) ? BMI_RANGES[1] : bmiNum < 18.5 ? BMI_RANGES[0] : bmiNum < 25 ? BMI_RANGES[1] : bmiNum < 30 ? BMI_RANGES[2] : BMI_RANGES[3];
  const bmiPct   = isNaN(bmiNum) ? 40 : Math.min(Math.max(((bmiNum - 10) / 30) * 100, 2), 97);
  const initials = name?.split(" ").map(n => n[0]).join("").toUpperCase() || "U";
  const waterGoalL = ((dg.waterContent ?? 3000) / 1000).toFixed(1);

  const STATS = [
    { label: "Age",    value: age    || "—", unit: age    ? "yrs" : "", color: "#27ff60" },
    { label: "Weight", value: weight || "—", unit: weight ? "kg"  : "", color: "#4a8fff" },
    { label: "Height", value: height || "—", unit: height ? "cm"  : "", color: "#fffd30" },
    { label: "Gender", value: gender || "—", unit: "",                   color: "#ff5a3a" },
  ];

  return (
    <>
      <style>{styles}</style>

      <nav className="pp-navbar">
        <div className="pp-brand">Balance<span className="pp-brand-accent">-It</span></div>
        <button className="avatar-btn" onClick={() => navigate("/profile")}>
          <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
            <circle cx={12} cy={7} r={4}/>
          </svg>
        </button>
      </nav>

      <div className="pp-page">
        <div className="pp-layout">

          <div className="pp-hero">
            <div>
              <div className="pp-eyebrow">◆ My Profile</div>
              <div className="pp-name">{name}</div>
            </div>
            <div className="pp-photo-wrap">
              <div className="pp-photo">
                {image?.url ? <img src={image.url} alt={name} /> : initials}
              </div>
              <div className="pp-photo-edit-btn" onClick={() => setEditOpen(true)}>
                <svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
                  <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                  <path d="M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
              </div>
            </div>
          </div>

          <button className="pp-edit-cta" onClick={() => setEditOpen(true)}>
            <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
              <path d="M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
            Edit Profile &amp; Goals
          </button>

          <div className="pp-cols">
            <div className="pp-left-col">
              {/* Stats */}
              <div className="pp-card">
                <div className="pp-card-lbl">Body Stats</div>
                <div className="pp-stats-grid">
                  {STATS.map(s => (
                    <div key={s.label} className="pp-stat">
                      <div className="pp-stat-lbl">{s.label}</div>
                      <div className="pp-stat-val" style={{ color: s.color }}>{s.value}<span className="pp-stat-unit">{s.unit}</span></div>
                    </div>
                  ))}
                </div>
              </div>

              {/* BMI */}
              <div className="pp-card">
                <div className="pp-card-lbl">Body Mass Index</div>
                <div className="pp-bmi-top">
                  <div>
                    <div className="pp-bmi-num" style={{ color: bmiRange.color }}>{bmi}</div>
                    <div className="pp-bmi-status" style={{ color: bmiRange.color }}>{bmiRange.label}</div>
                  </div>
                  <div className="pp-bmi-legend">
                    {BMI_RANGES.map(r => (
                      <div key={r.label} className="pp-bmi-legend-row">
                        <span className="pp-bmi-dot" style={{ background: r.color }} />
                        {r.label} — {r.range}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="pp-bmi-bar">
                  {BMI_RANGES.map(r => <div key={r.label} className="pp-bmi-seg" style={{ width:`${r.w}%`, background:r.color }} />)}
                </div>
                <div className="pp-bmi-ptr-wrap">
                  <div className="pp-bmi-ptr" style={{ left:`${bmiPct}%`, background:bmiRange.color }} />
                </div>
              </div>

              {/* Water */}
              <div className="pp-card">
                <div className="pp-card-lbl">Daily Water Goal</div>
                <div className="pp-water-row">
                  <div>
                    <span className="pp-water-num">{waterGoalL}</span>
                    <span className="pp-water-unit">L / day</span>
                    <div className="pp-water-sub">{dg.waterContent ?? 3000} ml · {Math.round((dg.waterContent ?? 3000) / 250)} glasses</div>
                  </div>
                  <svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke="#4a8fff" strokeWidth={1.5} strokeLinecap="round">
                    <path d="M12 2C6 10 4 14.5 4 16a8 8 0 0016 0c0-1.5-2-6-8-14z"/>
                  </svg>
                </div>
                <div className="pp-water-bar-bg">
                  <div className="pp-water-bar" style={{ width:"100%" }} />
                </div>
              </div>

              {/* Logout */}
              <button
                onClick={() => { logout(); navigate("/login"); }}
                style={{ width:"100%", padding:"11px", background:"#111", border:"1px solid #1e1e1e", borderRadius:10, color:"#666", fontFamily:"'Familjen Grotesk',sans-serif", fontSize:13, fontWeight:700, cursor:"pointer", transition:"all 0.15s" }}
                onMouseOver={e=>{ e.target.style.borderColor="#3a1414"; e.target.style.color="#c04040"; }}
                onMouseOut={e=>{ e.target.style.borderColor="#1e1e1e"; e.target.style.color="#666"; }}
              >
                Sign Out
              </button>
            </div>

            <div className="pp-right-col">
              <div className="pp-sec-head">
                <span className="pp-sec-title">Daily Goals</span>
              </div>
              {GOAL_GROUPS.map(group => (
                <GoalGroup key={group.title} group={group} goals={dg} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {editOpen && (
        <EditModal user={user} onClose={() => setEditOpen(false)} onSaved={handleSaved} />
      )}

      {toast && (
        <div className="pp-toast">
          <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
          Profile saved successfully
        </div>
      )}
    </>
  );
}