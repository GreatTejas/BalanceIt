import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router";
import { useChat } from "../context/ChatContext";

const QUICK_CHIPS = [
  "What should I eat next?",
  "Am I on track today?",
  "How's my protein?",
  "Suggest a light dinner",
  "Can I eat ice cream?",
];

const chatStyles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600&display=swap');

  /* ── Ultra-Minimalist Floating Action Button ── */
  .nc-fab {
    position: fixed; bottom: 88px; right: 20px; z-index: 400;
    width: 48px; height: 48px; border-radius: 14px;
    background: rgba(18, 18, 18, 0.85);
    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    cursor: pointer; display: flex; align-items: center; justify-content: center;
    color: #e0e0e0;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
    transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .nc-fab:hover {
    transform: scale(1.05);
    border-color: rgba(39, 174, 96, 0.4);
    color: #27ae60;
  }
  .nc-fab.open {
    background: #141414;
    border-color: rgba(255, 255, 255, 0.08);
    color: #888;
  }

  /* Status badge */
  .nc-badge {
    position: absolute; top: -2px; right: -2px;
    width: 9px; height: 9px; border-radius: 50%;
    background: #27ae60;
    box-shadow: 0 0 8px rgba(39, 174, 96, 0.8);
  }

  /* ── Ultra-Minimalist Auto-tip Toast ── */
  .nc-tip-toast {
    position: fixed; top: 76px; left: 50%; transform: translateX(-50%);
    z-index: 450; width: min(90vw, 380px);
    background: rgba(14, 14, 14, 0.92);
    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(39, 174, 96, 0.3);
    border-radius: 12px; padding: 10px 14px;
    display: flex; align-items: flex-start; gap: 10px;
    animation: nc-tip-in 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);
  }
  @keyframes nc-tip-in { from { opacity:0; transform: translateX(-50%) translateY(-8px); } to { opacity:1; transform: translateX(-50%) translateY(0); } }
  .nc-tip-body { flex: 1; min-width: 0; }
  .nc-tip-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 2px; }
  .nc-tip-label { font-size: 9px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: #27ae60; font-family: 'DM Mono', monospace; }
  .nc-tip-food  { font-size: 12px; font-weight: 600; color: #f0f0f0; font-family: 'DM Sans', sans-serif; }
  .nc-tip-text  { font-size: 12px; color: #999; font-family: 'DM Sans', sans-serif; line-height: 1.45; }
  .nc-tip-close { background: none; border: none; color: #555; cursor: pointer; padding: 2px; transition: color 0.15s; }
  .nc-tip-close:hover { color: #ccc; }

  /* ── Ultra-Minimalist Chat Panel ── */
  .nc-overlay {
    position: fixed; inset: 0; z-index: 410;
    background: rgba(0, 0, 0, 0.4);
    backdrop-filter: blur(3px);
    animation: nc-fade 0.18s ease;
  }
  @keyframes nc-fade { from { opacity: 0; } to { opacity: 1; } }

  .nc-panel {
    position: fixed; bottom: 0; left: 0; right: 0; z-index: 420;
    background: rgba(12, 12, 12, 0.96);
    backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 20px 20px 0 0;
    max-height: 80vh; display: flex; flex-direction: column;
    animation: nc-slide-up 0.24s cubic-bezier(0.16, 1, 0.3, 1);
  }
  @media (min-width: 640px) {
    .nc-panel {
      right: 20px; left: auto; bottom: 84px;
      width: 370px; border-radius: 16px; max-height: 540px;
      border: 1px solid rgba(255, 255, 255, 0.08);
      box-shadow: 0 16px 40px rgba(0,0,0,0.6);
      animation: nc-fade-up 0.22s cubic-bezier(0.16, 1, 0.3, 1);
    }
  }
  @keyframes nc-slide-up { from { transform: translateY(100%); } to { transform: translateY(0); } }
  @keyframes nc-fade-up  { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }

  /* Minimalist Header */
  .nc-header {
    flex-shrink: 0; padding: 14px 16px 10px;
    display: flex; align-items: center; justify-content: space-between;
    border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  }
  .nc-header-left { display: flex; align-items: center; gap: 8px; }
  .nc-status-dot { width: 6px; height: 6px; border-radius: 50%; background: #27ae60; }
  .nc-header-title { font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; color: #e0e0e0; letter-spacing: -0.01em; }
  .nc-close-btn {
    background: transparent; border: none; color: #555;
    cursor: pointer; padding: 4px; display: flex; align-items: center; justify-content: center;
    border-radius: 6px; transition: color 0.15s, background 0.15s;
  }
  .nc-close-btn:hover { color: #e0e0e0; background: rgba(255, 255, 255, 0.05); }

  /* Conversation Messages */
  .nc-messages {
    flex: 1; overflow-y: auto; padding: 14px;
    display: flex; flex-direction: column; gap: 12px;
    scrollbar-width: thin; scrollbar-color: rgba(255,255,255,0.08) transparent;
  }
  .nc-messages::-webkit-scrollbar { width: 3px; }
  .nc-messages::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 3px; }

  .nc-msg { display: flex; flex-direction: column; animation: nc-msg-in 0.16s ease; max-width: 86%; }
  @keyframes nc-msg-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
  .nc-msg.bot  { align-self: flex-start; }
  .nc-msg.user { align-self: flex-end; }

  .nc-bubble {
    padding: 9px 13px; border-radius: 12px;
    font-family: 'DM Sans', sans-serif; font-size: 13px; line-height: 1.5;
  }
  .nc-bubble.bot {
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.05);
    color: #d8d8d8;
    border-top-left-radius: 3px;
  }
  .nc-bubble.user {
    background: #27ae60;
    color: #ffffff;
    border-top-right-radius: 3px;
  }
  .nc-bubble.log-confirm {
    background: rgba(39, 174, 96, 0.12);
    border: 1px solid rgba(39, 174, 96, 0.25);
    color: #e0e0e0;
  }

  .nc-time { font-size: 9px; opacity: 0.4; font-family: 'DM Mono', monospace; margin-top: 3px; }
  .nc-msg.bot .nc-time { align-self: flex-start; }
  .nc-msg.user .nc-time { align-self: flex-end; }

  /* Minimalist Typing Indicator */
  .nc-typing { display: flex; gap: 4px; padding: 3px 0; }
  .nc-dot { width: 4px; height: 4px; border-radius: 50%; background: #666; animation: nc-pulse-dot 1.2s infinite ease-in-out; }
  .nc-dot:nth-child(2) { animation-delay: 0.2s; }
  .nc-dot:nth-child(3) { animation-delay: 0.4s; }
  @keyframes nc-pulse-dot { 0%, 100% { opacity: 0.3; transform: scale(1); } 50% { opacity: 1; transform: scale(1.3); } }

  /* Minimalist Suggestion Chips */
  .nc-chips {
    flex-shrink: 0; padding: 8px 12px 2px;
    display: flex; gap: 6px; overflow-x: auto;
    scrollbar-width: none;
  }
  .nc-chips::-webkit-scrollbar { display: none; }
  .nc-chip {
    flex-shrink: 0; padding: 5px 10px;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.07);
    border-radius: 14px; color: #888;
    font-size: 11px; font-weight: 500; font-family: 'DM Sans', sans-serif;
    cursor: pointer; transition: all 0.15s; white-space: nowrap;
  }
  .nc-chip:hover { border-color: rgba(39, 174, 96, 0.5); color: #27ae60; background: rgba(39, 174, 96, 0.08); }

  /* Minimalist Input Bar */
  .nc-input-row {
    flex-shrink: 0; padding: 10px 12px 12px;
    display: flex; gap: 8px; align-items: center;
    border-top: 1px solid rgba(255, 255, 255, 0.04);
    margin-top: 4px;
  }
  .nc-input {
    flex: 1; background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.06);
    border-radius: 10px; padding: 8px 12px;
    color: #e0e0e0; font-family: 'DM Sans', sans-serif; font-size: 13px;
    outline: none; transition: border-color 0.15s;
  }
  .nc-input:focus { border-color: rgba(39, 174, 96, 0.5); }
  .nc-input::placeholder { color: #444; }

  .nc-send-btn {
    width: 32px; height: 32px; border-radius: 8px;
    background: rgba(39, 174, 96, 0.15); border: 1px solid rgba(39, 174, 96, 0.3);
    color: #27ae60; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0; transition: all 0.15s;
  }
  .nc-send-btn:hover:not(:disabled) { background: #27ae60; color: #fff; }
  .nc-send-btn:disabled { opacity: 0.3; cursor: not-allowed; border-color: transparent; }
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
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 250);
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
          <div className="nc-tip-body">
            <div className="nc-tip-header">
              <span className="nc-tip-label">AI Coach</span>
              <button className="nc-tip-close" onClick={dismissTip}>
                <svg width={10} height={10} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
            <div className="nc-tip-food">{pendingTip.foodName}</div>
            <div className="nc-tip-text">{pendingTip.tip}</div>
          </div>
        </div>
      )}

      {/* Mobile Backdrop */}
      {isOpen && <div className="nc-overlay" onClick={closeChat} />}

      {/* Chat panel */}
      {isOpen && (
        <div className="nc-panel" onClick={e => e.stopPropagation()}>
          {/* Header */}
          <div className="nc-header">
            <div className="nc-header-left">
              <span className="nc-status-dot" />
              <span className="nc-header-title">AI Assistant</span>
            </div>
            <button className="nc-close-btn" onClick={closeChat}>
              <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          {/* Messages Stream */}
          <div className="nc-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`nc-msg ${msg.role}`}>
                <div className={`nc-bubble ${msg.role}${msg.isLog ? " log-confirm" : ""}`}>
                  <span dangerouslySetInnerHTML={{
                    __html: msg.text
                      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
                      .replace(/\n/g, "<br/>")
                  }} />
                </div>
                <span className="nc-time">{fmtTime(msg.timestamp)}</span>
              </div>
            ))}

            {isTyping && (
              <div className="nc-msg bot">
                <div className="nc-bubble bot" style={{ padding: "8px 12px" }}>
                  <div className="nc-typing">
                    <span className="nc-dot"/><span className="nc-dot"/><span className="nc-dot"/>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Minimal Chips */}
          <div className="nc-chips">
            {QUICK_CHIPS.map(chip => (
              <button key={chip} className="nc-chip" onClick={() => handleChip(chip)} disabled={isTyping}>
                {chip}
              </button>
            ))}
          </div>

          {/* Minimal Input Bar */}
          <div className="nc-input-row">
            <input
              ref={inputRef}
              className="nc-input"
              type="text"
              placeholder="Ask anything or log food…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isTyping}
            />
            <button className="nc-send-btn" onClick={handleSend} disabled={!input.trim() || isTyping}>
              <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Ultra-Minimalist Floating Button */}
      <button className={`nc-fab ${isOpen ? "open" : ""}`} onClick={toggleChat} title="AI Assistant">
        {isOpen ? (
          <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        ) : (
          <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
        )}
        {pendingTip && !isOpen && <span className="nc-badge" />}
      </button>
    </>
  );
}
