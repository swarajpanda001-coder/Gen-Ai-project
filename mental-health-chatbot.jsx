import { useState, useRef, useEffect } from "react";

const MOODS = [
  { emoji: "😊", label: "Happy", color: "#FFD93D" },
  { emoji: "😔", label: "Sad", color: "#6C9BCF" },
  { emoji: "😰", label: "Anxious", color: "#FF8C42" },
  { emoji: "😤", label: "Stressed", color: "#FF6B6B" },
  { emoji: "😴", label: "Tired", color: "#9B89C4" },
  { emoji: "😐", label: "Neutral", color: "#A8D8A8" },
];

const systemPrompt = `You are "Aura" — a warm, empathetic mental health companion chatbot for students. 

Your role:
- Detect the user's emotional state from their messages
- Respond with empathy, validation, and gentle support
- Offer practical relaxation tips, breathing exercises, or study break ideas when relevant
- Provide motivational encouragement without being dismissive of their feelings
- Keep responses concise (2-4 sentences) unless they need more support
- At the end of each response, suggest one small actionable tip in a friendly way
- Never diagnose or replace professional help — gently suggest professional support if someone seems in crisis

Tone: Warm, calm, like a caring friend who truly listens. Use gentle, supportive language.`;

export default function MentalHealthChatbot() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hey there 💜 I'm Aura, your mental wellness companion. How are you feeling today? You can share anything — I'm here to listen, no judgment.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedMood, setSelectedMood] = useState(null);
  const [showMoods, setShowMoods] = useState(true);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text) => {
    if (!text.trim() || loading) return;
    
    const userMsg = { role: "user", content: text.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    setShowMoods(false);

    try {
      const apiMessages = newMessages.map(m => ({ role: m.role, content: m.content }));
      
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: systemPrompt,
          messages: apiMessages,
        }),
      });

      const data = await response.json();
      const reply = data.content?.[0]?.text || "I'm here for you. Can you tell me more?";
      
      setMessages(prev => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "I'm having a little trouble connecting right now 💜 But I'm still here. Try again in a moment?",
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleMoodSelect = (mood) => {
    setSelectedMood(mood);
    sendMessage(`I'm feeling ${mood.label.toLowerCase()} right now ${mood.emoji}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #1a0533 0%, #0d1b2a 40%, #1a1035 100%)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "'Georgia', serif",
      padding: "20px",
    }}>
      {/* Ambient blobs */}
      <div style={{
        position: "fixed", top: "-100px", left: "-100px",
        width: "400px", height: "400px",
        background: "radial-gradient(circle, rgba(138,43,226,0.15) 0%, transparent 70%)",
        borderRadius: "50%", pointerEvents: "none",
      }} />
      <div style={{
        position: "fixed", bottom: "-100px", right: "-100px",
        width: "500px", height: "500px",
        background: "radial-gradient(circle, rgba(64,224,208,0.1) 0%, transparent 70%)",
        borderRadius: "50%", pointerEvents: "none",
      }} />

      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "24px" }}>
        <div style={{ fontSize: "48px", marginBottom: "8px", filter: "drop-shadow(0 0 20px rgba(180,130,255,0.6))" }}>🌙</div>
        <h1 style={{
          margin: 0, fontSize: "32px", fontWeight: "normal",
          background: "linear-gradient(135deg, #d4a8ff, #80e8ff)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          letterSpacing: "2px",
        }}>Aura</h1>
        <p style={{ margin: "4px 0 0", color: "rgba(255,255,255,0.4)", fontSize: "13px", fontFamily: "sans-serif", letterSpacing: "3px", textTransform: "uppercase" }}>
          Your Mental Wellness Companion
        </p>
      </div>

      {/* Chat container */}
      <div style={{
        width: "100%", maxWidth: "600px",
        background: "rgba(255,255,255,0.03)",
        borderRadius: "24px",
        border: "1px solid rgba(255,255,255,0.08)",
        backdropFilter: "blur(20px)",
        overflow: "hidden",
        boxShadow: "0 32px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)",
      }}>
        {/* Messages */}
        <div style={{
          height: "420px", overflowY: "auto", padding: "24px",
          scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.1) transparent",
        }}>
          {messages.map((msg, i) => (
            <div key={i} style={{
              display: "flex",
              justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
              marginBottom: "16px",
              animation: "fadeUp 0.3s ease",
            }}>
              {msg.role === "assistant" && (
                <div style={{
                  width: "32px", height: "32px", borderRadius: "50%", flexShrink: 0,
                  background: "linear-gradient(135deg, #9b59b6, #3498db)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "16px", marginRight: "10px", marginTop: "4px",
                  boxShadow: "0 0 12px rgba(155,89,182,0.5)",
                }}>🌙</div>
              )}
              <div style={{
                maxWidth: "80%",
                padding: "12px 16px",
                borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                background: msg.role === "user"
                  ? "linear-gradient(135deg, #7c3aed, #4f46e5)"
                  : "rgba(255,255,255,0.06)",
                border: msg.role === "user" ? "none" : "1px solid rgba(255,255,255,0.08)",
                color: "rgba(255,255,255,0.9)",
                fontSize: "14px",
                lineHeight: "1.6",
                fontFamily: "sans-serif",
                boxShadow: msg.role === "user" ? "0 4px 20px rgba(124,58,237,0.3)" : "none",
              }}>
                {msg.content}
              </div>
            </div>
          ))}
          
          {loading && (
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
              <div style={{
                width: "32px", height: "32px", borderRadius: "50%",
                background: "linear-gradient(135deg, #9b59b6, #3498db)",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px",
              }}>🌙</div>
              <div style={{
                padding: "12px 20px",
                background: "rgba(255,255,255,0.06)",
                borderRadius: "18px 18px 18px 4px",
                border: "1px solid rgba(255,255,255,0.08)",
                display: "flex", gap: "6px", alignItems: "center",
              }}>
                {[0,1,2].map(j => (
                  <div key={j} style={{
                    width: "6px", height: "6px", borderRadius: "50%",
                    background: "rgba(180,130,255,0.7)",
                    animation: `bounce 1.2s ease-in-out ${j*0.2}s infinite`,
                  }} />
                ))}
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Mood selector */}
        {showMoods && (
          <div style={{
            padding: "0 24px 16px",
            borderTop: "1px solid rgba(255,255,255,0.05)",
          }}>
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "11px", fontFamily: "sans-serif", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "12px", marginTop: "16px" }}>
              Quick mood check-in
            </p>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {MOODS.map(mood => (
                <button
                  key={mood.label}
                  onClick={() => handleMoodSelect(mood)}
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "20px",
                    padding: "6px 14px",
                    color: "rgba(255,255,255,0.75)",
                    fontFamily: "sans-serif",
                    fontSize: "13px",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    display: "flex", alignItems: "center", gap: "6px",
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = `${mood.color}22`;
                    e.currentTarget.style.borderColor = `${mood.color}66`;
                    e.currentTarget.style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                    e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  {mood.emoji} {mood.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div style={{
          padding: "16px 20px",
          borderTop: "1px solid rgba(255,255,255,0.05)",
          display: "flex", gap: "12px", alignItems: "flex-end",
          background: "rgba(0,0,0,0.2)",
        }}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Share what's on your mind..."
            rows={1}
            style={{
              flex: 1,
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "16px",
              padding: "12px 16px",
              color: "rgba(255,255,255,0.9)",
              fontFamily: "sans-serif",
              fontSize: "14px",
              resize: "none",
              outline: "none",
              lineHeight: "1.5",
              transition: "border-color 0.2s",
            }}
            onFocus={e => e.target.style.borderColor = "rgba(155,89,182,0.5)"}
            onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || loading}
            style={{
              width: "44px", height: "44px", borderRadius: "50%",
              background: input.trim() && !loading
                ? "linear-gradient(135deg, #7c3aed, #4f46e5)"
                : "rgba(255,255,255,0.05)",
              border: "none", cursor: input.trim() && !loading ? "pointer" : "not-allowed",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "18px", transition: "all 0.2s ease", flexShrink: 0,
              boxShadow: input.trim() && !loading ? "0 4px 20px rgba(124,58,237,0.4)" : "none",
            }}
          >
            ✦
          </button>
        </div>
      </div>

      <p style={{ color: "rgba(255,255,255,0.2)", fontSize: "11px", fontFamily: "sans-serif", marginTop: "16px", textAlign: "center" }}>
        Aura is not a substitute for professional mental health care 💜
      </p>

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-6px); }
        }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }
      `}</style>
    </div>
  );
}
