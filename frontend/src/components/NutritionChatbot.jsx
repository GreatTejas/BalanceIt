import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router";
import { useChat } from "../context/ChatContext";

const QUICK_CHIPS = [
  "What should I eat next?",
  "Am I on track today?",
  "How's my protein?",
  "Suggest a light dinner",
];

const S = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500&display=swap');

  .nc-fab {
    position: fixed; bottom: 90px; right: 20px; z-index: 400;
    width: 42px; height: 42px; border-radius: 50%;
    background: #1a1a1a; border: 1px solid #2a2a2a;
    cursor: pointer; display: flex; align-items: center; justify-content: center;
    color: #888; transition: color 0.15s, border-color 0.15s;
  }
  .nc-fab:hover { color: #e0e0e0; border-color: #3a3a3a; }
  .nc-fab.open  { color: #555; }
  .nc-badge {
    position: absolute; top: -2px; right: -2px;
    width: 8px; height: 8px; border-radius: 50%;
    background: #888; border: 1.5px solid #111;
  }

  .nc-tip-toast {
    position: fixed; top: 70px; left: 50%; transform: translateX(-50%);
    z-index: 450; width: min(90vw, 360px);
    background: #111; border: 1px solid #222;
    border-radius: 8px; padding: 10px 14px;
    font-family: 'Inter', sans-serif; font-size: 12px; color: #aaa;
    display: flex; align-items: flex-start; justify-content: space-between; gap: 10px;
    animation: nc-in 0.2s ease;
  }
  @keyframes nc-in { from { opacity: 0; transform: translateX(-50%) translateY(-6px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
  .nc-tip-close { background: none; border: none; color: #555; cursor: pointer; padding: 0; flex-shrink: 0; }
  .nc-tip-close:hover { color: #aaa; }

  .nc-overlay { position: fixed; inset: 0; z-index: 410; }

  .nc-panel {
    position: fixed; bottom: 0; left: 0; right: 0; z-index: 420;
    background: #111; border-top: 1px solid #1e1e1e;
    border-radius: 16px 16px 0 0;
    max-height: 78vh; display: flex; flex-direction: column;
    font-family: 'Inter', sans-serif;
    animation: nc-up 0.22s ease;
  }
  @media (min-width: 640px) {
    .nc-panel {
      right: 20px; left: auto; bottom: 82px;
      width: 360px; border-radius: 12px; max-height: 520px;
      border: 1px solid #1e1e1e;
      animation: nc-fade 0.18s ease;
    }
  }
  @keyframes nc-up   { from { transform: translateY(100%); } to { transform: translateY(0); } }
  @keyframes nc-fade { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

  .nc-header {
    flex-shrink: 0; padding: 12px 16px;
    border-bottom: 1px solid #1e1e1e;
    display: flex; align-items: center; justify-content: space-between;
  }
  .nc-title { font-size: 13px; font-weight: 500; color: #c0c0c0; }
  .nc-close {
    background: none; border: none; color: #555;
    cursor: pointer; padding: 2px; display: flex;
    border-radius: 4px; transition: color 0.15s;
  }
  .nc-close:hover { color: #aaa; }

  .nc-messages {
    flex: 1; overflow-y: auto; padding: 16px;
    display: flex; flex-direction: column; gap: 16px;
    scrollbar-width: thin; scrollbar-color: #222 transparent;
  }
  .nc-messages::-webkit-scrollbar { width: 3px; }
  .nc-messages::-webkit-scrollbar-thumb { background: #222; }

  .nc-msg { display: flex; flex-direction: column; gap: 2px; max-width: 90%; animation: nc-msg-in 0.14s ease; }
  @keyframes nc-msg-in { from { opacity: 0; } to { opacity: 1; } }
  .nc-msg.bot  { align-self: flex-start; }
  .nc-msg.user { align-self: flex-end; }

  .nc-bubble {
    font-size: 13px; line-height: 1.65; padding: 9px 12px; border-radius: 10px;
    word-break: break-word; overflow-wrap: break-word; white-space: pre-wrap;
  }
  .nc-bubble.bot  { background: #1a1a1a; color: #c8c8c8; border-radius: 2px 10px 10px 10px; }
  .nc-bubble.user { background: #222; color: #e0e0e0; border-radius: 10px 2px 10px 10px; }

  .nc-time { font-size: 9px; color: #444; }
  .nc-msg.user .nc-time { text-align: right; }

  .nc-typing { display: flex; gap: 4px; align-items: center; padding: 2px 0; }
  .nc-dot { width: 4px; height: 4px; border-radius: 50%; background: #555; animation: nc-blink 1.2s infinite ease-in-out; }
  .nc-dot:nth-child(2) { animation-delay: 0.2s; }
  .nc-dot:nth-child(3) { animation-delay: 0.4s; }
  @keyframes nc-blink { 0%,100% { opacity: 0.3; } 50% { opacity: 1; } }

  .nc-chips {
    flex-shrink: 0; padding: 8px 14px 4px;
    display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none;
  }
  .nc-chips::-webkit-scrollbar { display: none; }
  .nc-chip {
    flex-shrink: 0; padding: 4px 10px;
    background: #161616; border: 1px solid #252525;
    border-radius: 20px; color: #666;
    font-size: 11px; font-family: 'Inter', sans-serif;
    cursor: pointer; transition: color 0.15s, border-color 0.15s; white-space: nowrap;
  }
  .nc-chip:hover { color: #aaa; border-color: #333; }

  .nc-input-row {
    flex-shrink: 0; padding: 8px 12px 14px;
    display: flex; gap: 8px; align-items: center;
    border-top: 1px solid #1a1a1a; margin-top: 4px;
  }
  .nc-input {
    flex: 1; background: #161616; border: 1px solid #252525;
    border-radius: 8px; padding: 8px 12px;
    color: #d0d0d0; font-family: 'Inter', sans-serif; font-size: 13px;
    outline: none; transition: border-color 0.15s;
  }
  .nc-input:focus { border-color: #333; }
  .nc-input::placeholder { color: #3a3a3a; }
  .nc-send {
    width: 30px; height: 30px; border-radius: 6px;
    background: #222; border: 1px solid #2e2e2e;
    color: #888; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0; transition: color 0.15s, background 0.15s;
  }
  .nc-send:hover:not(:disabled) { color: #d0d0d0; background: #2a2a2a; }
  .nc-send:disabled { opacity: 0.3; cursor: not-allowed; }
`;

export default function NutritionChatbot() {
  const { isOpen, toggleChat, closeChat, messages, isTyping, sendMessage, pendingTip, dismissTip } = useChat();
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isTyping]);
  useEffect(() => { if (isOpen) setTimeout(() => inputRef.current?.focus(), 200); }, [isOpen]);

  const send = () => {
    const t = input.trim();
    if (!t || isTyping) return;
    setInput("");
    sendMessage(t, navigate);
  };

  const onKey = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } };

  const fmtTime = (ts) => ts ? new Date(ts).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }) : "";

  return (
    <>
      <style>{S}</style>

      {/* Tip toast */}
      {pendingTip && (
        <div className="nc-tip-toast">
          <span><strong style={{ color: "#d0d0d0" }}>{pendingTip.foodName}</strong> — {pendingTip.tip}</span>
          <button className="nc-tip-close" onClick={dismissTip}>
            <svg width={10} height={10} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      )}

      {/* Backdrop (mobile) */}
      {isOpen && <div className="nc-overlay" onClick={closeChat} />}

      {/* Chat panel */}
      {isOpen && (
        <div className="nc-panel" onClick={e => e.stopPropagation()}>
          <div className="nc-header">
            <span className="nc-title">AI Assistant</span>
            <button className="nc-close" onClick={closeChat}>
              <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          <div className="nc-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`nc-msg ${msg.role}`}>
                <div className={`nc-bubble ${msg.role}`}>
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
                <div className="nc-bubble bot">
                  <div className="nc-typing">
                    <span className="nc-dot"/><span className="nc-dot"/><span className="nc-dot"/>
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="nc-chips">
            {QUICK_CHIPS.map(c => (
              <button key={c} className="nc-chip" onClick={() => !isTyping && sendMessage(c, navigate)} disabled={isTyping}>{c}</button>
            ))}
          </div>

          <div className="nc-input-row">
            <input
              ref={inputRef}
              className="nc-input"
              type="text"
              placeholder="Message…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={onKey}
              disabled={isTyping}
            />
            <button className="nc-send" onClick={send} disabled={!input.trim() || isTyping}>
              <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* FAB */}
      <button className={`nc-fab ${isOpen ? "open" : ""}`} onClick={toggleChat} title="AI Assistant">
        {isOpen ? (
          <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        ) : (
          <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
        )}
        {pendingTip && !isOpen && <span className="nc-badge" />}
      </button>
    </>
  );
}
