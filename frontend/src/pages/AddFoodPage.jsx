import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth, api } from "../context/AuthContext";
import { useChat } from "../context/ChatContext";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=Familjen+Grotesk:wght@400;500;600;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }

  .afp-page {
    min-height: 100vh;
    background: #0a0a0a;
    color: #e0e0e0;
    font-family: 'DM Sans', sans-serif;
    padding-top: 64px;
    padding-bottom: 64px;
  }

  .afp-navbar {
    position: fixed; top: 0; left: 0; right: 0; z-index: 100;
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 12px; height: 75px;
    background: rgba(10, 10, 10, 0.72);
    backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
    border-bottom: 1px solid rgba(39, 174, 96, 0.35);
  }
  @media (min-width: 768px)  { .afp-navbar { padding: 0 40px; } }
  @media (min-width: 1024px) { .afp-navbar { padding: 0 56px; } }

  .afp-brand { font-size: 34px; font-weight: 800; letter-spacing: -0.01em; color: #f0f0f0; font-family: 'Familjen Grotesk', sans-serif; display: flex; align-items: center; line-height: 1; }
  .afp-brand-accent { color: #27ae60; }

  .avatar-btn { width: 36px; height: 36px; background: none; border: none; color: #555; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: color 0.15s; padding: 0; }
  .avatar-btn:hover { color: #27ae60; }

  .afp-layout { max-width: 1400px; margin: 0 auto; padding: 0 16px; }
  @media (min-width: 768px)  { .afp-layout { padding: 0 40px; } }
  @media (min-width: 1024px) { .afp-layout { padding: 0 56px; } }

  .afp-hero { padding: 32px 0 24px; display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
  .afp-eyebrow { font-size: 11px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #27ae60; font-family: 'DM Mono', monospace; margin-bottom: 6px; display: flex; align-items: center; gap: 6px; }
  .afp-title { font-family: 'Familjen Grotesk', sans-serif; font-size: clamp(28px, 4vw, 40px); font-weight: 800; color: #f5f5f5; letter-spacing: -0.02em; line-height: 1.05; }

  .afp-new-btn { display: flex; align-items: center; gap: 8px; padding: 10px 18px; background: #0d2b1a; border: 1px solid #1e5c34; border-radius: 10px; color: #27ae60; font-family: 'Familjen Grotesk', sans-serif; font-size: 13px; font-weight: 700; cursor: pointer; transition: background 0.15s, border-color 0.15s; white-space: nowrap; flex-shrink: 0; align-self: flex-end; }
  .afp-new-btn:hover { background: #112b1a; border-color: #27ae60; }

  .afp-search-wrap { position: relative; margin-bottom: 12px; }
  .afp-search-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: #555; pointer-events: none; display: flex; align-items: center; }
  .afp-search-input { width: 100%; padding: 13px 42px; background: #0f0f0f; border: 1px solid #1e1e1e; border-radius: 12px; color: #e0e0e0; font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 500; outline: none; transition: border-color 0.15s; }
  .afp-search-input::placeholder { color: #444; }
  .afp-search-input:focus { border-color: #27ae60; }
  .afp-clear-btn { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: #1a1a1a; border: none; color: #555; width: 22px; height: 22px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: color 0.15s, background 0.15s; }
  .afp-clear-btn:hover { color: #e0e0e0; background: #2a2a2a; }

  .afp-results-info { font-size: 11px; color: #444; margin-bottom: 20px; font-family: 'DM Mono', monospace; }

  .afp-food-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
  @media (min-width: 480px)  { .afp-food-grid { grid-template-columns: repeat(3, 1fr); } }
  @media (min-width: 768px)  { .afp-food-grid { grid-template-columns: repeat(4, 1fr); gap: 16px; } }
  @media (min-width: 1024px) { .afp-food-grid { grid-template-columns: repeat(5, 1fr); } }
  @media (min-width: 1280px) { .afp-food-grid { grid-template-columns: repeat(6, 1fr); } }

  .afp-food-card { background: #0f0f0f; border: 1px solid #1c1c1c; border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; cursor: pointer; transition: border-color 0.15s, transform 0.15s; position: relative; }
  .afp-food-card:hover { border-color: #2a2a2a; transform: translateY(-2px); }

  .afp-card-img-wrap { width: 100%; padding-top: 100%; position: relative; background: #151515; overflow: hidden; }
  .afp-card-img-inner { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 40px; }
  .afp-card-img-inner img { width: 100%; height: 100%; object-fit: cover; }

  .afp-card-plus { position: absolute; top: 8px; right: 8px; width: 30px; height: 30px; border-radius: 8px; background: rgba(10,10,10,0.75); border: 1px solid #27ae60; color: #27ae60; display: flex; align-items: center; justify-content: center; font-size: 18px; line-height: 1; cursor: pointer; transition: background 0.15s, transform 0.12s; backdrop-filter: blur(4px); z-index: 2; }
  .afp-card-plus:hover { background: #0d2b1a; transform: scale(1.1); }

  .afp-card-body { padding: 10px 12px 12px; }
  .afp-card-name { font-size: 13px; font-weight: 600; color: #f0f0f0; margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-family: 'Familjen Grotesk', sans-serif; }
  .afp-card-kcal { font-family: 'DM Mono', monospace; font-size: 11px; color: #c8972a; }

  .afp-empty { background: #0f0f0f; border: 1px solid #181818; border-radius: 14px; padding: 56px 24px; text-align: center; grid-column: 1 / -1; }
  .afp-empty-icon { font-size: 36px; margin-bottom: 12px; }
  .afp-empty-text { font-size: 13px; color: #444; margin-bottom: 16px; }
  .afp-empty-cta { display: inline-flex; align-items: center; gap: 6px; background: #0d2b1a; border: 1px solid #1e5c34; border-radius: 8px; padding: 8px 16px; color: #27ae60; font-size: 12px; font-weight: 600; cursor: pointer; transition: background 0.15s; font-family: 'DM Sans', sans-serif; }
  .afp-empty-cta:hover { background: #112b1a; }

  .afp-skeleton { background: #0f0f0f; border: 1px solid #1c1c1c; border-radius: 16px; overflow: hidden; }
  .afp-skeleton-img { width: 100%; padding-top: 100%; background: #151515; animation: shimmer 1.4s ease infinite; }
  .afp-skeleton-body { padding: 10px 12px 12px; display: flex; flex-direction: column; gap: 6px; }
  .afp-skeleton-line { border-radius: 4px; background: #1a1a1a; animation: shimmer 1.4s ease infinite; }
  @keyframes shimmer { 0%,100% { opacity: 0.4; } 50% { opacity: 0.9; } }

  .afp-error { font-size: 12px; color: #f55a3a; font-family: 'DM Mono', monospace; background: #1a0a08; border: 1px solid #3a1810; border-radius: 10px; padding: 12px 16px; margin-bottom: 16px; }

  .afp-overlay { position: fixed; inset: 0; z-index: 300; background: rgba(0,0,0,0.7); backdrop-filter: blur(6px); display: flex; align-items: flex-end; justify-content: center; }
  @media (min-width: 640px) { .afp-overlay { align-items: center; } }

  .afp-modal { background: #111; border: 1px solid #222; border-radius: 20px 20px 0 0; padding: 28px 24px 36px; width: 100%; max-width: 440px; animation: slideUp 0.22s ease; }
  @media (min-width: 640px) { .afp-modal { border-radius: 20px; } }
  @keyframes slideUp { from { transform: translateY(40px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

  .afp-modal-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
  .afp-modal-title { font-family: 'Familjen Grotesk', sans-serif; font-size: 18px; font-weight: 800; color: #f0f0f0; }
  .afp-modal-close { width: 30px; height: 30px; border-radius: 8px; background: #1a1a1a; border: 1px solid #2a2a2a; color: #888; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: color 0.15s; }
  .afp-modal-close:hover { color: #e0e0e0; }

  .afp-modal-food { display: flex; align-items: center; gap: 12px; background: #0f0f0f; border: 1px solid #1c1c1c; border-radius: 12px; padding: 12px; margin-bottom: 24px; }
  .afp-modal-thumb { width: 52px; height: 52px; border-radius: 10px; overflow: hidden; flex-shrink: 0; background: #151515; display: flex; align-items: center; justify-content: center; font-size: 22px; }
  .afp-modal-thumb img { width: 100%; height: 100%; object-fit: cover; }
  .afp-modal-food-name { font-size: 15px; font-weight: 700; color: #f0f0f0; margin-bottom: 3px; font-family: 'Familjen Grotesk', sans-serif; }
  .afp-modal-food-meta { font-family: 'DM Mono', monospace; font-size: 11px; color: #c8972a; }

  .afp-modal-label { font-size: 11px; font-weight: 600; color: #666; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px; font-family: 'DM Mono', monospace; }

  .afp-qty-row { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
  .afp-qty-btn { width: 40px; height: 40px; border-radius: 10px; background: #1a1a1a; border: 1px solid #2a2a2a; color: #e0e0e0; font-size: 20px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: background 0.12s; flex-shrink: 0; }
  .afp-qty-btn:hover { background: #242424; }
  .afp-qty-btn:disabled { opacity: 0.4; cursor: not-allowed; }
  .afp-qty-input { flex: 1; background: #0f0f0f; border: 1px solid #1e1e1e; border-radius: 10px; color: #f0f0f0; font-family: 'DM Mono', monospace; font-size: 20px; font-weight: 700; text-align: center; padding: 10px; outline: none; transition: border-color 0.15s; }
  .afp-qty-input:focus { border-color: #27ae60; }
  .afp-qty-input:disabled { opacity: 0.6; }

  .afp-unit-select { width: 100%; background: #0f0f0f; border: 1px solid #1e1e1e; border-radius: 10px; color: #aaa; font-family: 'DM Sans', sans-serif; font-size: 13px; padding: 10px 14px; outline: none; cursor: pointer; transition: border-color 0.15s; margin-bottom: 20px; }
  .afp-unit-select:focus { border-color: #27ae60; }
  .afp-unit-select:disabled { opacity: 0.6; cursor: not-allowed; }

  .afp-modal-macro-row { display: flex; gap: 8px; margin-bottom: 24px; }
  .afp-modal-macro { flex: 1; background: #0f0f0f; border: 1px solid #1c1c1c; border-radius: 10px; padding: 10px; text-align: center; }
  .afp-modal-macro-val { font-family: 'Familjen Grotesk', sans-serif; font-size: 16px; font-weight: 700; color: #e0e0e0; }
  .afp-modal-macro-key { font-size: 9px; color: #555; text-transform: uppercase; letter-spacing: 0.1em; margin-top: 2px; font-family: 'DM Mono', monospace; }

  .afp-log-btn {
    width: 100%; padding: 14px;
    background: #27ae60; border: none; border-radius: 12px;
    color: #fff; font-family: 'Familjen Grotesk', sans-serif;
    font-size: 15px; font-weight: 800; cursor: pointer;
    transition: background 0.15s, transform 0.12s;
    letter-spacing: 0.02em;
  }
  .afp-log-btn:hover:not(:disabled) { background: #1e9652; transform: translateY(-1px); }
  .afp-log-btn:disabled { background: #1a3a28; color: #3a6a4a; cursor: not-allowed; }
  .afp-log-btn.logged { background: #1e9652; color: #fff; cursor: default; }

  .afp-modal-error { font-size: 12px; color: #f55a3a; font-family: 'DM Mono', monospace; background: #1a0a08; border: 1px solid #3a1810; border-radius: 10px; padding: 10px 14px; margin-bottom: 16px; }
`;

const UNITS = ["serving", "bowl", "cup", "piece", "fillet", "handful", "g", "ml", "oz"];

function SkeletonCard() {
  return (
    <div className="afp-skeleton">
      <div className="afp-skeleton-img" />
      <div className="afp-skeleton-body">
        <div className="afp-skeleton-line" style={{ height: 13, width: "70%" }} />
        <div className="afp-skeleton-line" style={{ height: 10, width: "40%" }} />
      </div>
    </div>
  );
}

function FoodCard({ food, onPlusClick }) {
  return (
    <div className="afp-food-card">
      <div className="afp-card-img-wrap">
        <div className="afp-card-img-inner">
          {food.image?.url
            ? <img src={food.image.url} alt={food.itemName} />
            : "🥗"
          }
        </div>
        <button
          className="afp-card-plus"
          onClick={e => { e.stopPropagation(); onPlusClick(food); }}
        >
          +
        </button>
      </div>
      <div className="afp-card-body">
        <div className="afp-card-name">{food.itemName}</div>
        <div className="afp-card-kcal">{food.calories ?? 0} kcal</div>
      </div>
    </div>
  );
}

function QuantityModal({ food, onClose, onSubmit, logging, logged, modalError }) {
  const [qty, setQty]   = useState(1);
  const [unit, setUnit] = useState(food.unit || "serving");

  const scale = Number(qty) || 1;
  const cal  = Math.round((food.calories       ?? 0) * scale);
  const prot = +((food.protein          ?? 0) * scale).toFixed(1);
  const carb = +((food.carbohydrates    ?? 0) * scale).toFixed(1);
  const fat  = +((food.fat              ?? 0) * scale).toFixed(1);

  const locked = logging || logged;

  return (
    <div className="afp-overlay" onClick={e => e.target === e.currentTarget && !locked && onClose()}>
      <div className="afp-modal">

        <div className="afp-modal-header">
          <span className="afp-modal-title">Set Quantity</span>
          <button className="afp-modal-close" onClick={onClose} disabled={locked} style={locked ? { opacity: 0.4, cursor: "not-allowed" } : {}}>
            <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {modalError && <div className="afp-modal-error">{modalError}</div>}

        <div className="afp-modal-food">
          <div className="afp-modal-thumb">
            {food.image?.url
              ? <img src={food.image.url} alt={food.itemName} />
              : "🥗"
            }
          </div>
          <div>
            <div className="afp-modal-food-name">{food.itemName}</div>
            <div className="afp-modal-food-meta">{food.calories ?? 0} kcal · {food.unit}</div>
          </div>
        </div>

        <div className="afp-modal-label">Quantity</div>
        <div className="afp-qty-row">
          <button
            className="afp-qty-btn"
            disabled={locked}
            onClick={() => setQty(q => Math.max(0.5, +(Number(q) - 0.5).toFixed(1)))}
          >
            −
          </button>
          <input
            className="afp-qty-input"
            type="number" min="0.5" step="0.5"
            value={qty}
            disabled={locked}
            onChange={e => { const n = parseFloat(e.target.value); setQty(isNaN(n) ? "" : n); }}
          />
          <button
            className="afp-qty-btn"
            disabled={locked}
            onClick={() => setQty(q => +(Number(q) + 0.5).toFixed(1))}
          >
            +
          </button>
        </div>

        <div className="afp-modal-label" style={{ marginTop: 12 }}>Unit</div>
        <select className="afp-unit-select" value={unit} disabled={locked} onChange={e => setUnit(e.target.value)}>
          {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
        </select>

        <div className="afp-modal-macro-row">
          {[["Calories", cal, "kcal"], ["Protein", prot, "g"], ["Carbs", carb, "g"], ["Fat", fat, "g"]].map(([key, val, u]) => (
            <div key={key} className="afp-modal-macro">
              <div className="afp-modal-macro-val">
                {val}<span style={{ fontSize: 9, color: "#555", marginLeft: 1 }}>{u}</span>
              </div>
              <div className="afp-modal-macro-key">{key}</div>
            </div>
          ))}
        </div>

        <button
          className={`afp-log-btn${logged ? " logged" : ""}`}
          disabled={locked}
          onClick={() => onSubmit(food, scale, unit)}
        >
          {logged ? (
            <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              Logged!
            </span>
          ) : logging ? "Logging…" : "Log Food"}
        </button>

      </div>
    </div>
  );
}

export default function AddFoodPage() {
  const navigate = useNavigate();
  const { user }  = useAuth();
  const { triggerTip } = useChat();

  const [items, setItems]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [search, setSearch]       = useState("");
  const [modalFood, setModalFood] = useState(null);
  const [logging, setLogging]     = useState(false);
  const [logged, setLogged]       = useState(false);
  const [modalError, setModalError] = useState("");

  // Fetch all items from library
  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/items");
        setItems(data);
      } catch {
        setError("Failed to load food library.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const closeModal = () => {
    setModalFood(null);
    setLogged(false);
    setModalError("");
  };

  // Log food, show success state, then navigate home
  const handleLog = async (food, qty, unit) => {
    setLogging(true);
    setModalError("");
    try {
      const today = new Date().toISOString().slice(0, 10);

      await api.post("/daily-stats/add-food", {
        itemId:   food._id,
        quantity: qty,
        date:     today,
      });

      setLogged(true);

      // Fetch updated stats and trigger AI tip (non-blocking)
      api.get("/daily-stats/today").then(({ data: todayStats }) => {
        triggerTip(food, todayStats);
      }).catch(() => {/* silently ignore */});

      setTimeout(() => {
        navigate("/");
      }, 1100);
    } catch (err) {
      setModalError(err.response?.data?.message || "Failed to log food. Try again.");
    } finally {
      setLogging(false);
    }
  };

  const filtered = items.filter(f =>
    (f.itemName ?? "").toLowerCase().includes(search.toLowerCase())
  );

  const initials = user?.name?.split(" ").map(n => n[0]).join("") ?? "?";

  return (
    <>
      <style>{styles}</style>

      <nav className="afp-navbar">
        <div className="afp-brand">Balance<span className="afp-brand-accent">-It</span></div>
        <button className="avatar-btn" onClick={() => navigate("/profile")}>
          <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
            <circle cx={12} cy={7} r={4}/>
          </svg>
        </button>
      </nav>

      <div className="afp-page">
        <div className="afp-layout">

          <div className="afp-hero">
            <div>
              <div className="afp-eyebrow">◆ Food Library</div>
              <h1 className="afp-title">Add Food</h1>
            </div>
            <button className="afp-new-btn" onClick={() => navigate("/add-item")}>
              <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              New Item
            </button>
          </div>

          {error && <div className="afp-error">{error}</div>}

          <div className="afp-search-wrap">
            <span className="afp-search-icon">
              <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                <circle cx={11} cy={11} r={8}/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </span>
            <input
              className="afp-search-input"
              type="text"
              placeholder="Search foods…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button className="afp-clear-btn" onClick={() => setSearch("")}>
                <svg width={10} height={10} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            )}
          </div>

          <div className="afp-results-info">
            {loading
              ? "Loading library…"
              : `${filtered.length} item${filtered.length !== 1 ? "s" : ""} ${search ? "found" : "in library"}`
            }
          </div>

          <div className="afp-food-grid">
            {loading
              ? Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)
              : filtered.length === 0
                ? (
                  <div className="afp-empty">
                    <div className="afp-empty-icon">🔍</div>
                    <div className="afp-empty-text">
                      {search ? `No foods match "${search}"` : "Your library is empty"}
                    </div>
                    <button className="afp-empty-cta" onClick={() => navigate("/add-item")}>
                      <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
                        <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                      </svg>
                      {search ? `Add "${search}"` : "Add your first item"}
                    </button>
                  </div>
                )
                : filtered.map(food => (
                  <FoodCard key={food._id} food={food} onPlusClick={setModalFood} />
                ))
            }
          </div>

        </div>
      </div>

      {modalFood && (
        <QuantityModal
          food={modalFood}
          onClose={closeModal}
          onSubmit={handleLog}
          logging={logging}
          logged={logged}
          modalError={modalError}
        />
      )}
    </>
  );
}