import { useNavigate } from "react-router";
import { useState, useRef, useEffect } from "react";

const user = {
  name: "Tejas Karthik",
  goals: { calories: 2200, water: 3.0, protein: 150, carbohydrates: 250, fat: 65 },
};

const initialLog = [
  { id: 1, name: "Oatmeal", photo: "", calories: 158, amount: 1, unit: "bowl", time: "08:30 AM" },
  { id: 2, name: "Grilled Chicken Breast", photo: "", calories: 165, amount: 1, unit: "serving", time: "01:15 PM" },
  { id: 3, name: "Banana", photo: "", calories: 89, amount: 1, unit: "piece", time: "04:00 PM" },
];

function RingProgress({ value, max, color, label, sublabel, centerTop, centerBot }) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(value / max, 1);
  const offset = circ - pct * circ;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <svg width={130} height={130} viewBox="0 0 130 130">
        <circle cx={65} cy={65} r={r} fill="none" stroke="#1f1f1f" strokeWidth={10} />
        <circle
          cx={65} cy={65} r={r}
          fill="none" stroke={color} strokeWidth={10}
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" transform="rotate(-90 65 65)"
        />
        <text x={65} y={58} textAnchor="middle" fill="#f0f0f0" fontSize={20} fontWeight={700} fontFamily="'DM Mono', monospace">
          {Math.round(pct * 100)}%
        </text>
        <text x={65} y={73} textAnchor="middle" fill="#bbb" fontSize={9} fontFamily="'DM Sans', sans-serif">
          {centerTop}
        </text>
        <text x={65} y={84} textAnchor="middle" fill="#999" fontSize={9} fontFamily="'DM Sans', sans-serif">
          {centerBot}
        </text>
      </svg>
      <span style={{ fontSize: 12, color: "#e0e0e0", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: "'DM Sans', sans-serif" }}>{label}</span>
      <span style={{ fontSize: 11, color: "#888", marginTop: -4, fontFamily: "'DM Sans', sans-serif" }}>{sublabel}</span>
    </div>
  );
}

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=Familjen+Grotesk:wght@400;500;600;700&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .page {
      min-height: 100vh;
      background: #0a0a0a;
      color: #e0e0e0;
      font-family: 'DM Sans', sans-serif;
      padding-bottom: 48px;
      padding-top: 40px;
  }

  .layout {
    display: grid;
    grid-template-columns: 1fr;
    max-width: 1400px;
    width: 100%;
    margin: 0 auto;
    padding: 0 16px;
  }

  @media (min-width: 768px) {
    .layout {
      grid-template-columns: 1fr 1fr;
      gap: 28px;
      padding: 0 40px;
      align-items: start;
    }
    .col-span-2 { grid-column: span 2; }
  }

  @media (min-width: 1024px) {
    .layout {
      grid-template-columns: 1fr 1fr;
      gap: 36px;
      padding: 0 56px;
    }
  }

  /* ── Fixed translucent navbar ── */
  .navbar {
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

  @media (min-width: 768px) {
    .navbar { padding: 0 20px; }
  }
  @media (min-width: 1024px) {
    .navbar { padding: 0 56px; }
  }

  .brand-dot { width: 7px; height: 7px; border-radius: 50%; background: #27ae60; display: inline-block; margin-right: 8px; flex-shrink: 0; }

  .brand-label {
    font-size: 34px;
    font-weight: 800;
    letter-spacing: -0.01em;
    color: #f0f0f0;
    font-family: 'Familjen Grotesk', sans-serif;
    display: flex;
    align-items: center;
    line-height: 1;
  }

  .brand-label .brand-accent { color: #27ae60; }

  .avatar-btn {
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
  .avatar-btn:hover { background: #0f2416; border-color: #27ae60; }

  /* ── Hero section below navbar ── */
  .hero-section {
      padding-top: 20px;
      padding-bottom: 4px;
  }

  .greeting {
    font-size: 17px;
    font-weight: 600;
    color: #9F9F9F;
    margin: 0 0 4px;
    font-family: 'DM Sans', sans-serif;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  .hero-section {
      padding-top: 75px;
  }
  .hero-name {
    font-family: 'Familjen Grotesk', sans-serif;
    font-size: clamp(32px, 5vw, 48px);
    font-weight: 800;
    color: #f5f5f5;
    letter-spacing: -0.02em;
    line-height: 1.05;
  }

  .date-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: #111;
      border: 1px solid #1c1c1c;
      border-radius: 6px;
      padding: 5px 10px;
      margin-top: 8px;
      margin-bottom: 18px;
      font-size: 15px;
      color: #888;
      font-weight: 500;
  }

  .card {
    background: #0f0f0f;
    border: 1px solid #1e1e1e;
    border-radius: 16px;
    padding: 20px;
    margin-bottom: 16px;
  }

  .card-label {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: #c0c0c0;
    margin-bottom: 16px;
    font-family: 'DM Mono', monospace;
  }

  .rings-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-bottom: 20px;
  }

  .divider { height: 1px; background: #181818; margin: 0 0 16px; }

  .macros-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }

  .macro-label { font-size: 11px; color: #aaa; font-weight: 500; margin-bottom: 4px; }

  .macro-val {
    font-family: 'Familjen Grotesk', sans-serif;
    font-size: 22px;
    font-weight: 700;
    color: #e0e0e0;
    line-height: 1;
    margin-bottom: 8px;
  }

  .macro-val span { font-size: 10px; color: #777; margin-left: 2px; }

  .macro-bar-bg { height: 3px; background: #1a1a1a; border-radius: 4px; overflow: hidden; margin-bottom: 4px; }
  .macro-bar-fill { height: 100%; border-radius: 4px; }
  .macro-goal { font-size: 10px; color: #777; }

  .water-card {
    background: #0f0f0f;
    border: 1px solid #1e1e1e;
    border-radius: 14px;
    padding: 14px 16px;
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
  }

  .water-icon {
    width: 36px; height: 36px;
    border-radius: 10px;
    background: #0b1a28;
    border: 1px solid #122538;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }

  .water-title { font-size: 14px; font-weight: 600; color: #f0f0f0; margin-bottom: 2px; }
  .water-sub { font-size: 11px; color: #888; }

  .water-btn {
    background: #0b1a28;
    border: 1px solid #122538;
    border-radius: 8px;
    color: #4a8fd4;
    font-size: 11px;
    font-weight: 600;
    padding: 7px 12px;
    cursor: pointer;
    flex-shrink: 0;
    transition: background 0.15s;
    font-family: 'DM Sans', sans-serif;
  }
  .water-btn:hover { background: #0f2540; }

  .log-cta {
      width: 100%;
      background: #0f0f0f;
      border: 1px solid #1e1e1e;
      border-radius: 14px;
      padding: 14px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
      margin-bottom: 24px;
      transition: background 0.15s;
  }
  .log-cta:hover {  background: #151515; }

  .log-cta-left { display: flex; align-items: center; gap: 12px; }

  .log-cta-icon {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    background: #0b1a10;
    border: 1px solid #12321f;
    color: #27ae60;
    font-size: 18px;
    display: flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
  }

  .log-cta-text {
    font-family: 'Familjen Grotesk', sans-serif;
    font-size: 13px;
    font-weight: 700;
    color: #27ae60;
    letter-spacing: 0.05em;
  }

  .section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
  }

  .section-title {
    font-family: 'Familjen Grotesk', sans-serif;
    font-size: 18px;
    font-weight: 700;
    color: #f0f0f0;
  }

  .item-count {
    background: #111;
    border: 1px solid #1c1c1c;
    border-radius: 6px;
    padding: 3px 8px;
    font-size: 11px;
    color: #888;
    font-weight: 600;
    font-family: 'DM Mono', monospace;
  }

  .food-list { display: flex; flex-direction: column; gap: 8px; }

  .food-list-scroll {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-height: 480px;
    overflow-y: auto;
    padding-right: 4px;
    scrollbar-width: thin;
    scrollbar-color: #2a2a2a transparent;
  }
  .food-list-scroll::-webkit-scrollbar { width: 4px; }
  .food-list-scroll::-webkit-scrollbar-track { background: transparent; }
  .food-list-scroll::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 4px; }

  .food-list-wrap {
    position: relative;
  }
  .food-list-wrap::after {
    content: '';
    position: absolute;
    bottom: 0; left: 0; right: 4px;
    height: 48px;
    background: linear-gradient(to bottom, transparent, #0a0a0a);
    pointer-events: none;
    border-radius: 0 0 14px 14px;
    opacity: 0;
    transition: opacity 0.2s;
  }
  .food-list-wrap.has-scroll::after { opacity: 1; }

  .food-item {
    background: #0f0f0f;
    border: 1px solid #1c1c1c;
    border-radius: 14px;
    padding: 12px;
    display: flex;
    align-items: center;
    gap: 12px;
    transition: border-color 0.15s;
  }
  .food-item:hover { border-color: #282828; }

  .food-thumb {
    width: 48px; height: 48px;
    border-radius: 10px;
    background: #151515;
    border: 1px solid #1e1e1e;
    flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    font-size: 20px;
    overflow: hidden;
  }

  .food-name { font-size: 14px; font-weight: 600; color: #f0f0f0; margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1; }

  .food-meta { display: flex; align-items: center; gap: 8px; }
  .food-kcal { font-family: 'DM Mono', monospace; font-size: 11px; font-weight: 500; color: #ffd300; }
  .food-sep { color: #444; font-size: 12px; }
  .food-unit { font-size: 11px; color: #888; }
  .food-time { display: flex; align-items: center; gap: 4px; margin-top: 4px; font-size: 10px; color: #666; }

  .delete-btn {
    width: 34px; height: 34px;
    border-radius: 8px;
    border: 1px solid #2a2a2a;
    background: transparent;
    color: #666;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: color 0.15s, border-color 0.15s, background 0.15s;
  }
  .delete-btn:hover { color: #c04040; border-color: #3a1414; background: #1a0a0a; }

  .empty-state {
    background: #0f0f0f;
    border: 1px solid #181818;
    border-radius: 14px;
    padding: 40px 20px;
    text-align: center;
  }



`;

export default function HomePage() {
  const navigate = useNavigate();
  const [log, setLog] = useState(initialLog);
  const [water, setWater] = useState(1.0);
  const [hasScroll, setHasScroll] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const check = () => setHasScroll(el.scrollHeight > el.clientHeight && el.scrollTop + el.clientHeight < el.scrollHeight - 8);
    check();
    el.addEventListener("scroll", check);
    return () => el.removeEventListener("scroll", check);
  }, [log]);

  const totalCal = log.reduce((s, e) => s + e.calories, 0);
  const calLeft = Math.max(user.goals.calories - totalCal, 0);

  const macros = [
    { label: "Protein", val: 62, goal: user.goals.protein, color: "#1eff49" },
    { label: "Carbs", val: 180, goal: user.goals.carbohydrates, color: "#ffd300" },
    { label: "Fat", val: 28, goal: user.goals.fat, color: "#ff5a3a" },
  ];

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long", month: "long", day: "numeric",
  });

  return (
    <>
      <style>{styles}</style>

      {/* Fixed translucent navbar */}
      <nav className="navbar">
        <div className="brand-label">
          Balance<span className="brand-accent">-It</span>
        </div>
        <button className="avatar-btn" onClick={() => navigate("/profile")}>
          {user.name.split(" ").map(n => n[0]).join("")}
        </button>
      </nav>

      <div className="page">
        <div className="layout">

          {/* Hero greeting — full width */}
          <div style={{ gridColumn: "1 / -1" }}>
            <div className="hero-section">
              <p className="greeting">Welcome back,</p>
              <h1 className="hero-name">{user.name}</h1>
            </div>

            <div className="date-chip">
              <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#1e8449", display: "inline-block" }} />
              {today}
            </div>
          </div>

          {/* Progress Rings Card */}
          <div className="card">
            <div className="card-label">Today's Progress</div>
            <div className="rings-grid">
              <div style={{ display: "flex", justifyContent: "center" }}>
                <RingProgress
                  value={totalCal} max={user.goals.calories} color="#ffd300"
                  label="Calories"
                  sublabel={calLeft > 0 ? `${calLeft} kcal left` : "Goal reached!"}
                  centerTop={`${totalCal}/${user.goals.calories}`}
                  centerBot="kcal"
                />
              </div>
              <div style={{ display: "flex", justifyContent: "center" }}>
                <RingProgress
                  value={water} max={user.goals.water} color="#63e5ff"
                  label="Water"
                  sublabel={`${(user.goals.water - water).toFixed(1)}L to go`}
                  centerTop={`${water.toFixed(1)}/${user.goals.water}`}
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
          </div>

          {/* Right column: water + CTA + food log */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            {/* Water */}
            <div className="water-card">
              <div className="water-icon">
                <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="#4a8fd4" strokeWidth={2.5} strokeLinecap="round">
                  <path d="M12 2C6 10 4 14.5 4 16a8 8 0 0016 0c0-1.5-2-6-8-14z"/>
                </svg>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="water-title">{water.toFixed(1)}L drank today</div>
                <div className="water-sub">{(user.goals.water - water).toFixed(1)}L more to reach goal</div>
              </div>
              <button className="water-btn" onClick={() => setWater(w => Math.min(+(w + 0.25).toFixed(2), user.goals.water + 2))}>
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

            {/* Food Log */}
            <div className="section-header">
              <h2 className="section-title">Food Log</h2>
              <span className="item-count">{log.length} items</span>
            </div>

            {log.length === 0 ? (
              <div className="empty-state">
                <div style={{ fontSize: 32, marginBottom: 12 }}>🥗</div>
                <p style={{ fontSize: 12, color: "#444" }}>No food logged yet</p>
              </div>
            ) : (
              <div className={`food-list-wrap${hasScroll ? " has-scroll" : ""}`}>
                <div className="food-list-scroll" ref={scrollRef}>
                {log.map(entry => (
                  <div key={entry.id} className="food-item">
                    <div className="food-thumb">
                      {entry.photo
                        ? <img src={entry.photo} alt={entry.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        : "🥗"
                      }
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="food-name">{entry.name}</div>
                      <div className="food-meta">
                        <span className="food-kcal">{entry.calories} kcal</span>
                        <span className="food-sep">·</span>
                        <span className="food-unit">{entry.amount} {entry.unit}</span>
                      </div>
                      <div className="food-time">
                        <svg width={8} height={8} viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth={2.5} strokeLinecap="round">
                          <circle cx={12} cy={12} r={10}/><polyline points="12 6 12 12 16 14"/>
                        </svg>
                        {entry.time}
                      </div>
                    </div>
                    <button className="delete-btn" onClick={() => setLog(l => l.filter(e => e.id !== entry.id))}>
                      <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6l-1 14H6L5 6"/>
                        <path d="M10 11v6M14 11v6"/>
                        <path d="M9 6V4h6v2"/>
                      </svg>
                    </button>
                  </div>
                ))}
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </>
  );
}