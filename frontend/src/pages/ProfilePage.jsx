import { useState } from "react";
import { useNavigate } from "react-router";

const INITIAL_USER = {
  name: "Tejas Karthik",
  age: 24, weight: 72, height: 178,
  gender: "Male", activityLevel: "Moderately Active",
  photo: "",
  goals: {
    calories: 2200, protein: 150, carbohydrates: 250, fat: 65,
    saturatedFat: 20, fiber: 30, totalSugar: 50, addedSugar: 25, water: 3.0,
    calcium: 1000, iron: 18, magnesium: 400, potassium: 3500,
    sodium: 2300, zinc: 11, phosphorus: 700, iodine: 150,
    vitaminA: 900, vitaminB1: 1.2, vitaminB2: 1.3, vitaminB3: 16,
    vitaminB6: 1.7, vitaminB12: 2.4, vitaminC: 90, vitaminD: 600,
    vitaminE: 15, vitaminK: 120, folate: 400,
  },
};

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

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=Familjen+Grotesk:wght@400;500;600;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }

  .pp-page {
    min-height: 100vh;
    background: #0a0a0a;
    color: #e0e0e0;
    font-family: 'DM Sans', sans-serif;
    padding-top: 64px;
    padding-bottom: 80px;
    /* NO overflow:hidden here — let native scroll work */
  }

  /* Navbar */
  .pp-navbar {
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
  @media (min-width: 768px)  { .pp-navbar { padding: 0 40px; } }
  @media (min-width: 1024px) { .pp-navbar { padding: 0 56px; } }

  .pp-brand { font-size: 34px;
    font-weight: 800;
    letter-spacing: -0.01em;
    color: #f0f0f0;
    font-family: 'Familjen Grotesk', sans-serif;
    display: flex;
    align-items: center;
    line-height: 1; }
  .pp-brand-dot { width: 7px; height: 7px; border-radius: 50%; background: #27ae60; display: inline-block; margin-right: 8px; }
  .pp-brand-accent { color: #27ae60; }
  .pp-nav-avatar {width: 50px; height: 50px;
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
    transition: background 0.15s, border-color 0.15s; }

  /* Layout */
  .pp-layout { max-width: 1400px; margin: 0 auto; padding: 0 16px; }
  @media (min-width: 768px)  { .pp-layout { padding: 0 40px; } }
  @media (min-width: 1024px) { .pp-layout { padding: 0 56px; } }

  /* Hero */
  .pp-hero { padding: 28px 0 20px; display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; }
  .pp-eyebrow { font-size: 11px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #27ae60; font-family: 'DM Mono', monospace; margin-bottom: 6px; }
  .pp-name { font-family: 'Familjen Grotesk', sans-serif; font-size: clamp(24px, 5vw, 40px); font-weight: 800; color: #f5f5f5; letter-spacing: -0.02em; line-height: 1.05; }
  .pp-activity-lbl { font-size: 13px; color: #555; margin-top: 4px; }

  .pp-photo-wrap { position: relative; flex-shrink: 0; }
  .pp-photo { width: 72px; height: 72px; border-radius: 16px; background: #111; border: 1px solid #1e1e1e; display: flex; align-items: center; justify-content: center; font-family: 'Familjen Grotesk', sans-serif; font-size: 22px; font-weight: 800; color: #27ae60; overflow: hidden; }
  .pp-photo img { width: 100%; height: 100%; object-fit: cover; }
  .pp-photo-edit-btn { position: absolute; bottom: -4px; right: -4px; width: 24px; height: 24px; border-radius: 7px; background: #27ae60; border: 2px solid #0a0a0a; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #fff; }

  /* Edit button */
  .pp-edit-cta { display: inline-flex; align-items: center; gap: 7px; padding: 9px 18px; background: #111; border: 1px solid #1e1e1e; border-radius: 10px; color: #aaa; font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif; margin-bottom: 24px; }
  .pp-edit-cta:hover { border-color: #27ae60; color: #27ae60; background: #0d1f14; }

  /* ── Page layout: single col on mobile, two-col on desktop ── */
  .pp-cols {
    display: flex;
    flex-direction: column;   /* MOBILE: stacked, no sticky, natural scroll */
    gap: 12px;
  }
  .pp-left-col  { display: flex; flex-direction: column; gap: 12px; }
  .pp-right-col { display: flex; flex-direction: column; }

  /* Desktop: side by side, LEFT col becomes sticky */
  @media (min-width: 900px) {
    .pp-cols { flex-direction: row; align-items: flex-start; gap: 24px; }
    .pp-left-col { width: 340px; flex-shrink: 0; position: sticky; top: 80px; }
    .pp-right-col { flex: 1; min-width: 0; }
  }
  @media (min-width: 1200px) { .pp-left-col { width: 380px; } }

  /* Card */
  .pp-card { background: #0f0f0f; border: 1px solid #1e1e1e; border-radius: 16px; padding: 18px 20px; }
  .pp-card-lbl { font-size: 9px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: #444; margin-bottom: 14px; font-family: 'DM Mono', monospace; }

  /* Stats */
  .pp-stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .pp-stat { background: #111; border: 1px solid #1c1c1c; border-radius: 12px; padding: 14px 12px; }
  .pp-stat-icon { width: 30px; height: 30px; border-radius: 8px; display: flex; align-items: center; justify-content: center; margin-bottom: 8px; }
  .pp-stat-lbl { font-size: 10px; color: #555; font-family: 'DM Mono', monospace; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 2px; }
  .pp-stat-val { font-family: 'Familjen Grotesk', sans-serif; font-size: 20px; font-weight: 800; color: #f0f0f0; line-height: 1; }
  .pp-stat-unit { font-size: 10px; color: #555; margin-left: 3px; }

  /* BMI */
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

  /* Water */
  .pp-water-row { display: flex; align-items: center; justify-content: space-between; }
  .pp-water-num { font-family: 'Familjen Grotesk', sans-serif; font-size: 30px; font-weight: 800; color: #4a8fff; line-height: 1; }
  .pp-water-unit { font-size: 12px; color: #555; margin-left: 3px; }
  .pp-water-sub { font-size: 11px; color: #555; margin-top: 3px; }
  .pp-water-bar-bg { height: 3px; background: #1a1a1a; border-radius: 4px; overflow: hidden; margin-top: 12px; }
  .pp-water-bar { height: 100%; background: #4a8fff; border-radius: 4px; }

  /* Goal groups */
  .pp-sec-head { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
  .pp-sec-dot { width: 6px; height: 6px; border-radius: 50%; background: #27ae60; flex-shrink: 0; }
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

  /* ════════════════════════════════
     EDIT MODAL
  ════════════════════════════════ */
  .pp-overlay {
    position: fixed; inset: 0; z-index: 500;
    background: rgba(0,0,0,0.78);
    backdrop-filter: blur(8px);
    display: flex; align-items: flex-end; justify-content: center;
  }
  @media (min-width: 640px) { .pp-overlay { align-items: center; padding: 20px; } }

  .pp-modal {
    background: #0f0f0f;
    border: 1px solid #222;
    border-radius: 22px 22px 0 0;
    width: 100%;
    max-width: 580px;
    max-height: 92vh;
    display: flex;
    flex-direction: column;
    animation: ppUp 0.22s ease;
  }
  @media (min-width: 640px) { .pp-modal { border-radius: 20px; max-height: 86vh; } }

  @keyframes ppUp {
    from { transform: translateY(30px); opacity: 0; }
    to   { transform: translateY(0);    opacity: 1; }
  }

  /* Sticky header */
  .pp-modal-head {
    flex-shrink: 0;
    padding: 18px 20px 14px;
    background: #0f0f0f;
    border-bottom: 1px solid #1a1a1a;
    border-radius: 22px 22px 0 0;
  }
  @media (min-width: 640px) { .pp-modal-head { border-radius: 20px 20px 0 0; } }

  .pp-modal-head-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
  .pp-modal-title { font-family: 'Familjen Grotesk', sans-serif; font-size: 17px; font-weight: 800; color: #f0f0f0; }
  .pp-modal-close { width: 30px; height: 30px; border-radius: 8px; background: #1a1a1a; border: 1px solid #2a2a2a; color: #888; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: color 0.15s; }
  .pp-modal-close:hover { color: #e0e0e0; }

  /* Tab strip inside modal header */
  .pp-modal-tabs { display: flex; gap: 4px; background: #141414; border-radius: 9px; padding: 3px; }
  .pp-modal-tab { flex: 1; padding: 8px; border-radius: 7px; border: none; cursor: pointer; font-family: 'DM Sans', sans-serif; font-size: 12px; font-weight: 700; transition: all 0.15s; background: transparent; color: #555; }
  .pp-modal-tab.active { background: #27ae60; color: #fff; }
  .pp-modal-tab:not(.active):hover { color: #aaa; }

  /* Scrollable body */
  .pp-modal-body {
    flex: 1;
    overflow-y: auto;
    padding: 20px;
    scrollbar-width: thin;
    scrollbar-color: #2a2a2a transparent;
    -webkit-overflow-scrolling: touch;
  }
  .pp-modal-body::-webkit-scrollbar { width: 4px; }
  .pp-modal-body::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 4px; }

  /* Sticky footer */
  .pp-modal-foot { flex-shrink: 0; display: flex; gap: 10px; padding: 14px 20px; background: #0f0f0f; border-top: 1px solid #1a1a1a; }
  .pp-modal-cancel { flex: 1; padding: 12px; background: #141414; border: 1px solid #1e1e1e; border-radius: 10px; color: #888; font-family: 'Familjen Grotesk', sans-serif; font-size: 13px; font-weight: 700; cursor: pointer; transition: all 0.15s; }
  .pp-modal-cancel:hover { color: #e0e0e0; border-color: #333; }
  .pp-modal-save { flex: 2; padding: 12px; background: #27ae60; border: none; border-radius: 10px; color: #fff; font-family: 'Familjen Grotesk', sans-serif; font-size: 13px; font-weight: 800; cursor: pointer; transition: background 0.15s; }
  .pp-modal-save:hover { background: #1e9652; }

  /* Form elements */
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

  /* Photo row in modal */
  .pp-form-photo-row { display: flex; align-items: center; gap: 14px; margin-bottom: 4px; }
  .pp-form-photo-prev { width: 60px; height: 60px; border-radius: 14px; background: #111; border: 1px solid #1e1e1e; display: flex; align-items: center; justify-content: center; font-family: 'Familjen Grotesk', sans-serif; font-size: 16px; font-weight: 800; color: #27ae60; overflow: hidden; flex-shrink: 0; }
  .pp-form-photo-prev img { width: 100%; height: 100%; object-fit: cover; }
  .pp-form-upload-btn { display: inline-flex; align-items: center; gap: 6px; background: #111; border: 1px solid #1e1e1e; border-radius: 8px; padding: 8px 14px; color: #aaa; font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif; }
  .pp-form-upload-btn:hover { border-color: #27ae60; color: #27ae60; }
  .pp-form-upload-hint { font-size: 10px; color: #444; margin-top: 4px; font-family: 'DM Mono', monospace; }

  /* Activity option buttons */
  .pp-activity-opts { display: flex; flex-direction: column; gap: 6px; }
  .pp-activity-opt { padding: 10px 14px; border-radius: 9px; cursor: pointer; text-align: left; font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; transition: all 0.15s; border: 1px solid #1e1e1e; background: #111; color: #888; }
  .pp-activity-opt.selected { background: #0d2b1a; border-color: #27ae60; color: #27ae60; }
  .pp-activity-opt:hover:not(.selected) { border-color: #2a2a2a; color: #ccc; }

  /* Goals grid in modal */
  .pp-goals-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  @media (min-width: 400px) { .pp-goals-grid { grid-template-columns: 1fr 1fr 1fr; } }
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
                <span className="pp-goal-val">{goals[key]}<span className="pp-goal-unit">{unit}</span></span>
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

/* ══════════════════════════════════════
   EDIT MODAL
══════════════════════════════════════ */
function EditModal({ userData, onSave, onClose }) {
  const [tab, setTab]           = useState("details");
  const [photoPreview, setPhotoPreview] = useState(userData.photo);
  const [form, setForm]         = useState({
    name: userData.name, age: userData.age, weight: userData.weight,
    height: userData.height, gender: userData.gender,
    activityLevel: userData.activityLevel, photo: userData.photo,
  });
  const [goals, setGoals]       = useState({ ...userData.goals });

  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const setG = (k, v) => setGoals(p => ({ ...p, [k]: v }));

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPhotoPreview(url);
    setF("photo", url);
  };

  const handleSave = () => {
    onSave({
      ...form,
      age: Number(form.age), weight: Number(form.weight), height: Number(form.height),
      goals: Object.fromEntries(Object.entries(goals).map(([k, v]) => [k, Number(v)])),
    });
    onClose();
  };

  const initials = form.name.split(" ").map(n => n[0]).join("").toUpperCase();

  return (
    <div className="pp-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="pp-modal">

        {/* Sticky header */}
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
              <button key={id} className={`pp-modal-tab${tab === id ? " active" : ""}`} onClick={() => setTab(id)}>{lbl}</button>
            ))}
          </div>
        </div>

        {/* Scrollable body */}
        <div className="pp-modal-body">

          {/* ── DETAILS TAB ── */}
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
                    <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                      <rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
                    </svg>
                    Upload Photo
                    <input type="file" accept="image/*" style={{ display:"none" }} onChange={handlePhoto} />
                  </label>
                  <div className="pp-form-upload-hint">JPG or PNG, max 5 MB</div>
                </div>
              </div>
            </div>

            {/* Personal info */}
            <div className="pp-form-section">
              <div style={{
                background: "#111",
                border: "1px solid #1e1e1e",
                borderRadius: 14,
                overflow: "hidden",
              }}>
                {/* Section header row */}
                <div style={{
                  padding: "12px 16px",
                  borderBottom: "1px solid #1a1a1a",
                }}>
                  <p style={{
                    fontFamily: "'DM Mono', monospace",
                    fontSize: 10, fontWeight: 700,
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    color: "#555", margin: 0,
                  }}>Personal Details</p>
                </div>
                
                {/* Fields */}
                <div style={{ padding: 16 }}>
                  <div className="pp-form-field" style={{ marginBottom: 14 }}>
                    <label className="pp-form-label">Full Name</label>
                    <input
                      className="pp-form-input"
                      type="text"
                      value={form.name}
                      onChange={e => setF("name", e.target.value)}
                      placeholder="Your name"
                    />
                  </div>
                
                  <div className="pp-form-grid">
                    <div className="pp-form-field">
                      <label className="pp-form-label">Age</label>
                      <input className="pp-form-input" type="number" min="1" max="120"
                        value={form.age} onChange={e => setF("age", e.target.value)} />
                    </div>
                    <div className="pp-form-field">
                      <label className="pp-form-label">Gender</label>
                      <select className="pp-form-select" value={form.gender}
                        onChange={e => setF("gender", e.target.value)}>
                        {GENDER_OPTIONS.map(g => <option key={g}>{g}</option>)}
                      </select>
                    </div>
                    <div className="pp-form-field">
                      <label className="pp-form-label">Weight <span style={{ color: "#444" }}>kg</span></label>
                      <input className="pp-form-input" type="number" min="1" step="0.1"
                        value={form.weight} onChange={e => setF("weight", e.target.value)} />
                    </div>
                    <div className="pp-form-field">
                      <label className="pp-form-label">Height <span style={{ color: "#444" }}>cm</span></label>
                      <input className="pp-form-input" type="number" min="1" step="0.1"
                        value={form.height} onChange={e => setF("height", e.target.value)} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Activity level */}
            <div className="pp-form-section" style={{ marginBottom: 0 }}>
              <div className="pp-form-sec-title">Activity Level <span className="pp-form-sec-line" /></div>
              <div className="pp-activity-opts">
                {ACTIVITY_OPTIONS.map(opt => (
                  <button key={opt} className={`pp-activity-opt${form.activityLevel === opt ? " selected" : ""}`} onClick={() => setF("activityLevel", opt)}>
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </>}

          {/* ── GOALS TAB ── */}
          {tab === "goals" && <>
            {/* Water */}
            <div className="pp-form-section">
              <div className="pp-form-sec-title">Water <span className="pp-form-sec-line" /></div>
              <div className="pp-form-field">
                <label className="pp-form-label">Daily Goal (litres)</label>
                <input className="pp-form-input" type="number" min="0" step="0.25" value={goals.water} onChange={e => setG("water", e.target.value)} />
              </div>
            </div>

            {/* Nutrient groups */}
            {GOAL_GROUPS.map(group => (
              <div key={group.title} className="pp-form-section">
                <div className="pp-form-sec-title" style={{ color: group.color }}>
                  {group.title}
                  <span className="pp-form-sec-line" style={{ background: group.color + "33" }} />
                </div>
                <div className="pp-goals-grid">
                  {group.items.map(({ key, label, unit }) => (
                    <div key={key} className="pp-form-field">
                      <label className="pp-form-label">
                        {label} <span style={{ color: "#444" }}>({unit})</span>
                      </label>
                      <input
                        className="pp-form-input"
                        type="number" min="0" step="0.1"
                        value={goals[key] ?? ""}
                        onChange={e => setG(key, e.target.value)}
                        style={goals[key] ? { borderColor: group.color + "55" } : {}}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </>}

        </div>

        {/* Sticky footer */}
        <div className="pp-modal-foot">
          <button className="pp-modal-cancel" onClick={onClose}>Cancel</button>
          <button className="pp-modal-save" onClick={handleSave}>Save Changes</button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════ */
export default function ProfilePage() {
  const navigate = useNavigate();
  const [userData, setUserData] = useState(INITIAL_USER);
  const [editOpen, setEditOpen] = useState(false);

  const { name, age, weight, height, gender, activityLevel, photo, goals } = userData;
  const bmi      = (weight / ((height / 100) ** 2)).toFixed(1);
  const bmiRange = bmi < 18.5 ? BMI_RANGES[0] : bmi < 25 ? BMI_RANGES[1] : bmi < 30 ? BMI_RANGES[2] : BMI_RANGES[3];
  const bmiPct   = Math.min(Math.max(((bmi - 10) / 30) * 100, 2), 97);
  const initials = name.split(" ").map(n => n[0]).join("").toUpperCase();

  const STATS = [
    { label: "Age",    value: age,    unit: "yrs", color: "#27ff60" },
    { label: "Weight", value: weight, unit: "kg",  color: "#4a8fff" },
    { label: "Height", value: height, unit: "cm",  color: "#fffd30" },
    { label: "Gender", value: gender, unit: "",    color: "#ff5a3a" },
  ];

  return (
    <>
      <style>{styles}</style>

      {/* Navbar */}
      <nav className="pp-navbar">
        <div className="pp-brand">
          Balance<span className="pp-brand-accent">-It</span>
        </div>
        <div className="pp-nav-avatar">{initials}</div>
      </nav>

      <div className="pp-page">
        <div className="pp-layout">

          {/* Hero */}
          <div className="pp-hero">
            <div>
              <div className="pp-eyebrow">◆ My Profile</div>
              <div className="pp-name">{name}</div>
              <div className="pp-activity-lbl">{activityLevel}</div>
            </div>
            <div className="pp-photo-wrap">
              <div className="pp-photo">
                {photo ? <img src={photo} alt={name} /> : initials}
              </div>
              <div className="pp-photo-edit-btn" onClick={() => setEditOpen(true)}>
                <svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
                  <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                  <path d="M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
              </div>
            </div>
          </div>

          {/* Edit CTA button */}
          <button className="pp-edit-cta" onClick={() => setEditOpen(true)}>
            <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
              <path d="M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
            Edit Profile &amp; Goals
          </button>

          {/* Two cols — stacked on mobile, side-by-side on ≥900px */}
          <div className="pp-cols">

            {/* Left */}
            <div className="pp-left-col">
              {/* Stats */}
              <div className="pp-card">
                <div className="pp-card-lbl">Body Stats</div>
                <div className="pp-stats-grid">
                  {STATS.map(s => (
                    <div key={s.label} className="pp-stat">
                      <div className="pp-stat-lbl">{s.label}</div>
                      <div className="pp-stat-val">{s.value}<span className="pp-stat-unit">{s.unit}</span></div>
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
                  {BMI_RANGES.map(r => <div key={r.label} className="pp-bmi-seg" style={{ width: `${r.w}%`, background: r.color }} />)}
                </div>
                <div className="pp-bmi-ptr-wrap">
                  <div className="pp-bmi-ptr" style={{ left: `${bmiPct}%`, background: bmiRange.color }} />
                </div>
              </div>

              {/* Water */}
              <div className="pp-card">
                <div className="pp-card-lbl">Daily Water Goal</div>
                <div className="pp-water-row">
                  <div>
                    <span className="pp-water-num">{goals.water}</span>
                    <span className="pp-water-unit">L / day</span>
                    <div className="pp-water-sub">{goals.water * 1000} ml · {Math.round(goals.water / 0.25)} glasses</div>
                  </div>
                  <svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke="#4a8fff" strokeWidth={1.5} strokeLinecap="round">
                    <path d="M12 2C6 10 4 14.5 4 16a8 8 0 0016 0c0-1.5-2-6-8-14z"/>
                  </svg>
                </div>
                <div className="pp-water-bar-bg">
                  <div className="pp-water-bar" style={{ width: "100%" }} />
                </div>
              </div>
            </div>

            {/* Right */}
            <div className="pp-right-col">
              <div className="pp-sec-head">
                <span className="pp-sec-title">Daily Goals</span>
              </div>
              {GOAL_GROUPS.map(group => (
                <GoalGroup key={group.title} group={group} goals={goals} />
              ))}
            </div>

          </div>
        </div>
      </div>

      {editOpen && (
        <EditModal
          userData={userData}
          onSave={updated => setUserData(updated)}
          onClose={() => setEditOpen(false)}
        />
      )}
    </>
  );
}