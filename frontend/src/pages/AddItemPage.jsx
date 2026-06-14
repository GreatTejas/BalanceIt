import { useState } from "react";
import { useNavigate } from "react-router";
import { useApp } from "../context/AppContext";

const FIELD_GROUPS = [
  {
    title: "Macronutrients",
    color: "#27ae60",
    fields: [
      { key: "calories",      label: "Calories",       unit: "kcal", required: true },
      { key: "protein",       label: "Protein",         unit: "g" },
      { key: "carbohydrates", label: "Carbohydrates",   unit: "g" },
      { key: "fat",           label: "Total Fat",        unit: "g" },
      { key: "saturatedFat",  label: "Saturated Fat",   unit: "g" },
      { key: "fiber",         label: "Dietary Fiber",   unit: "g" },
      { key: "totalSugar",    label: "Total Sugar",     unit: "g" },
      { key: "addedSugar",    label: "Added Sugar",     unit: "g" },
      { key: "waterContent",  label: "Water Content",   unit: "g" },
    ],
  },
  {
    title: "Minerals",
    color: "#4a8fd4",
    fields: [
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
    title: "Vitamins",
    color: "#c8972a",
    fields: [
      { key: "vitaminA",   label: "Vitamin A",              unit: "µg" },
      { key: "vitaminB1",  label: "Vitamin B1 (Thiamine)",  unit: "mg" },
      { key: "vitaminB2",  label: "Vitamin B2 (Riboflavin)",unit: "mg" },
      { key: "vitaminB3",  label: "Vitamin B3 (Niacin)",    unit: "mg" },
      { key: "vitaminB6",  label: "Vitamin B6",             unit: "mg" },
      { key: "vitaminB12", label: "Vitamin B12",            unit: "µg" },
      { key: "vitaminC",   label: "Vitamin C",              unit: "mg" },
      { key: "vitaminD",   label: "Vitamin D",              unit: "IU" },
      { key: "vitaminE",   label: "Vitamin E",              unit: "mg" },
      { key: "vitaminK",   label: "Vitamin K",              unit: "µg" },
      { key: "folate",     label: "Folate",                 unit: "µg" },
    ],
  },
];

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=Familjen+Grotesk:wght@400;500;600;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }

  .aip-page {
    min-height: 100vh;
    background: #0a0a0a;
    color: #e0e0e0;
    font-family: 'DM Sans', sans-serif;
    padding-top: 64px;
    padding-bottom: 64px;
  }

  /* ── Navbar ── */
  .aip-navbar {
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
  @media (min-width: 768px)  { .aip-navbar { padding: 0 40px; } }
  @media (min-width: 1024px) { .aip-navbar { padding: 0 56px; } }

  .aip-brand { font-size: 34px;
    font-weight: 800;
    letter-spacing: -0.01em;
    color: #f0f0f0;
    font-family: 'Familjen Grotesk', sans-serif;
    display: flex;
    align-items: center;
    line-height: 1; }
  .aip-brand-dot { width: 7px; height: 7px; border-radius: 50%; background: #27ae60; display: inline-block; margin-right: 8px; }
  .aip-brand-accent { color: #27ae60; }

  .aip-back-btn {
    display: flex; align-items: center; gap: 4px;
    background: #111; border: 1px solid #1e1e1e;
    border-radius: 8px; padding: 4px 12px;
    color: #888; font-size: 14px; font-weight: 600;
    cursor: pointer; font-family: 'DM Sans', sans-serif;
    transition: color 0.15s, border-color 0.15s;
  }
  .aip-back-btn:hover { color: #e0e0e0; border-color: #333; }

  /* ── Layout ── */
  .aip-layout { max-width: 1400px; margin: 0 auto; padding: 0 16px; }
  @media (min-width: 768px)  { .aip-layout { padding: 0 40px; } }
  @media (min-width: 1024px) { .aip-layout { padding: 0 56px; } }

  /* ── Hero ── */
  .aip-hero { padding: 32px 0 28px; }
  .aip-eyebrow { font-size: 11px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #27ae60; font-family: 'DM Mono', monospace; margin-bottom: 6px; display: flex; align-items: center; gap: 6px; }
  .aip-title { font-family: 'Familjen Grotesk', sans-serif; font-size: clamp(26px, 4vw, 38px); font-weight: 800; color: #f5f5f5; letter-spacing: -0.02em; line-height: 1.05; margin-bottom: 4px; }
  .aip-subtitle { font-size: 13px; color: #555; }

  /* ── Two-col page grid ── */
  .aip-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 16px;
  }
  @media (min-width: 900px) {
    .aip-grid { grid-template-columns: 360px 1fr; gap: 24px; align-items: start; }
  }
  @media (min-width: 1200px) {
    .aip-grid { grid-template-columns: 400px 1fr; }
  }

  /* ── Card ── */
  .aip-card {
    background: #0f0f0f;
    border: 1px solid #1e1e1e;
    border-radius: 16px;
    overflow: hidden;
    margin-bottom: 0;
  }

  /* ── Photo + Name card ── */
  .aip-identity { padding: 20px; display: flex; flex-direction: column; gap: 16px; }

  .aip-photo-label { cursor: pointer; display: block; }
  .aip-photo-box {
    width: 100%; aspect-ratio: 16/9;
    border-radius: 12px; overflow: hidden;
    background: #141414; border: 1px dashed #2a2a2a;
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    gap: 8px; transition: border-color 0.15s;
  }
  .aip-photo-box:hover { border-color: #27ae60; }
  .aip-photo-box.has-photo { border-style: solid; border-color: #1e1e1e; }
  .aip-photo-box img { width: 100%; height: 100%; object-fit: cover; border-radius: 11px; }
  .aip-photo-icon { color: #333; }
  .aip-photo-hint { font-size: 11px; color: #444; font-family: 'DM Mono', monospace; letter-spacing: 0.05em; }

  .aip-field-wrap { display: flex; flex-direction: column; gap: 6px; }
  .aip-field-label { font-size: 11px; font-weight: 600; color: #666; text-transform: uppercase; letter-spacing: 0.1em; font-family: 'DM Mono', monospace; display: flex; align-items: center; gap: 4px; }
  .aip-required { color: #c04040; font-size: 13px; line-height: 1; }

  .aip-input {
    width: 100%; padding: 11px 14px;
    background: #111; border: 1px solid #1e1e1e;
    border-radius: 10px; color: #f0f0f0;
    font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 500;
    outline: none; transition: border-color 0.15s;
    -moz-appearance: textfield;
  }
  .aip-input::-webkit-outer-spin-button,
  .aip-input::-webkit-inner-spin-button { -webkit-appearance: none; }
  .aip-input::placeholder { color: #333; }
  .aip-input:focus { border-color: #27ae60; }

  /* ── Collapsible groups ── */
  .aip-group { background: #0f0f0f; border: 1px solid #1e1e1e; border-radius: 16px; overflow: hidden; }

  .aip-group-toggle {
    width: 100%; padding: 16px 20px;
    display: flex; align-items: center; justify-content: space-between;
    background: transparent; border: none; cursor: pointer;
    transition: background 0.12s;
  }
  .aip-group-toggle:hover { background: rgba(255,255,255,0.02); }

  .aip-group-left { display: flex; align-items: center; gap: 10px; }
  .aip-group-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
  .aip-group-title { font-family: 'Familjen Grotesk', sans-serif; font-size: 14px; font-weight: 700; color: #e0e0e0; }
  .aip-group-count { font-size: 10px; color: #555; font-family: 'DM Mono', monospace; background: #161616; border: 1px solid #1c1c1c; border-radius: 4px; padding: 2px 6px; }

  .aip-chevron { color: #444; transition: transform 0.2s; }
  .aip-chevron.open { transform: rotate(180deg); }

  .aip-group-divider { height: 1px; background: #181818; margin: 0 20px; }

  /* ── Fields grid inside group ── */
  .aip-fields-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    padding: 16px 20px 20px;
  }
  @media (min-width: 600px) {
    .aip-fields-grid { grid-template-columns: repeat(3, 1fr); }
  }
  @media (min-width: 900px) {
    .aip-fields-grid { grid-template-columns: repeat(2, 1fr); }
  }
  @media (min-width: 1100px) {
    .aip-fields-grid { grid-template-columns: repeat(3, 1fr); }
  }

  .aip-number-unit {
    font-size: 10px; color: #555;
    font-family: 'DM Mono', monospace;
    margin-left: 3px;
  }

  /* ── Right column stacked groups ── */
  .aip-right-col { display: flex; flex-direction: column; gap: 12px; }

  /* ── Submit bar ── */
  .aip-submit-bar {
    position: sticky;
    bottom: 0;
    background: rgba(10,10,10,0.9);
    backdrop-filter: blur(12px);
    border-top: 1px solid #1a1a1a;
    padding: 16px 0;
    margin-top: 28px;
    z-index: 50;
  }

  .aip-submit-inner {
    max-width: 1400px; margin: 0 auto;
    padding: 0 16px;
    display: flex; align-items: center; justify-content: space-between; gap: 16px;
    flex-wrap: wrap;
  }
  @media (min-width: 768px)  { .aip-submit-inner { padding: 0 40px; } }
  @media (min-width: 1024px) { .aip-submit-inner { padding: 0 56px; } }

  .aip-submit-hint { font-size: 12px; color: #555; font-family: 'DM Mono', monospace; }
  .aip-submit-hint span { color: #c04040; }

  .aip-submit-btn {
    padding: 13px 36px;
    background: #27ae60; border: none;
    border-radius: 11px; color: #fff;
    font-family: 'Familjen Grotesk', sans-serif;
    font-size: 14px; font-weight: 800;
    cursor: pointer; transition: background 0.15s, transform 0.12s;
    letter-spacing: 0.02em; white-space: nowrap;
    display: flex; align-items: center; gap: 8px;
  }
  .aip-submit-btn:hover:not(:disabled) { background: #1e9652; transform: translateY(-1px); }
  .aip-submit-btn:disabled { background: #1a3a28; color: #3a6a4a; cursor: not-allowed; }
  .aip-submit-btn.success { background: #1e9652; }
`;

function ChevronIcon({ open }) {
  return (
    <svg className={`aip-chevron${open ? " open" : ""}`} width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9"/>
    </svg>
  );
}

function CollapsibleGroup({ group, form, onChange }) {
  const [open, setOpen] = useState(group.title === "Macronutrients");
  const filled = group.fields.filter(f => form[f.key] !== "" && form[f.key] !== undefined).length;

  return (
    <div className="aip-group">
      <button className="aip-group-toggle" onClick={() => setOpen(o => !o)}>
        <div className="aip-group-left">
          <span className="aip-group-dot" style={{ background: group.color }} />
          <span className="aip-group-title">{group.title}</span>
          {filled > 0 && <span className="aip-group-count">{filled}/{group.fields.length}</span>}
        </div>
        <ChevronIcon open={open} />
      </button>

      {open && (
        <>
          <div className="aip-group-divider" />
          <div className="aip-fields-grid">
            {group.fields.map(({ key, label, unit, required }) => (
              <div key={key} className="aip-field-wrap">
                <label className="aip-field-label">
                  {label}
                  {unit && <span className="aip-number-unit">{unit}</span>}
                  {required && <span className="aip-required">*</span>}
                </label>
                <input
                  className="aip-input"
                  type="number" min="0" step="0.01"
                  placeholder="0"
                  value={form[key] || ""}
                  onChange={e => onChange(key, e.target.value)}
                  style={form[key] ? { borderColor: group.color + "55" } : {}}
                />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function AddItemPage() {
  const navigate = useNavigate();
  // const { addFoodItem } = useApp();
  const addFoodItem = (item) => console.log("Saved:", item);

  const [submitted, setSubmitted] = useState(false);
  const [photoPreview, setPhotoPreview] = useState("");
  const [form, setForm] = useState({
    name: "", photo: "",
    calories: "", protein: "", carbohydrates: "", fat: "", saturatedFat: "",
    totalSugar: "", addedSugar: "", fiber: "", waterContent: "",
    calcium: "", iron: "", magnesium: "", potassium: "", sodium: "", zinc: "", phosphorus: "", iodine: "",
    vitaminA: "", vitaminB1: "", vitaminB2: "", vitaminB3: "", vitaminB6: "", vitaminB12: "",
    vitaminC: "", vitaminD: "", vitaminE: "", vitaminK: "", folate: "",
  });

  const setField = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPhotoPreview(url);
    setField("photo", url);
  };

  const handleSubmit = () => {
    if (!form.name || !form.calories) return;
    const item = {};
    Object.keys(form).forEach(k => {
      item[k] = isNaN(form[k]) ? form[k] : (Number(form[k]) || 0);
    });
    addFoodItem(item);
    setSubmitted(true);
    setTimeout(() => navigate("/add-food"), 1200);
  };

  const canSubmit = form.name.trim() && form.calories;

  return (
    <>
      <style>{styles}</style>

      {/* Navbar */}
      <nav className="aip-navbar">
        <div className="aip-brand">
          Balance<span className="aip-brand-accent">-It</span>
        </div>
        <button className="aip-back-btn" onClick={() => navigate(-1)}>
          <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          Back
        </button>
      </nav>

      <div className="aip-page">
        <div className="aip-layout">

          {/* Hero */}
          <div className="aip-hero">
            <div className="aip-eyebrow">◆ Food Library</div>
            <h1 className="aip-title">Add New Item</h1>
            <p className="aip-subtitle">Add a custom food to your library</p>
          </div>

          {/* Two-col grid */}
          <div className="aip-grid">

            {/* Left — photo + name (sticky on desktop) */}
            <div style={{ position: "sticky", top: 80, alignSelf: "start" }}>
              <div className="aip-card">
                <div className="aip-identity">

                  {/* Photo upload */}
                  <label className="aip-photo-label">
                    <div className={`aip-photo-box${photoPreview ? " has-photo" : ""}`}>
                      {photoPreview ? (
                        <img src={photoPreview} alt="Preview" />
                      ) : (
                        <>
                          <svg className="aip-photo-icon" width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="3" width="18" height="18" rx="3"/>
                            <circle cx="8.5" cy="8.5" r="1.5"/>
                            <polyline points="21 15 16 10 5 21"/>
                          </svg>
                          <span className="aip-photo-hint">Upload photo</span>
                        </>
                      )}
                    </div>
                    <input type="file" accept="image/*" style={{ display: "none" }} onChange={handlePhoto} />
                  </label>

                  {/* Name */}
                  <div className="aip-field-wrap">
                    <label className="aip-field-label">
                      Food Name <span className="aip-required">*</span>
                    </label>
                    <input
                      className="aip-input"
                      type="text"
                      placeholder="e.g. Avocado Toast"
                      value={form.name}
                      onChange={e => setField("name", e.target.value)}
                      style={{ fontSize: 15, fontWeight: 600 }}
                    />
                  </div>

                  {/* Quick preview of filled macros */}
                  {(form.calories || form.protein || form.carbohydrates || form.fat) && (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 6 }}>
                      {[
                        { key: "calories", label: "Cal", unit: "kcal", color: "#c8972a" },
                        { key: "protein", label: "Pro", unit: "g", color: "#27ae60" },
                        { key: "carbohydrates", label: "Carb", unit: "g", color: "#4a8fd4" },
                        { key: "fat", label: "Fat", unit: "g", color: "#b05a3a" },
                      ].map(m => (
                        <div key={m.key} style={{ background: "#111", border: "1px solid #1c1c1c", borderRadius: 8, padding: "8px 6px", textAlign: "center" }}>
                          <div style={{ fontFamily: "'Familjen Grotesk',sans-serif", fontSize: 15, fontWeight: 700, color: form[m.key] ? m.color : "#333" }}>
                            {form[m.key] || "—"}
                          </div>
                          <div style={{ fontSize: 9, color: "#555", fontFamily: "'DM Mono',monospace", marginTop: 2 }}>{m.label}</div>
                        </div>
                      ))}
                    </div>
                  )}

                </div>
              </div>
            </div>

            {/* Right — nutrient groups */}
            <div className="aip-right-col">
              {FIELD_GROUPS.map(group => (
                <CollapsibleGroup key={group.title} group={group} form={form} onChange={setField} />
              ))}
            </div>

          </div>

        </div>

        {/* Sticky submit bar */}
        <div className="aip-submit-bar">
          <div className="aip-submit-inner">
            <div className="aip-submit-hint">
              Fields marked <span>*</span> are required
            </div>
            <button
              className={`aip-submit-btn${submitted ? " success" : ""}`}
              onClick={handleSubmit}
              disabled={!canSubmit || submitted}
            >
              {submitted ? (
                <>
                  <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  Added to Library
                </>
              ) : (
                <>Save Food Item</>
              )}
            </button>
          </div>
        </div>

      </div>
    </>
  );
}