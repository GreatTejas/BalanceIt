import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import { api } from "../context/AuthContext";
import { useChat } from "../context/ChatContext";

const FIELD_GROUPS = [
  {
    title: "Macronutrients", color: "#27ae60",
    fields: [
      { key: "calories",      label: "Calories",        unit: "kcal", required: true },
      { key: "protein",       label: "Protein",          unit: "g" },
      { key: "carbohydrates", label: "Carbohydrates",    unit: "g" },
      { key: "fat",           label: "Total Fat",        unit: "g" },
      { key: "saturatedFat",  label: "Saturated Fat",    unit: "g" },
      { key: "fiber",         label: "Dietary Fiber",    unit: "g" },
      { key: "totalSugar",    label: "Total Sugar",      unit: "g" },
      { key: "addedSugar",    label: "Added Sugar",      unit: "g" },
      { key: "waterContent",  label: "Water Content",    unit: "g" },
    ],
  },
  {
    title: "Minerals", color: "#4a8fd4",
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
    title: "Vitamins", color: "#c8972a",
    fields: [
      { key: "vitaminA",   label: "Vitamin A",               unit: "µg" },
      { key: "vitaminB1",  label: "Vitamin B1 (Thiamine)",   unit: "mg" },
      { key: "vitaminB2",  label: "Vitamin B2 (Riboflavin)", unit: "mg" },
      { key: "vitaminB3",  label: "Vitamin B3 (Niacin)",     unit: "mg" },
      { key: "vitaminB6",  label: "Vitamin B6",              unit: "mg" },
      { key: "vitaminB12", label: "Vitamin B12",             unit: "µg" },
      { key: "vitaminC",   label: "Vitamin C",               unit: "mg" },
      { key: "vitaminD",   label: "Vitamin D",               unit: "IU" },
      { key: "vitaminE",   label: "Vitamin E",               unit: "mg" },
      { key: "vitaminK",   label: "Vitamin K",               unit: "µg" },
      { key: "folate",     label: "Folate",                  unit: "µg" },
    ],
  },
];

const ITEM_UNITS = ["PPC", "P100g", "serving", "bowl", "cup", "piece", "fillet", "handful", "g", "ml", "oz"];

const NUTRIENT_KEYS = [
  "calories","protein","carbohydrates","fat","saturatedFat",
  "totalSugar","addedSugar","fiber","waterContent",
  "calcium","iron","magnesium","potassium","sodium","zinc","phosphorus","iodine",
  "vitaminA","vitaminB1","vitaminB2","vitaminB3","vitaminB6","vitaminB12",
  "vitaminC","vitaminD","vitaminE","vitaminK","folate",
];

