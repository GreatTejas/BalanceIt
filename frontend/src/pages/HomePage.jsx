import { useNavigate } from "react-router";
import { useState, useRef, useEffect, useCallback } from "react";
import { useAuth, api } from "../context/AuthContext";

function RingProgress({ value, max, color, label, sublabel, centerTop, centerBot }) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(value / max, 1);
  const offset = circ - pct * circ;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <svg width={130} height={130} viewBox="0 0 130 130">
        <circle cx={65} cy={65} r={r} fill="none" stroke="#1f1f1f" strokeWidth={10} />
        <circle cx={65} cy={65} r={r} fill="none" stroke={color} strokeWidth={10}
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" transform="rotate(-90 65 65)" />
        <text x={65} y={58} textAnchor="middle" fill="#f0f0f0" fontSize={20} fontWeight={700} fontFamily="'DM Mono', monospace">
          {Math.round(pct * 100)}%
        </text>
        <text x={65} y={73} textAnchor="middle" fill="#bbb" fontSize={9} fontFamily="'DM Sans', sans-serif">{centerTop}</text>
        <text x={65} y={84} textAnchor="middle" fill="#999" fontSize={9} fontFamily="'DM Sans', sans-serif">{centerBot}</text>
      </svg>
      <span style={{ fontSize: 12, color: "#e0e0e0", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: "'DM Sans', sans-serif" }}>{label}</span>
      <span style={{ fontSize: 11, color: "#888", marginTop: -4, fontFamily: "'DM Sans', sans-serif" }}>{sublabel}</span>
    </div>
  );
}

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=Familjen+Grotesk:wght@400;500;600;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }

  .page { min-height: 100vh; background: #0a0a0a; color: #e0e0e0; font-family: 'DM Sans', sans-serif; padding-bottom: 80px; padding-top: 40px; }

  .layout { display: grid; grid-template-columns: 1fr; max-width: 1400px; width: 100%; margin: 0 auto; padding: 0 16px; }
  @media (min-width: 768px) { .layout { grid-template-columns: 1fr 1fr; gap: 28px; padding: 0 40px; align-items: start; } .col-span-2 { grid-column: span 2; } }
  @media (min-width: 1024px) { .layout { grid-template-columns: 1fr 1fr; gap: 36px; padding: 0 56px; } }

  .navbar { position: fixed; top: 0; left: 0; right: 0; z-index: 100; display: flex; align-items: center; justify-content: space-between; padding: 0 12px; height: 64px; background: rgba(10,10,10,0.82); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); border-bottom: 1px solid rgba(39,174,96,0.2); }
  @media (min-width: 768px) { .navbar { padding: 0 40px; } }
  @media (min-width: 1024px) { .navbar { padding: 0 56px; } }

  .brand-label { font-size: 26px; font-weight: 800; letter-spacing: -0.01em; color: #f0f0f0; font-family: 'Familjen Grotesk', sans-serif; display: flex; align-items: center; line-height: 1; }
  .brand-accent { color: #27ae60; }

  .avatar-btn { width: 36px; height: 36px; background: none; border: none; color: #555; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: color 0.15s; padding: 0; }
  .avatar-btn:hover { color: #27ae60; }

  .hero-section { padding-top: 80px; padding-bottom: 4px; }
  .greeting { font-size: 15px; font-weight: 600; color: #666; margin: 0 0 4px; font-family: 'DM Sans', sans-serif; letter-spacing: 0.06em; text-transform: uppercase; }
  .hero-name { font-family: 'Familjen Grotesk', sans-serif; font-size: clamp(28px, 5vw, 44px); font-weight: 800; color: #f5f5f5; letter-spacing: -0.02em; line-height: 1.05; }

  .date-chip { display: inline-flex; align-items: center; gap: 6px; background: #111; border: 1px solid #1c1c1c; border-radius: 6px; padding: 5px 10px; margin-top: 8px; margin-bottom: 18px; font-size: 12px; color: #888; font-weight: 500; }

  .card { background: #0f0f0f; border: 1px solid #1e1e1e; border-radius: 16px; padding: 20px; margin-bottom: 16px; }
  .card-label { font-size: 11px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: #c0c0c0; margin-bottom: 16px; font-family: 'DM Mono', monospace; }
  .rings-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 20px; }
  .divider { height: 1px; background: #181818; margin: 0 0 16px; }
  .macros-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .macro-label { font-size: 11px; color: #aaa; font-weight: 500; margin-bottom: 4px; }
  .macro-val { font-family: 'Familjen Grotesk', sans-serif; font-size: 22px; font-weight: 700; color: #e0e0e0; line-height: 1; margin-bottom: 8px; }
  .macro-val span { font-size: 10px; color: #777; margin-left: 2px; }
  .macro-bar-bg { height: 3px; background: #1a1a1a; border-radius: 4px; overflow: hidden; margin-bottom: 4px; }
  .macro-bar-fill { height: 100%; border-radius: 4px; transition: width 0.6s ease; }
  .macro-goal { font-size: 10px; color: #777; }

  .water-card { background: #0f0f0f; border: 1px solid #1e1e1e; border-radius: 14px; padding: 14px 16px; display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
  .water-icon { width: 36px; height: 36px; border-radius: 10px; background: #0b1a28; border: 1px solid #122538; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .water-title { font-size: 14px; font-weight: 600; color: #f0f0f0; margin-bottom: 2px; }
  .water-sub { font-size: 11px; color: #888; }
  .water-btn { background: #0b1a28; border: 1px solid #122538; border-radius: 8px; color: #4a8fd4; font-size: 11px; font-weight: 600; padding: 7px 12px; cursor: pointer; flex-shrink: 0; transition: background 0.15s; font-family: 'DM Sans', sans-serif; }
  .water-btn:hover { background: #0f2540; }

  .log-cta { width: 100%; background: #0f0f0f; border: 1px solid #1e1e1e; border-radius: 14px; padding: 14px 16px; display: flex; align-items: center; justify-content: space-between; cursor: pointer; margin-bottom: 24px; transition: background 0.15s; }
  .log-cta:hover { background: #151515; }
  .log-cta-left { display: flex; align-items: center; gap: 12px; }
  .log-cta-icon { width: 30px; height: 30px; border-radius: 8px; background: #0b1a10; border: 1px solid #12321f; color: #27ae60; font-size: 18px; display: flex; align-items: center; justify-content: center; line-height: 1; }
  .log-cta-text { font-family: 'Familjen Grotesk', sans-serif; font-size: 13px; font-weight: 700; color: #27ae60; letter-spacing: 0.05em; }

  .section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
  .section-title { font-family: 'Familjen Grotesk', sans-serif; font-size: 18px; font-weight: 700; color: #f0f0f0; }
  .item-count { background: #111; border: 1px solid #1c1c1c; border-radius: 6px; padding: 3px 8px; font-size: 11px; color: #888; font-weight: 600; font-family: 'DM Mono', monospace; }

  .food-list-scroll { display: flex; flex-direction: column; gap: 8px; max-height: 480px; overflow-y: auto; padding-right: 4px; scrollbar-width: thin; scrollbar-color: #2a2a2a transparent; }
  .food-list-scroll::-webkit-scrollbar { width: 4px; }
  .food-list-scroll::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 4px; }
  .food-list-wrap { position: relative; }
  .food-list-wrap::after { content: ''; position: absolute; bottom: 0; left: 0; right: 4px; height: 48px; background: linear-gradient(to bottom, transparent, #0a0a0a); pointer-events: none; border-radius: 0 0 14px 14px; opacity: 0; transition: opacity 0.2s; }
  .food-list-wrap.has-scroll::after { opacity: 1; }

  .food-item { background: #0f0f0f; border: 1px solid #1c1c1c; border-radius: 14px; padding: 12px; display: flex; align-items: center; gap: 12px; transition: border-color 0.15s; }
  .food-item:hover { border-color: #282828; }
  .food-thumb { width: 48px; height: 48px; border-radius: 10px; background: #151515; border: 1px solid #1e1e1e; flex-shrink: 0; overflow: hidden; }
  .food-thumb img { width: 100%; height: 100%; object-fit: cover; }
  .food-name { font-size: 14px; font-weight: 600; color: #f0f0f0; margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1; }
  .food-meta { display: flex; align-items: center; gap: 8px; }
  .food-kcal { font-family: 'DM Mono', monospace; font-size: 11px; font-weight: 500; color: #ffd300; }
  .food-sep { color: #444; font-size: 12px; }
  .food-unit { font-size: 11px; color: #888; }
  .food-time { display: flex; align-items: center; gap: 4px; margin-top: 4px; font-size: 10px; color: #666; }
  .delete-btn { width: 34px; height: 34px; border-radius: 8px; border: 1px solid #2a2a2a; background: transparent; color: #666; display: flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0; transition: color 0.15s, border-color 0.15s, background 0.15s; }
  .delete-btn:hover { color: #c04040; border-color: #3a1414; background: #1a0a0a; }
  .delete-btn:disabled { opacity: 0.4; cursor: not-allowed; }

  .empty-state { background: #0f0f0f; border: 1px solid #181818; border-radius: 14px; padding: 40px 20px; text-align: center; }

  .skeleton { background: #111; border-radius: 8px; animation: skPulse 1.4s ease-in-out infinite; }
  @keyframes skPulse { 0%,100% { opacity: 0.4; } 50% { opacity: 0.8; } }

  .error-banner { background: #1a0a0a; border: 1px solid #3a1414; border-radius: 10px; padding: 12px 16px; color: #e05555; font-size: 13px; margin-bottom: 16px; display: flex; align-items: center; gap: 8px; }
`;

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [todayStats, setTodayStats]     = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError]     = useState(null);
  const [deletingId, setDeletingId]     = useState(null); // tracks which item is being deleted
  const water =
  +(((todayStats?.totalWaterContent || 0) / 1000).toFixed(2));
  const [hasScroll, setHasScroll]       = useState(false);
  const scrollRef                       = useRef(null);
  
  const fetchToday = useCallback(async () => {
    try {
      setStatsLoading(true);
      setStatsError(null);
      const { data } = await api.get("/daily-stats/today");
      setTodayStats(data);
      if (data.water?.consumed != null) {
        setWater(+(data.water.consumed / 1000).toFixed(2));
      }
    } catch (err) {
      setStatsError(err.response?.data?.message || "Failed to load today's stats");
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => { fetchToday(); }, [fetchToday]);

  // Optimistic delete — remove from UI immediately, reverse on failure
  const removeFood = async (consumedItemId) => {
    setDeletingId(consumedItemId);

    const prev = todayStats;
      setTodayStats(s => ({
        ...s,
        consumedItems: s.consumedItems.filter(i => i._id !== consumedItemId),
      }));

      try {
        const today = todayStats?.date ?? new Date().toISOString().slice(0, 10);
        await api.post("/daily-stats/remove-food", {
          consumedItemId,
          date: today,
        });
        fetchToday();
      } catch (err) {
        console.error("Remove food error:", err);
        setTodayStats(prev);
        setStatsError("Failed to remove item. Try again.");
      } finally {
        setDeletingId(null);
      }
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const check = () => setHasScroll(el.scrollHeight > el.clientHeight && el.scrollTop + el.clientHeight < el.scrollHeight - 8);
    check();
    el.addEventListener("scroll", check);
    return () => el.removeEventListener("scroll", check);
  }, [todayStats]);

  const goals      = user?.dailyGoals || {};
  const totals     = todayStats || {};
  const items      = todayStats?.consumedItems || [];
  const waterGoalL = (goals.waterContent || 3000) / 1000;

  const totalCal = totals.totalCalories || 0;
  const calLeft  = Math.max((goals.calories || 2000) - totalCal, 0);

  const macros = [
    { label: "Protein", val: +(totals.totalProtein        || 0).toFixed(1), goal: goals.protein        || 150, color: "#1eff49" },
    { label: "Carbs",   val: +(totals.totalCarbohydrates  || 0).toFixed(1), goal: goals.carbohydrates  || 250, color: "#ffd300" },
    { label: "Fat",     val: +(totals.totalFat            || 0).toFixed(1), goal: goals.fat            || 65,  color: "#ff5a3a" },
  ];

  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  const fmtTime = (iso) => {
    if (!iso) return "";
    return new Date(iso).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  };

  // Resolve photo URL — populated itemId takes priority, falls back to nothing
  const getThumbUrl = (entry) => entry.itemId?.image?.url ?? null;

  return (
    <>
      <style>{styles}</style>

      <nav className="navbar">
        <div className="brand-label">Balance<span className="brand-accent">-It</span></div>
        <button className="avatar-btn" onClick={() => navigate("/profile")}>
          <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
            <circle cx={12} cy={7} r={4}/>
          </svg>
        </button>
      </nav>

      <div className="page">
        <div className="layout">

          {/* Hero — full width */}
          <div style={{ gridColumn: "1 / -1" }}>
            <div className="hero-section">
              <p className="greeting">Welcome back,</p>
              <h1 className="hero-name">{user?.name || "—"}</h1>
            </div>
            <div className="date-chip">
              <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#1e8449", display: "inline-block" }} />
              {today}
            </div>
            {statsError && (
              <div className="error-banner">
                <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                  <circle cx={12} cy={12} r={10}/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {statsError}
                <button onClick={fetchToday} style={{ marginLeft: "auto", background: "none", border: "none", color: "#e05555", cursor: "pointer", fontSize: 11, fontWeight: 600, textDecoration: "underline" }}>
                  Retry
                </button>
              </div>
            )}
          </div>

          {/* Progress Rings Card */}
          <div className="card">
            <div className="card-label">Today's Progress</div>
            {statsLoading ? (
              <div style={{ display: "flex", gap: 16, justifyContent: "center", padding: "20px 0" }}>
                <div className="skeleton" style={{ width: 130, height: 130, borderRadius: "50%" }} />
                <div className="skeleton" style={{ width: 130, height: 130, borderRadius: "50%" }} />
              </div>
            ) : (
              <>
                <div className="rings-grid">
                  <div style={{ display: "flex", justifyContent: "center" }}>
                    <RingProgress
                      value={totalCal} max={goals.calories || 2000} color="#ffd300"
                      label="Calories"
                      sublabel={calLeft > 0 ? `${calLeft} kcal left` : "Goal reached!"}
                      centerTop={`${totalCal}/${goals.calories || 2000}`}
                      centerBot="kcal"
                    />
                  </div>
                  <div style={{ display: "flex", justifyContent: "center" }}>
                    <RingProgress
                      value={water} max={waterGoalL} color="#63e5ff"
                      label="Water"
                      sublabel={`${Math.max(0, waterGoalL - water).toFixed(1)}L to go`}
                      centerTop={`${water.toFixed(1)}/${waterGoalL}`}
                      centerBot="litres"
                    />
                  </div>
                </div>
                <div className="divider" />
                <div className="macros-grid">
                  {macros.map(m => (
                    <div key={m.label}>
                      <div className="macro-label">{m.label}</div>
                      <div className="macro-val">{m.val}<span>g</span></div>
                      <div className="macro-bar-bg">
                        <div className="macro-bar-fill" style={{ width: `${Math.min((m.val / m.goal) * 100, 100)}%`, background: m.color }} />
                      </div>
                      <div className="macro-goal">{m.goal}g goal</div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Right column */}
          <div style={{ display: "flex", flexDirection: "column" }}>

            {/* Water tracker */}
            <div className="water-card">
              <div className="water-icon">
                <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="#4a8fd4" strokeWidth={2.5} strokeLinecap="round">
                  <path d="M12 2C6 10 4 14.5 4 16a8 8 0 0016 0c0-1.5-2-6-8-14z"/>
                </svg>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="water-title">{water.toFixed(1)}L drank today</div>
                <div className="water-sub">{Math.max(0, waterGoalL - water).toFixed(1)}L more to reach goal</div>
              </div>
              <button className="water-btn" onClick={async () => {
                try {
                
                  await api.post(
                    "/daily-stats/add-water"
                  );
                
                  fetchToday();
                
                } catch (error) {
                
                  console.error(
                    "Failed to add water",
                    error
                  );
                
                }
              }}>
                + 250ml
              </button>
            </div>

            {/* Log Food CTA */}
            <button className="log-cta" onClick={() => navigate("/add-food")}>
              <div className="log-cta-left">
                <div className="log-cta-icon">+</div>
                <span className="log-cta-text">Log Food</span>
              </div>
              <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#27ae60" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </button>

            {/* Food log */}
            <div className="section-header">
              <h2 className="section-title">Food Log</h2>
              <span className="item-count">{items.length} items</span>
            </div>

            {statsLoading ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: 72, borderRadius: 14 }} />)}
              </div>
            ) : items.length === 0 ? (
              <div className="empty-state">
                <p style={{ fontSize: 12, color: "#444" }}>No food logged yet today</p>
              </div>
            ) : (
              <div className={`food-list-wrap${hasScroll ? " has-scroll" : ""}`}>
                <div className="food-list-scroll" ref={scrollRef}>
                  {items.map(entry => {
                    const thumbUrl = getThumbUrl(entry);
                    return (
                      <div key={entry._id} className="food-item">
                        <div className="food-thumb">
                          {thumbUrl && <img src={thumbUrl} alt={entry.itemName} />}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div className="food-name">{entry.itemName}</div>
                          <div className="food-meta">
                            <span className="food-kcal">{Math.round(entry.calories)} kcal</span>
                            <span className="food-sep">·</span>
                            <span className="food-unit">{entry.quantity} serving{entry.quantity !== 1 ? "s" : ""}</span>
                          </div>
                          <div className="food-time">
                            <svg width={8} height={8} viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth={2.5} strokeLinecap="round">
                              <circle cx={12} cy={12} r={10}/><polyline points="12 6 12 12 16 14"/>
                            </svg>
                            {fmtTime(entry.createdAt)}
                          </div>
                        </div>
                        <button
                          className="delete-btn"
                          disabled={deletingId === entry._id}
                          onClick={() => removeFood(entry._id)}
                        >
                          <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6l-1 14H6L5 6"/>
                            <path d="M10 11v6M14 11v6"/>
                            <path d="M9 6V4h6v2"/>
                          </svg>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </>
  );
}