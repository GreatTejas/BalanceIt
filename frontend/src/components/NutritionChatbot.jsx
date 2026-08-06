import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router";
import { useChat } from "../context/ChatContext";

const QUICK_CHIPS = [
  "What should I eat next?",
  "Am I on track today?",
  "How's my protein intake?",
  "Suggest a light dinner",
  "Can I eat something sweet?",
];

const chatStyles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=Familjen+Grotesk:wght@400;500;600;700&display=swap');

  /* ── Floating button ── */
  .nc-fab {
    position: fixed; bottom: 88px; right: 18px; z-index: 400;
    width: 54px; height: 54px; border-radius: 16px;
    background: linear-gradient(135deg, #27ae60 0%, #1e8449 100%);
    border: none; cursor: pointer; display: flex; align-items: center; justify-content: center;
    box-shadow: 0 4px 20px rgba(39,174,96,0.45), 0 0 0 0 rgba(39,174,96,0.4);
    transition: transform 0.18s ease, box-shadow 0.18s ease;
    animation: nc-pulse 2.5s ease-in-out infinite;
  }
  .nc-fab:hover { transform: scale(1.08); box-shadow: 0 6px 28px rgba(39,174,96,0.6); }
  .nc-fab.open  { background: linear-gradient(135deg, #1a3a28 0%, #111 100%); animation: none; box-shadow: 0 2px 12px rgba(0,0,0,0.5); }
  @keyframes nc-pulse {
    0%,100% { box-shadow: 0 4px 20px rgba(39,174,96,0.45), 0 0 0 0 rgba(39,174,96,0.4); }
    50%      { box-shadow: 0 4px 20px rgba(39,174,96,0.45), 0 0 0 8px rgba(39,174,96,0); }
  }

  /* Badge */
  .nc-badge {
    position: absolute; top: -4px; right: -4px;
    width: 14px; height: 14px; border-radius: 50%;
    background: #ff5a3a; border: 2px solid #0a0a0a;
    animation: nc-badge-in 0.3s ease;
  }
  @keyframes nc-badge-in { from { transform: scale(0); } to { transform: scale(1); } }

  /* ── Auto-tip toast ── */
  .nc-tip-toast {
    position: fixed; top: 72px; left: 50%; transform: translateX(-50%);
    z-index: 450; width: min(92vw, 420px);
    background: #0d1f14; border: 1px solid #27ae60;
    border-radius: 14px; padding: 12px 14px;
    display: flex; align-items: flex-start; gap: 10px;
    animation: nc-tip-in 0.3s ease;
    box-shadow: 0 8px 32px rgba(0,0,0,0.5);
  }
  @keyframes nc-tip-in { from { opacity:0; transform: translateX(-50%) translateY(-10px); } to { opacity:1; transform: translateX(-50%) translateY(0); } }
  .nc-tip-icon { width: 32px; height: 32px; border-radius: 9px; background: rgba(39,174,96,0.15); border: 1px solid rgba(39,174,96,0.3); display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 16px; }
  .nc-tip-body { flex: 1; min-width: 0; }
  .nc-tip-label { font-size: 9px; font-weight: 700; letter-spacing: 0.15em; text-transform: uppercase; color: #27ae60; font-family: 'DM Mono', monospace; margin-bottom: 3px; }
  .nc-tip-food  { font-size: 11px; font-weight: 700; color: #e0e0e0; font-family: 'Familjen Grotesk', sans-serif; margin-bottom: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .nc-tip-text  { font-size: 12px; color: #aaa; font-family: 'DM Sans', sans-serif; line-height: 1.5; }
  .nc-tip-close { width: 22px; height: 22px; border-radius: 6px; background: #1a1a1a; border: 1px solid #2a2a2a; color: #666; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-left: auto; transition: color 0.15s; }
  .nc-tip-close:hover { color: #e0e0e0; }

  /* ── Chat panel ── */
  .nc-overlay { position: fixed; inset: 0; z-index: 410; background: rgba(0,0,0,0.5); backdrop-filter: blur(4px); animation: nc-overlay-in 0.2s ease; }
  @keyframes nc-overlay-in { from { opacity: 0; } to { opacity: 1; } }

  .nc-panel {
    position: fixed; bottom: 0; left: 0; right: 0; z-index: 420;
    background: #0f0f0f; border-top: 1px solid #1e1e1e;
    border-radius: 22px 22px 0 0;
    max-height: 82vh; display: flex; flex-direction: column;
    animation: nc-panel-up 0.26s cubic-bezier(0.16,1,0.3,1);
  }
  @media (min-width: 640px) {
    .nc-panel { right: 20px; left: auto; bottom: 88px; width: 380px; border-radius: 20px; max-height: 580px; border: 1px solid #1e1e1e; animation: nc-panel-fade 0.22s ease; }
  }
  @keyframes nc-panel-up   { from { transform: translateY(100%); } to { transform: translateY(0); } }
  @keyframes nc-panel-fade { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }

  .nc-header {
    flex-shrink: 0; padding: 16px 18px 12px;
    border-bottom: 1px solid #1a1a1a;
    display: flex; align-items: center; gap: 10px;
  }
  .nc-header-icon { width: 36px; height: 36px; border-radius: 10px; background: linear-gradient(135deg,#27ae60,#1e8449); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .nc-header-title { font-family: 'Familjen Grotesk', sans-serif; font-size: 14px; font-weight: 800; color: #f0f0f0; }
  .nc-header-sub { font-size: 10px; color: #555; font-family: 'DM Mono', monospace; }
  .nc-close-btn { width: 28px; height: 28px; border-radius: 8px; background: #1a1a1a; border: 1px solid #2a2a2a; color: #666; cursor: pointer; display: flex; align-items: center; justify-content: center; margin-left: auto; transition: color 0.15s; }
  .nc-close-btn:hover { color: #e0e0e0; }

  /* Messages */
  .nc-messages { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 10px; scrollbar-width: thin; scrollbar-color: #2a2a2a transparent; }
  .nc-messages::-webkit-scrollbar { width: 3px; }
  .nc-messages::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 3px; }

  .nc-msg { display: flex; gap: 8px; align-items: flex-end; animation: nc-msg-in 0.18s ease; }
  @keyframes nc-msg-in { from { opacity:0; transform: translateY(6px); } to { opacity:1; transform: translateY(0); } }
  .nc-msg.user { flex-direction: row-reverse; }

  .nc-msg-avatar { width: 26px; height: 26px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 13px; }
  .nc-msg-avatar.bot  { background: linear-gradient(135deg,#27ae60,#1e8449); }
  .nc-msg-avatar.user { background: #1e1e1e; border: 1px solid #2a2a2a; }

  .nc-bubble { max-width: 82%; padding: 10px 13px; border-radius: 14px; font-family: 'DM Sans', sans-serif; font-size: 13px; line-height: 1.55; }
  .nc-bubble.bot  { background: #181818; border: 1px solid #222; color: #e0e0e0; border-radius: 14px 14px 14px 4px; }
  .nc-bubble.user { background: #27ae60; color: #fff; border-radius: 14px 14px 4px 14px; }

  .nc-typing { display: flex; gap: 4px; padding: 4px 2px; }
  .nc-dot { width: 6px; height: 6px; border-radius: 50%; background: #555; animation: nc-bounce 1.2s ease infinite; }
  .nc-dot:nth-child(2) { animation-delay: 0.2s; }
  .nc-dot:nth-child(3) { animation-delay: 0.4s; }
  @keyframes nc-bounce { 0%,60%,100% { transform: translateY(0); } 30% { transform: translateY(-6px); } }

  /* Chips */
  .nc-chips { flex-shrink: 0; padding: 10px 14px 0; display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; }
  .nc-chips::-webkit-scrollbar { display: none; }
  .nc-chip { flex-shrink: 0; padding: 6px 12px; background: #141414; border: 1px solid #252525; border-radius: 20px; color: #aaa; font-size: 11px; font-weight: 600; font-family: 'DM Sans', sans-serif; cursor: pointer; transition: all 0.15s; white-space: nowrap; }
  .nc-chip:hover { border-color: #27ae60; color: #27ae60; background: #0d1f14; }

  /* Input */
  .nc-input-row { flex-shrink: 0; padding: 10px 14px 16px; display: flex; gap: 8px; align-items: flex-end; border-top: 1px solid #181818; margin-top: 8px; }
  .nc-input { flex: 1; background: #141414; border: 1px solid #222; border-radius: 12px; padding: 10px 13px; color: #e0e0e0; font-family: 'DM Sans', sans-serif; font-size: 13px; outline: none; resize: none; max-height: 100px; transition: border-color 0.15s; scrollbar-width: thin; }
  .nc-input:focus { border-color: #27ae60; }
  .nc-input::placeholder { color: #444; }
  .nc-send-btn { width: 38px; height: 38px; border-radius: 10px; background: #27ae60; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: background 0.15s; }
  .nc-send-btn:hover:not(:disabled) { background: #1e9652; }
  .nc-send-btn:disabled { background: #1a3a28; cursor: not-allowed; }
`;

export default function NutritionChatbot() {
  const { isOpen, toggleChat, closeChat, messages, isTyping, sendMessage, pendingTip, dismissTip } = useChat();
  const navigate = useNavigate();
  const [input, setInput]   = useState("");
  const messagesEndRef       = useRef(null);
  const inputRef             = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 300);
  }, [isOpen]);

  const handleSend = () => {
    const text = input.trim();
    if (!text || isTyping) return;
    setInput("");
    sendMessage(text, navigate);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleChip = (chip) => {
    if (isTyping) return;
    sendMessage(chip, navigate);
  };

  const fmtTime = (ts) => {
    if (!ts) return "";
    return new Date(ts).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <>
      <style>{chatStyles}</style>

      {/* Auto-tip toast */}
      {pendingTip && (
        <div className="nc-tip-toast">
          <div className="nc-tip-icon">🤖</div>
          <div className="nc-tip-body">
            <div className="nc-tip-label">AI Nutrition Coach</div>
            <div className="nc-tip-food">{pendingTip.foodName}</div>
            <div className="nc-tip-text">{pendingTip.tip}</div>
          </div>
          <button className="nc-tip-close" onClick={dismissTip}>
            <svg width={9} height={9} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      )}

      {/* Chat panel overlay (mobile) */}
      {isOpen && (
        <div className="nc-overlay" onClick={closeChat} />
      )}

      {/* Chat panel */}
      {isOpen && (
        <div className="nc-panel" onClick={e => e.stopPropagation()}>
          {/* Header */}
          <div className="nc-header">
            <div className="nc-header-icon">
              <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round">
                <path d="M12 2a10 10 0 1 0 10 10"/>
                <path d="M22 12A10 10 0 0 0 12 2"/>
                <circle cx="12" cy="12" r="3"/>
                <path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>
              </svg>
            </div>
            <div>
              <div className="nc-header-title">AI Nutrition Coach</div>
              <div className="nc-header-sub">Powered by Gemini · Your data stays private</div>
            </div>
            <button className="nc-close-btn" onClick={closeChat}>
              <svg width={10} height={10} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div className="nc-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`nc-msg ${msg.role}`}>
                <div className={`nc-msg-avatar ${msg.role}`}>
                  {msg.role === "bot" ? "🤖" : "👤"}
                </div>
                <div className={`nc-bubble ${msg.role}`} style={msg.isLog ? { borderColor: "rgba(39,174,96,0.4)", background: "#0d1f14" } : {}}>
                  {/* Render **bold** markdown simply */}
                  <span dangerouslySetInnerHTML={{
                    __html: msg.text
                      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
                      .replace(/\n/g, "<br/>")
                  }} />
                  <div style={{ fontSize: 9, marginTop: 4, opacity: 0.5, textAlign: msg.role === "user" ? "right" : "left", fontFamily: "'DM Mono', monospace" }}>
                    {fmtTime(msg.timestamp)}
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="nc-msg">
                <div className="nc-msg-avatar bot">🤖</div>
                <div className="nc-bubble bot">
                  <div className="nc-typing">
                    <span className="nc-dot"/><span className="nc-dot"/><span className="nc-dot"/>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick chips */}
          <div className="nc-chips">
            {QUICK_CHIPS.map(chip => (
              <button key={chip} className="nc-chip" onClick={() => handleChip(chip)} disabled={isTyping}>
                {chip}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="nc-input-row">
            <textarea
              ref={inputRef}
              className="nc-input"
              rows={1}
              placeholder="Ask about your nutrition…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isTyping}
            />
            <button className="nc-send-btn" onClick={handleSend} disabled={!input.trim() || isTyping}>
              <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Floating action button */}
      <button className={`nc-fab ${isOpen ? "open" : ""}`} onClick={toggleChat} title="AI Nutrition Coach">
        {isOpen ? (
          <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.5} strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        ) : (
          <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
        )}
        {pendingTip && !isOpen && <span className="nc-badge" />}
      </button>
    </>
  );
}
