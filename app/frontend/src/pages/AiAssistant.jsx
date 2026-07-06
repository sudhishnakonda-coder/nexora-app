import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Send, Sparkles, Mic, Paperclip, Plus } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const SUGGESTED = [
  "Summarize today's business.",
  "Predict next month's sales.",
  "What products should I restock?",
  "Generate a marketing email.",
  "Create an invoice.",
];

const newSessionId = () => `ses-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export default function AiAssistant() {
  const [sessions, setSessions] = useState([]);
  const [sessionId, setSessionId] = useState(() => localStorage.getItem("nexora_ai_session") || newSessionId());
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  const loadSessions = () => api.get("/ai/sessions").then((r) => setSessions(r.data));
  const loadHistory = (id) => api.get(`/ai/history/${id}`).then((r) => setMessages(r.data));

  useEffect(() => {
    loadSessions();
    loadHistory(sessionId);
    localStorage.setItem("nexora_ai_session", sessionId);
  }, [sessionId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  const send = async (text) => {
    const msg = (text ?? input).trim();
    if (!msg || sending) return;
    setMessages((m) => [...m, { role: "user", content: msg, ts: new Date().toISOString() }]);
    setInput("");
    setSending(true);
    try {
      const { data } = await api.post("/ai/chat", { session_id: sessionId, message: msg });
      setMessages((m) => [...m, { role: "assistant", content: data.reply, ts: new Date().toISOString() }]);
      loadSessions();
    } catch (e) {
      toast.error("AI request failed");
    } finally {
      setSending(false);
    }
  };

  const startNew = () => {
    const id = newSessionId();
    setSessionId(id);
    setMessages([]);
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-4" data-testid="ai-assistant-page">
      {/* Sidebar chats */}
      <aside className="hidden md:flex flex-col w-72 card-soft !p-0 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">Chats</div>
            <div className="font-display font-semibold text-slate-900 mt-1">Nexora AI</div>
          </div>
          <button onClick={startNew} data-testid="ai-new-chat-btn" className="p-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition"><Plus size={16} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {sessions.length === 0 && <div className="text-xs text-slate-400 p-3">No chats yet</div>}
          {sessions.map((s) => (
            <button
              key={s.id} onClick={() => setSessionId(s.id)}
              data-testid={`ai-session-${s.id}`}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition ${sessionId === s.id ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50"}`}
            >
              <div className="truncate font-medium">{s.title}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">{new Date(s.updated_at).toLocaleString()}</div>
            </button>
          ))}
        </div>
      </aside>

      {/* Chat area */}
      <div className="flex-1 card-soft !p-0 flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center shadow-md">
            <Sparkles size={16} className="text-white" />
          </div>
          <div>
            <div className="font-display font-semibold text-slate-900">Nexora AI Assistant</div>
            <div className="text-xs text-emerald-600 flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Powered by Claude Sonnet 4.5</div>
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-6 space-y-6" data-testid="ai-chat-messages">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center shadow-lg shadow-blue-600/20 mb-5">
                <Sparkles size={26} className="text-white" />
              </div>
              <h2 className="text-2xl font-display font-semibold text-slate-900">How can I help your business today?</h2>
              <p className="text-slate-500 mt-2 max-w-md">Ask about sales trends, inventory, customer insights, or draft communications.</p>
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-xl">
                {SUGGESTED.map((s, i) => (
                  <motion.button
                    key={s}
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                    onClick={() => send(s)}
                    data-testid={`ai-suggested-${i}`}
                    className="text-left text-sm px-4 py-3 bg-white border border-slate-200 rounded-xl hover:border-blue-400 hover:bg-blue-50/40 transition"
                  >
                    {s}
                  </motion.button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m, i) => (
            <motion.div
              key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${m.role === "user" ? "justify-end" : ""}`}
            >
              {m.role === "assistant" && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center shrink-0">
                  <Sparkles size={14} className="text-white" />
                </div>
              )}
              <div className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                m.role === "user"
                  ? "bg-blue-600 text-white rounded-tr-sm"
                  : "bg-slate-50 border border-slate-100 text-slate-800 rounded-tl-sm"
              }`}>
                {m.content}
              </div>
              {m.role === "user" && (
                <Avatar className="w-8 h-8 shrink-0"><AvatarFallback className="text-xs">You</AvatarFallback></Avatar>
              )}
            </motion.div>
          ))}
          {sending && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3" data-testid="ai-typing">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center">
                <Sparkles size={14} className="text-white" />
              </div>
              <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-slate-50 border border-slate-100">
                <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" />
              </div>
            </motion.div>
          )}
        </div>

        <div className="p-4 border-t border-slate-100">
          <div className="flex items-end gap-2 bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition">
            <button data-testid="ai-attach-btn" onClick={() => toast.info("File upload coming soon")} className="p-2 text-slate-400 hover:text-slate-600 transition"><Paperclip size={16} /></button>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
              rows={1}
              placeholder="Ask Nexora AI anything…"
              data-testid="ai-chat-input"
              className="flex-1 resize-none bg-transparent outline-none text-sm py-2 max-h-32"
            />
            <button data-testid="ai-voice-btn" onClick={() => toast.info("Voice input coming soon")} className="p-2 text-slate-400 hover:text-slate-600 transition"><Mic size={16} /></button>
            <button
              onClick={() => send()} disabled={!input.trim() || sending}
              data-testid="ai-send-btn"
              className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 disabled:cursor-not-allowed transition active:scale-95"
            >
              <Send size={16} />
            </button>
          </div>
          <div className="text-[10px] text-slate-400 text-center mt-2">Nexora AI can make mistakes. Verify important information.</div>
        </div>
      </div>
    </div>
  );
}