const EMPTY_FORM = {
  itemName: "", unit: "PPC", quantity: "1",
  calories: "", protein: "", carbohydrates: "", fat: "", saturatedFat: "",
  totalSugar: "", addedSugar: "", fiber: "", waterContent: "",
  calcium: "", iron: "", magnesium: "", potassium: "", sodium: "", zinc: "", phosphorus: "", iodine: "",
  vitaminA: "", vitaminB1: "", vitaminB2: "", vitaminB3: "", vitaminB6: "", vitaminB12: "",
  vitaminC: "", vitaminD: "", vitaminE: "", vitaminK: "", folate: "",
};

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=Familjen+Grotesk:wght@400;500;600;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }

  .aip-page {
    min-height: 100vh;
    background: #0a0a0a;
    color: #e0e0e0;
    font-family: 'DM Sans', sans-serif;
    padding-top: 75px;
    padding-bottom: 120px;
    -webkit-overflow-scrolling: touch;
  }

  .aip-navbar { position: fixed; top: 0; left: 0; right: 0; z-index: 100; display: flex; align-items: center; justify-content: space-between; padding: 0 12px; height: 75px; background: rgba(10, 10, 10, 0.72); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); border-bottom: 1px solid rgba(39, 174, 96, 0.35); }
  @media (min-width: 768px)  { .aip-navbar { padding: 0 40px; } }
  @media (min-width: 1024px) { .aip-navbar { padding: 0 56px; } }

  .aip-brand { font-size: 34px; font-weight: 800; letter-spacing: -0.01em; color: #f0f0f0; font-family: 'Familjen Grotesk', sans-serif; display: flex; align-items: center; line-height: 1; }
  .aip-brand-accent { color: #27ae60; }
  .aip-back-btn { display: flex; align-items: center; gap: 4px; background: #111; border: 1px solid #1e1e1e; border-radius: 8px; padding: 4px 12px; color: #888; font-size: 14px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: color 0.15s, border-color 0.15s; }
  .aip-back-btn:hover { color: #e0e0e0; border-color: #333; }

  .aip-layout { max-width: 1400px; margin: 0 auto; padding: 0 16px; }
  @media (min-width: 768px)  { .aip-layout { padding: 0 40px; } }
  @media (min-width: 1024px) { .aip-layout { padding: 0 56px; } }

  .aip-hero { padding: 32px 0 28px; }
  .aip-eyebrow { font-size: 11px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #27ae60; font-family: 'DM Mono', monospace; margin-bottom: 6px; display: flex; align-items: center; gap: 6px; }
  .aip-title { font-family: 'Familjen Grotesk', sans-serif; font-size: clamp(26px, 4vw, 38px); font-weight: 800; color: #f5f5f5; letter-spacing: -0.02em; line-height: 1.05; margin-bottom: 4px; }
  .aip-subtitle { font-size: 13px; color: #555; }

  .aip-grid { display: grid; grid-template-columns: 1fr; gap: 16px; }
  @media (min-width: 900px)  { .aip-grid { grid-template-columns: 360px 1fr; gap: 24px; align-items: start; } }
  @media (min-width: 1200px) { .aip-grid { grid-template-columns: 400px 1fr; } }

  .aip-left-sticky { }
  @media (min-width: 900px) { .aip-left-sticky { position: sticky; top: 88px; align-self: start; } }

  .aip-card { background: #0f0f0f; border: 1px solid #1e1e1e; border-radius: 16px; overflow: hidden; }
  .aip-identity { padding: 20px; display: flex; flex-direction: column; gap: 16px; }

  .aip-photo-label { cursor: pointer; display: block; }
  .aip-photo-box { width: 100%; aspect-ratio: 16/9; border-radius: 12px; overflow: hidden; background: #141414; border: 1px dashed #2a2a2a; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; transition: border-color 0.15s; }
  .aip-photo-box:hover { border-color: #27ae60; }
  .aip-photo-box.has-photo { border-style: solid; border-color: #1e1e1e; }
  .aip-photo-box.highlight { border-color: #27ae60; border-width: 2px; animation: pulseGlow 1.5s infinite alternate; }
  @keyframes pulseGlow { from { box-shadow: 0 0 5px rgba(39,174,96,0.3); } to { box-shadow: 0 0 15px rgba(39,174,96,0.7); } }
  .aip-photo-box img { width: 100%; height: 100%; object-fit: cover; }
  .aip-photo-icon { color: #333; }
  .aip-photo-hint { font-size: 11px; color: #444; font-family: 'DM Mono', monospace; letter-spacing: 0.05em; }

  .aip-field-wrap { display: flex; flex-direction: column; gap: 6px; }
  .aip-field-label { font-size: 11px; font-weight: 600; color: #666; text-transform: uppercase; letter-spacing: 0.1em; font-family: 'DM Mono', monospace; display: flex; align-items: center; gap: 4px; }
  .aip-required { color: #c04040; font-size: 13px; line-height: 1; }

  .aip-input { width: 100%; padding: 11px 14px; background: #111; border: 1px solid #1e1e1e; border-radius: 10px; color: #f0f0f0; font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 500; outline: none; transition: border-color 0.15s; -moz-appearance: textfield; }
  .aip-input::-webkit-outer-spin-button, .aip-input::-webkit-inner-spin-button { -webkit-appearance: none; }
  .aip-input::placeholder { color: #333; }
  .aip-input:focus { border-color: #27ae60; }

  .aip-textarea { width: 100%; padding: 11px 14px; background: #111; border: 1px solid #1e1e1e; border-radius: 10px; color: #f0f0f0; font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 500; outline: none; transition: border-color 0.15s; resize: none; line-height: 1.5; }
  .aip-textarea::placeholder { color: #333; }
  .aip-textarea:focus { border-color: #27ae60; }

  .aip-select { width: 100%; padding: 11px 14px; background: #111; border: 1px solid #1e1e1e; border-radius: 10px; color: #f0f0f0; font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 500; outline: none; cursor: pointer; transition: border-color 0.15s; }
  .aip-select:focus { border-color: #27ae60; }

  .aip-ai-btn { display: flex; align-items: center; gap: 6px; padding: 8px 14px; background: none; border: 1px solid #222; border-radius: 8px; color: #555; font-size: 11px; font-weight: 600; font-family: 'DM Mono', monospace; cursor: pointer; letter-spacing: 0.06em; transition: color 0.15s, border-color 0.15s; width: 100%; justify-content: center; }
  .aip-ai-btn:hover:not(:disabled) { color: #27ae60; border-color: #27ae60; }
  .aip-ai-btn:disabled { opacity: 0.35; cursor: not-allowed; }

  .aip-ai-error { font-size: 11px; color: #e05555; font-family: 'DM Mono', monospace; }

  @keyframes aip-spin { to { transform: rotate(360deg); } }
  .aip-spinner { animation: aip-spin 0.8s linear infinite; }

  .aip-group { background: #0f0f0f; border: 1px solid #1e1e1e; border-radius: 16px; overflow: hidden; }
  .aip-group-toggle { width: 100%; padding: 16px 20px; display: flex; align-items: center; justify-content: space-between; background: transparent; border: none; cursor: pointer; transition: background 0.12s; }
  .aip-group-toggle:hover { background: rgba(255,255,255,0.02); }
  .aip-group-left { display: flex; align-items: center; gap: 10px; }
  .aip-group-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
  .aip-group-title { font-family: 'Familjen Grotesk', sans-serif; font-size: 14px; font-weight: 700; color: #e0e0e0; }
  .aip-group-count { font-size: 10px; color: #555; font-family: 'DM Mono', monospace; background: #161616; border: 1px solid #1c1c1c; border-radius: 4px; padding: 2px 6px; }
  .aip-chevron { color: #444; transition: transform 0.2s; }
  .aip-chevron.open { transform: rotate(180deg); }
  .aip-group-divider { height: 1px; background: #181818; margin: 0 20px; }

  .aip-fields-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 16px 20px 20px; }
  @media (min-width: 600px)  { .aip-fields-grid { grid-template-columns: repeat(3, 1fr); } }
  @media (min-width: 900px)  { .aip-fields-grid { grid-template-columns: repeat(2, 1fr); } }
  @media (min-width: 1100px) { .aip-fields-grid { grid-template-columns: repeat(3, 1fr); } }

  .aip-number-unit { font-size: 10px; color: #555; font-family: 'DM Mono', monospace; margin-left: 3px; }
  .aip-right-col { display: flex; flex-direction: column; gap: 12px; }

  .aip-submit-bar { position: fixed; bottom: 0; left: 0; width: 100%; background: rgba(10,10,10,0.95); backdrop-filter: blur(12px); border-top: 1px solid #1a1a1a; padding: 16px 0; z-index: 9999; }
  .aip-submit-inner { max-width: 1400px; margin: 0 auto; padding: 0 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
  @media (min-width: 768px)  { .aip-submit-inner { padding: 0 40px; } }
  @media (min-width: 1024px) { .aip-submit-inner { padding: 0 56px; } }

  .aip-submit-hint { font-size: 12px; color: #555; font-family: 'DM Mono', monospace; }
  .aip-submit-hint span { color: #c04040; }

  .aip-submit-btn { padding: 13px 28px; background: #27ae60; border: none; border-radius: 11px; color: #fff; font-family: 'Familjen Grotesk', sans-serif; font-size: 14px; font-weight: 800; cursor: pointer; transition: background 0.15s, transform 0.12s; letter-spacing: 0.02em; white-space: nowrap; display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
  .aip-submit-btn:hover:not(:disabled) { background: #1e9652; transform: translateY(-1px); }
  .aip-submit-btn:disabled { background: #1a3a28; color: #3a6a4a; cursor: not-allowed; }
  .aip-submit-btn.success { background: #1e9652; }

  @media (max-width: 380px) {
    .aip-submit-hint { display: none; }
    .aip-submit-btn { width: 100%; justify-content: center; }
    .aip-submit-inner { flex-wrap: nowrap; }
  }

  .aip-error { font-size: 12px; color: #f55a3a; font-family: 'DM Mono', monospace; background: #1a0a08; border: 1px solid #3a1810; border-radius: 10px; padding: 12px 16px; margin-bottom: 16px; }
  .aip-dupe-banner { font-size: 12px; color: #c8972a; font-family: 'DM Mono', monospace; background: #1a1408; border: 1px solid #3a2c10; border-radius: 10px; padding: 12px 16px; margin-bottom: 16px; }
`;

function SpinnerIcon() {
  return (
    <svg className="aip-spinner" width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
      <circle cx={12} cy={12} r={10} strokeOpacity={0.2}/>
      <path d="M12 2a10 10 0 0 1 10 10"/>
    </svg>
  );
}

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
  const location = useLocation();
  const { triggerTip } = useChat();

  const prefillState = location.state || {};
  const { prefillName, autoLog, quantity: prefillQty } = prefillState;

  const [form, setForm]                = useState(EMPTY_FORM);
  const [imageFile, setImageFile]      = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [saving, setSaving]            = useState(false);
  const [success, setSuccess]          = useState(false);
  const [error, setError]              = useState(null);
  const [dupeName, setDupeName]        = useState(false);

  const [aiPrompt, setAiPrompt]        = useState("");
  const [aiLoading, setAiLoading]      = useState(false);
  const [aiNotes, setAiNotes]          = useState("");
  const [aiError, setAiError]          = useState(null);

  const setField = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  // Auto-fill from AI agent redirect
  useEffect(() => {
    if (prefillName) {
      const formattedName = prefillName.charAt(0).toUpperCase() + prefillName.slice(1);
      setForm(prev => ({
        ...prev,
        itemName: formattedName,
        quantity: String(prefillQty || 1),
      }));

      // Automatically trigger AI nutrition lookup
      (async () => {
        setAiLoading(true);
        setAiError(null);
        try {
          const { data } = await api.post("/gemini/food-details", {
            itemName: formattedName,
          });

          const updates = {};
          NUTRIENT_KEYS.forEach(key => {
            if (data.nutrients[key] != null && data.nutrients[key] !== 0) {
              updates[key] = String(data.nutrients[key]);
            }
          });
          if (data.suggestedUnit && ITEM_UNITS.includes(data.suggestedUnit)) {
            updates.unit = data.suggestedUnit;
          }

          setForm(prev => ({ ...prev, ...updates }));
          if (data.notes) setAiNotes(data.notes);
        } catch (err) {
          setAiError("AI auto-fill failed. You can enter values manually.");
        } finally {
          setAiLoading(false);
        }
      })();
    }
  }, [prefillName]);

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleAskAI = async () => {
    if (!form.itemName.trim()) return;
    setAiLoading(true);
    setAiError(null);
    setAiNotes("");

    try {
      const { data } = await api.post("/gemini/food-details", {
        itemName: form.itemName.trim(),
        extraPrompt: aiPrompt.trim() || undefined,
      });

      const updates = {};
      NUTRIENT_KEYS.forEach(key => {
        if (data.nutrients[key] != null && data.nutrients[key] !== 0) {
          updates[key] = String(data.nutrients[key]);
        }
      });
      if (data.suggestedUnit && ITEM_UNITS.includes(data.suggestedUnit)) {
        updates.unit = data.suggestedUnit;
      }

      setForm(prev => ({ ...prev, ...updates }));
      if (data.notes) setAiNotes(data.notes);
    } catch (err) {
      setAiError(err.response?.data?.message ?? "AI lookup failed. Try again.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!form.itemName.trim() || !form.calories || !form.quantity || !imageFile) return;
    setSaving(true);
    setError(null);
    setDupeName(false);

    try {
      const payload = new FormData();
      payload.append("itemName", form.itemName.trim());
      payload.append("unit", form.unit);
      payload.append("quantity", Number(form.quantity));
      payload.append("image", imageFile);

      Object.entries(form).forEach(([k, v]) => {
        if (["itemName", "unit", "quantity"].includes(k)) return;
        if (v !== "" && v !== undefined) payload.append(k, Number(v) || 0);
      });

      const { data: createRes } = await api.post("/items", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const newItem = createRes.item;

      // If requested via AI Agent to autoLog, log it directly to today's stats!
      if (autoLog && newItem?._id) {
        const today = new Date().toISOString().slice(0, 10);
        const qtyMultiplier = Number(form.quantity) || 1;

        await api.post("/daily-stats/add-food", {
          itemId: newItem._id,
          quantity: qtyMultiplier,
          date: today,
        });

        // Trigger AI coach tip
        api.get("/daily-stats/today").then(({ data: todayStats }) => {
          triggerTip(newItem, todayStats);
        }).catch(() => {});

        setSuccess(true);
        setTimeout(() => navigate("/"), 1200);
      } else {
        setSuccess(true);
        setTimeout(() => navigate("/add-food"), 1200);
      }
    } catch (err) {
      if (err.response?.status === 400 && err.response?.data?.message?.includes("already exists")) {
        setDupeName(true);
      } else {
        setError(err.response?.data?.message ?? "Failed to save item. Try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  const canSubmit = form.itemName.trim() && form.calories && form.quantity && imageFile && !saving && !success;

  return (
    <>
      <style>{styles}</style>

      <nav className="aip-navbar">
        <div className="aip-brand">Balance<span className="aip-brand-accent">-It</span></div>
        <button className="aip-back-btn" onClick={() => navigate(-1)}>
          <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Back
        </button>
      </nav>

      <div className="aip-page">
        <div className="aip-layout">

          <div className="aip-hero">
            <div className="aip-eyebrow">◆ Food Library</div>
            <h1 className="aip-title">Add New Item</h1>
            <p className="aip-subtitle">Add a custom food to your library</p>
          </div>

          {prefillName && (
            <div style={{
              background: "#0d2b1a",
              border: "1px solid #1e5c34",
              borderRadius: 14,
              padding: "14px 18px",
              marginBottom: 20,
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}>
              <div style={{ fontSize: 24, flexShrink: 0 }}>🤖</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#27ae60", fontFamily: "'Familjen Grotesk', sans-serif" }}>
                  AI Auto-Filled Nutrition for "{form.itemName || prefillName}"
                </div>
                <div style={{ fontSize: 11, color: "#aaa", marginTop: 2, fontFamily: "'DM Sans', sans-serif" }}>
                  {aiLoading
                    ? "Fetching nutritional metrics from Gemini AI..."
                    : "Nutrition metrics auto-filled! Please upload a food photo below and click Save & Log Food."
                  }
                </div>
              </div>
            </div>
          )}

          {error    && <div className="aip-error">{error}</div>}
          {dupeName && <div className="aip-dupe-banner">An item with this name already exists. Try a more specific name.</div>}

          <div className="aip-grid">
            <div className="aip-left-sticky">
              <div className="aip-card">
                <div className="aip-identity">

                  <label className="aip-photo-label">
                    <div className={`aip-photo-box${photoPreview ? " has-photo" : ""}${!photoPreview && prefillName ? " highlight" : ""}`}>
                      {photoPreview ? (
                        <img src={photoPreview} alt="Preview" />
                      ) : (
                        <>
                          <svg className="aip-photo-icon" width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="3" width="18" height="18" rx="3"/>
                            <circle cx="8.5" cy="8.5" r="1.5"/>
                            <polyline points="21 15 16 10 5 21"/>
                          </svg>
                          <span className="aip-photo-hint">Upload photo <span style={{ color: "#c04040" }}>*</span></span>
                        </>
                      )}
                    </div>
                    <input type="file" accept="image/*" style={{ display: "none" }} onChange={handlePhoto} />
                  </label>

                  <div className="aip-field-wrap">
                    <label className="aip-field-label">
                      Food Name <span className="aip-required">*</span>
                    </label>
                    <input
                      className="aip-input"
                      type="text"
                      placeholder="e.g. Avocado Toast"
                      value={form.itemName}
                      onChange={e => setField("itemName", e.target.value)}
                      style={{ fontSize: 15, fontWeight: 600 }}
                    />
                  </div>

                  <div className="aip-field-wrap">
                    <label className="aip-field-label">
                      Quantity <span className="aip-required">*</span>
                    </label>
                    <input
                      className="aip-input"
                      type="number"
                      min="0.1"
                      step="0.1"
                      placeholder="e.g. 1"
                      value={form.quantity}
                      onChange={e => setField("quantity", e.target.value)}
                    />
                  </div>

                  <div className="aip-field-wrap">
                    <label className="aip-field-label">Unit <span className="aip-required">*</span></label>
                    <select
                      className="aip-select"
                      value={form.unit}
                      onChange={e => setField("unit", e.target.value)}
                    >
                      {ITEM_UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>

                  <div style={{ height: 1, background: "#181818", margin: "0 -20px", width: "calc(100% + 40px)" }} />

                  <div className="aip-field-wrap">
                    <label className="aip-field-label">
                      Extra context
                      <span style={{ color: "#444", fontSize: 10, marginLeft: 2 }}>(optional)</span>
                    </label>
                    <input
                      className="aip-input"
                      type="text"
                      placeholder="e.g. pan-fried, 200g, homemade…"
                      value={aiPrompt}
                      onChange={e => setAiPrompt(e.target.value)}
                    />
                  </div>

                  <button
                    className="aip-ai-btn"
                    onClick={handleAskAI}
                    disabled={!form.itemName.trim() || aiLoading}
                  >
                    {aiLoading ? <SpinnerIcon /> : (
                      <svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <circle cx={12} cy={12} r={10}/><line x1={12} y1={8} x2={12} y2={16}/><line x1={8} y1={12} x2={16} y2={12}/>
                      </svg>
                    )}
                    {aiLoading ? "fetching…" : "fill nutrients with AI"}
                  </button>

                  {aiError && <div className="aip-ai-error">{aiError}</div>}
                  {aiNotes && <div style={{ fontSize: 11, color: "#666", fontFamily: "'DM Mono',monospace", lineHeight: 1.5 }}>{aiNotes}</div>}

                  {(form.calories || form.protein || form.carbohydrates || form.fat) && (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 6 }}>
                      {[
                        { key: "calories",      label: "Cal",  color: "#c8972a" },
                        { key: "protein",       label: "Pro",  color: "#27ae60" },
                        { key: "carbohydrates", label: "Carb", color: "#4a8fd4" },
                        { key: "fat",           label: "Fat",  color: "#b05a3a" },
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

            <div className="aip-right-col">
              {FIELD_GROUPS.map(group => (
                <CollapsibleGroup key={group.title} group={group} form={form} onChange={setField} />
              ))}
            </div>

          </div>
        </div>
      </div>

      {/* FIXED BUTTON IS HERE, IT WILL HOVER OVER EVERYTHING */}
      <div className="aip-submit-bar">
        <div className="aip-submit-inner">
          <div className="aip-submit-hint">Fields marked <span>*</span> are required</div>
          <button
            className={`aip-submit-btn${success ? " success" : ""}`}
            onClick={handleSubmit}
            disabled={!canSubmit}
          >
            {success ? (
              <>
                <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                {autoLog ? "Saved & Logged!" : "Added to Library"}
              </>
            ) : saving ? (autoLog ? "Saving & Logging…" : "Saving…") : (autoLog ? "Save & Log Food" : "Save Food Item")}
          </button>
        </div>
      </div>
    </>
  );
}