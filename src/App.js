import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `You are AIVON, an intelligent AI-powered Student Academic Advisor.`;

const WELCOME_MSG = () => ({
  id: `m_${Date.now()}_${Math.random()}`,
  role: "assistant",
  content: "Hello! I'm **AIVON**, your AI-powered Academic Advisor. 🎓\n\nI can help you with:\n• Course recommendations & planning\n• Academic policy questions\n• Appointment scheduling\n• Career guidance\n\nHow can I assist you today?",
  sentiment: "positive",
  time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
});

const COURSES = [
  { code: "CS101", name: "Intro to Programming", credits: 3, dept: "Computer Science", difficulty: "Beginner" },
  { code: "CS201", name: "Data Structures", credits: 3, dept: "Computer Science", difficulty: "Intermediate" },
  { code: "CS301", name: "Algorithms", credits: 3, dept: "Computer Science", difficulty: "Advanced" },
  { code: "MATH101", name: "Calculus I", credits: 4, dept: "Mathematics", difficulty: "Beginner" },
  { code: "MATH201", name: "Linear Algebra", credits: 3, dept: "Mathematics", difficulty: "Intermediate" },
  { code: "AI401", name: "Machine Learning", credits: 3, dept: "AI/ML", difficulty: "Advanced" },
  { code: "DB301", name: "Database Systems", credits: 3, dept: "Computer Science", difficulty: "Intermediate" },
  { code: "WEB201", name: "Web Development", credits: 3, dept: "Computer Science", difficulty: "Intermediate" },
];

const ANALYTICS_DATA = {
  interactions: [42, 58, 73, 61, 89, 95, 78],
  labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  sentiments: { positive: 68, neutral: 22, negative: 10 },
  topTopics: [
    { topic: "Course Planning", count: 142 },
    { topic: "GPA Queries", count: 98 },
    { topic: "Appointments", count: 76 },
    { topic: "Policy Questions", count: 54 },
    { topic: "Career Advice", count: 43 },
  ],
  totalStudents: 347,
  avgSatisfaction: 4.6,
  resolvedQueries: 891,
};

// ── Rule-based AI reply (no API needed) ──────────────────────────────────────
function getAIReply(input) {
  const t = input.toLowerCase();

  if (t.includes("ai") || t.includes("machine learning") || t.includes("artificial intelligence")) {
    return `Great choice! If you're interested in **Artificial Intelligence**, I recommend these courses:\n\n• **CS101 – Intro to Programming** (prerequisite)\n• **MATH201 – Linear Algebra** (essential for AI/ML)\n• **CS201 – Data Structures** (core CS foundation)\n• **AI401 – Machine Learning** (main AI course)\n\nThese build the mathematical and programming foundation needed for careers like **Machine Learning Engineer** or **Data Scientist**. Would you like a full semester-by-semester plan?`;
  }

  if (t.includes("gpa") || t.includes("grade") || t.includes("standing")) {
    return `Here's a quick overview of **GPA policies**:\n\n• **Minimum GPA** to stay in good standing: **2.0**\n• **Academic Probation** is triggered below 2.0\n• **Dean's List**: 3.5+ GPA with at least 12 credit hours\n• Grading scale: A (4.0) · B (3.0) · C (2.0) · D (1.0) · F (0.0)\n\nWould you like tips on improving your GPA or planning your courses strategically?`;
  }

  if (t.includes("semester") || t.includes("plan") || t.includes("schedule") || t.includes("credit")) {
    return `Here's a sample **semester plan** for Computer Science students:\n\n**Semester 1 (15 credits)**\n• CS101 – Intro to Programming (3 cr)\n• MATH101 – Calculus I (4 cr)\n• WEB201 – Web Development (3 cr)\n• General Education elective (3 cr)\n• Free elective (2 cr)\n\n**Notes:**\n• Full-time load: **12–18 credit hours**\n• Overload (21 cr max) requires advisor permission\n• Withdrawal deadline: **10th week** of semester\n\nWant me to build a plan tailored to your major or career goals?`;
  }

  if (t.includes("appointment") || t.includes("book") || t.includes("meet") || t.includes("advisor")) {
    return `To book an appointment with your academic advisor:\n\n1. Click the **📅 Book** tab at the top\n2. Fill in your **name**, preferred **date & time**, and **reason**\n3. Click **Confirm Appointment**\n\nYour advisor can help with course registration, academic planning, GPA concerns, and graduation requirements. Would you like help preparing questions for your meeting?`;
  }

  if (t.includes("course") || t.includes("class") || t.includes("subject") || t.includes("cs101") || t.includes("math") || t.includes("web") || t.includes("database")) {
    return `Here are some **available courses** you might be interested in:\n\n• **CS101** – Intro to Programming *(Beginner, 3 credits)*\n• **CS201** – Data Structures *(Intermediate, 3 credits)*\n• **CS301** – Algorithms *(Advanced, 3 credits)*\n• **MATH101** – Calculus I *(Beginner, 4 credits)*\n• **WEB201** – Web Development *(Intermediate, 3 credits)*\n• **AI401** – Machine Learning *(Advanced, 3 credits)*\n• **DB301** – Database Systems *(Intermediate, 3 credits)*\n\nYou can browse all courses in the **📚 Courses** tab. Which area interests you most?`;
  }

  if (t.includes("career") || t.includes("job") || t.includes("work") || t.includes("engineer") || t.includes("developer")) {
    return `Great question about **career paths**! Here's how courses connect to careers:\n\n**Software Engineer** → CS101 → CS201 → CS301 → WEB201\n**Data Scientist / ML Engineer** → MATH101 → MATH201 → AI401\n**Full Stack Developer** → CS101 → WEB201 → DB301\n**Database Administrator** → CS101 → DB301\n\nWould you like a detailed roadmap for a specific career? Just let me know your interests!`;
  }

  if (t.includes("withdraw") || t.includes("drop") || t.includes("policy") || t.includes("probation")) {
    return `Here are key **academic policies** to know:\n\n• **Withdrawal deadline**: 10th week of the semester\n• **Academic Probation**: triggered when GPA falls below 2.0\n• **Full-time status**: 12+ credit hours per semester\n• **Maximum overload**: 21 credit hours (requires permission)\n• **Dean's List**: 3.5+ GPA with 12+ credits\n\nFor official policy documents, contact the Registrar's Office. Is there a specific policy you'd like to know more about?`;
  }

  if (t.includes("hello") || t.includes("hi") || t.includes("hey") || t.includes("good morning") || t.includes("good afternoon")) {
    return `Hello! 👋 Welcome to **AIVON Academic Advisor**!\n\nI'm here to help you succeed academically. Here's what I can assist with:\n\n• 📚 **Course recommendations** based on your goals\n• 🗓️ **Semester planning** & credit management\n• 📊 **GPA policies** & academic standing\n• 📅 **Appointment booking** with your advisor\n• 💼 **Career path** guidance\n\nWhat would you like to explore today?`;
  }

  if (t.includes("thank") || t.includes("thanks") || t.includes("great") || t.includes("helpful")) {
    return `You're very welcome! 😊 I'm glad I could help.\n\nFeel free to ask me anything else about your academics — course planning, GPA, policies, appointments, or career guidance. Good luck with your studies! 🎓`;
  }

  // Default fallback
  return `Thanks for your question! I can help you with the following academic topics:\n\n• 📚 **Course recommendations** – *Try: "What courses for AI?"*\n• 🗓️ **Semester planning** – *Try: "Help me plan my semester"*\n• 📊 **GPA & policies** – *Try: "What is the GPA requirement?"*\n• 📅 **Appointments** – *Try: "How do I book an appointment?"*\n• 💼 **Career guidance** – *Try: "What jobs can I get with CS?"*\n\nCould you rephrase your question or pick one of the topics above?`;
}

// ─────────────────────────────────────────────────────────────────────────────

function analyzeSentiment(text) {
  const positive = ["thanks","great","helpful","good","excellent","awesome","perfect","love","appreciate","wonderful"];
  const negative = ["bad","terrible","useless","wrong","hate","awful","poor","confused","frustrated","unclear"];
  const lower = text.toLowerCase();
  const pos = positive.filter(w => lower.includes(w)).length;
  const neg = negative.filter(w => lower.includes(w)).length;
  if (pos > neg) return "positive";
  if (neg > pos) return "negative";
  return "neutral";
}

const sentimentEmoji = { positive: "😊", neutral: "😐", negative: "😟" };
const sentimentColor = { positive: "#00e5a0", neutral: "#7eb8f7", negative: "#ff6b8a" };
const diffColor = { Beginner: "#00e5a0", Intermediate: "#f7b731", Advanced: "#ff6b8a" };

function MiniBar({ value, max, color }) {
  return (
    <div style={{ background: "#0d1f3c", borderRadius: 4, height: 8, width: "100%", overflow: "hidden" }}>
      <div style={{ width: `${(value / max) * 100}%`, background: color, height: "100%", borderRadius: 4, transition: "width 1s ease" }} />
    </div>
  );
}

function Sparkline({ data, labels }) {
  const max = Math.max(...data), min = Math.min(...data);
  const h = 60, w = "100%";
  const svgW = 300;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * (svgW - 20) + 10;
    const y = h - 10 - ((v - min) / (max - min + 1)) * (h - 20);
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg width="100%" viewBox={`0 0 ${svgW} ${h}`} style={{ overflow: "visible" }}>
      <polyline points={pts} fill="none" stroke="#00c8ff" strokeWidth="2" strokeLinejoin="round" />
      {data.map((v, i) => {
        const x = (i / (data.length - 1)) * (svgW - 20) + 10;
        const y = h - 10 - ((v - min) / (max - min + 1)) * (h - 20);
        return (
          <g key={i}>
            <circle cx={x} cy={y} r="4" fill="#00c8ff" />
            <text x={x} y={h - 2} textAnchor="middle" fill="#4a7fa5" fontSize="10" fontFamily="monospace">{labels[i]}</text>
          </g>
        );
      })}
    </svg>
  );
}

function groupChats(chats) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayMs = today.getTime();
  const yestMs = todayMs - 86400000;
  const weekMs = todayMs - 7 * 86400000;
  const groups = [
    { label: "Today", items: [] },
    { label: "Yesterday", items: [] },
    { label: "Previous 7 Days", items: [] },
    { label: "Older", items: [] },
  ];
  [...chats].sort((a, b) => b.createdAt - a.createdAt).forEach(c => {
    if (c.createdAt >= todayMs) groups[0].items.push(c);
    else if (c.createdAt >= yestMs) groups[1].items.push(c);
    else if (c.createdAt >= weekMs) groups[2].items.push(c);
    else groups[3].items.push(c);
  });
  return groups;
}

let ctr = 0;
const mkId = () => `id_${Date.now()}_${ctr++}`;

export default function App() {
  const firstChat = { id: mkId(), title: "New Chat", messages: [WELCOME_MSG()], createdAt: Date.now() };
  const [chats, setChats] = useState([firstChat]);
  const [activeId, setActiveId] = useState(firstChat.id);
  const [tab, setTab] = useState("chat");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [renamingId, setRenamingId] = useState(null);
  const [renameVal, setRenameVal] = useState("");
  const [hovered, setHovered] = useState(null);
  const [appt, setAppt] = useState({ name: "", date: "", time: "", reason: "", booked: false });
  const [courseSrch, setCourseSrch] = useState("");
  const [analyticsIn, setAnalyticsIn] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);
  const renameRef = useRef(null);

  const activeChat = chats.find(c => c.id === activeId) || chats[0];
  const messages = activeChat?.messages || [];

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);
  useEffect(() => { if (tab === "analytics") setTimeout(() => setAnalyticsIn(true), 80); else setAnalyticsIn(false); }, [tab]);
  useEffect(() => { if (renamingId) renameRef.current?.focus(); }, [renamingId]);

  const patchChat = (id, fn) => setChats(prev => prev.map(c => c.id === id ? fn(c) : c));

  const startNewChat = () => {
    const c = { id: mkId(), title: "New Chat", messages: [WELCOME_MSG()], createdAt: Date.now() };
    setChats(prev => [c, ...prev]);
    setActiveId(c.id);
    setTab("chat");
    setInput("");
  };

  const doDelete = (id) => {
    setChats(prev => {
      const next = prev.filter(c => c.id !== id);
      if (next.length === 0) {
        const c = { id: mkId(), title: "New Chat", messages: [WELCOME_MSG()], createdAt: Date.now() };
        setActiveId(c.id);
        return [c];
      }
      if (activeId === id) setActiveId(next[0].id);
      return next;
    });
    setConfirmDelete(null);
  };

// ── send: uses Real API Integration ──
  const send = async () => {
    if (!input.trim() || loading) return;

    const userMsg = {
      id: mkId(),
      role: "user",
      content: input,
      sentiment: analyzeSentiment(input),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const isFirst = messages.filter(m => m.role === "user").length === 0;
    const autoTitle = isFirst ? input.slice(0, 38) + (input.length > 38 ? "…" : "") : null;

    patchChat(activeId, c => ({
      ...c,
      title: autoTitle || c.title,
      messages: [...c.messages, userMsg],
    }));

    const captured = input;
    setInput("");
    setLoading(true);

try {
      const currentChat = chats.find(c => c.id === activeId) || activeChat;

      // 1. Format the history
      const history = currentChat.messages.map(m => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }]
      }));

      // 2. Ask your custom backend for the answer, NOT Google
      const response = await fetch("https://aivon-backend-5ijx.onrender.com/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          history: history,
          captured: captured,
          systemInstruction: SYSTEM_PROMPT + " Keep your answers helpful, academic, and use markdown formatting like bolding and bullet points. Never apologize for being an AI. Only answer questions related to academics, college, scheduling, policies, and careers. If asked about something else, politely decline and steer the conversation back to academics."
        })
      });

      const data = await response.json();

      // 3. Check for errors from the server
      if (!response.ok) throw new Error(data.error);

      // 4. Update UI with the safe reply
      patchChat(activeId, c => ({
        ...c,
        messages: [
          ...c.messages,
          {
            id: mkId(),
            role: "assistant",
            content: data.reply,
            sentiment: analyzeSentiment(data.reply),
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ],
      }));

    } catch (error) {
      console.error("API Error:", error);
      patchChat(activeId, c => ({
        ...c,
        messages: [
          ...c.messages,
          {
            id: mkId(),
            role: "assistant",
            content: "I'm sorry, I'm having trouble connecting to my brain right now. Please check your API key and connection.",
            sentiment: "negative",
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ],
      }));
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  // ── helpers ──
  const renderMsg = (t) =>
    t
      .replace(/\*\*(.*?)\*\*/g, '<strong style="color:#00c8ff">$1</strong>')
      .replace(/•/g, '<span style="color:#00c8ff">•</span>')
      .replace(/\n/g, "<br/>");

  const filteredCourses = COURSES.filter(c =>
    c.name.toLowerCase().includes(courseSrch.toLowerCase()) ||
    c.code.toLowerCase().includes(courseSrch.toLowerCase()) ||
    c.dept.toLowerCase().includes(courseSrch.toLowerCase())
  );

  const groups = groupChats(chats);
  const quickPrompts = ["What courses for AI?", "Plan my semester", "Book an appointment", "GPA requirements?"];

  // ── render ──
  return (
    <div style={{ display: "flex", height: "100vh", background: "#060d1a", fontFamily: "'Courier New', Courier, monospace", color: "#c8e0f4", overflow: "hidden" }}>

      {/* ── SIDEBAR ── */}
      <aside style={{
        width: sidebarOpen ? 256 : 0,
        minWidth: sidebarOpen ? 256 : 0,
        transition: "all 0.28s cubic-bezier(.4,0,.2,1)",
        overflow: "hidden",
        background: "#040b17",
        borderRight: "1px solid rgba(0,200,255,0.08)",
        display: "flex", flexDirection: "column",
        zIndex: 20, flexShrink: 0,
      }}>
        <div style={{ padding: "14px 12px 8px", borderBottom: "1px solid rgba(0,200,255,0.07)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <div style={{ width: 30, height: 30, background: "linear-gradient(135deg,#00c8ff,#0052ff)", borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", color: "#fff", fontSize: 13, boxShadow: "0 0 12px rgba(0,200,255,0.3)", flexShrink: 0 }}>A</div>
            <span style={{ fontSize: 13, fontWeight: "bold", color: "#e0f0ff", letterSpacing: 4, whiteSpace: "nowrap" }}>AIVON</span>
          </div>
          <button onClick={startNewChat} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 7, width: "100%", padding: "9px 0", background: "rgba(0,200,255,0.07)", border: "1px solid rgba(0,200,255,0.2)", borderRadius: 9, color: "#00c8ff", cursor: "pointer", fontSize: 12, letterSpacing: 1, transition: "all 0.18s" }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(0,200,255,0.14)"; e.currentTarget.style.borderColor = "rgba(0,200,255,0.4)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "rgba(0,200,255,0.07)"; e.currentTarget.style.borderColor = "rgba(0,200,255,0.2)"; }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
            NEW CHAT
          </button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "4px 8px 12px", scrollbarWidth: "thin", scrollbarColor: "#1a3a5c transparent" }}>
          {groups.map(({ label, items }) => items.length === 0 ? null : (
            <div key={label}>
              <div style={{ fontSize: 10, color: "#253a52", letterSpacing: 2, padding: "10px 6px 3px", textTransform: "uppercase", fontWeight: "bold" }}>{label}</div>
              {items.map(chat => (
                <div key={chat.id}
                  onMouseEnter={() => setHovered(chat.id)}
                  onMouseLeave={() => setHovered(null)}
                  style={{ display: "flex", alignItems: "center", borderRadius: 7, marginBottom: 1, background: activeId === chat.id ? "rgba(0,200,255,0.09)" : hovered === chat.id ? "rgba(255,255,255,0.025)" : "transparent", border: activeId === chat.id ? "1px solid rgba(0,200,255,0.18)" : "1px solid transparent", transition: "all 0.13s", minHeight: 36 }}>
                  {renamingId === chat.id ? (
                    <input ref={renameRef} value={renameVal} onChange={e => setRenameVal(e.target.value)}
                      onBlur={() => { if (renameVal.trim()) patchChat(chat.id, c => ({ ...c, title: renameVal.trim() })); setRenamingId(null); }}
                      onKeyDown={e => { if (e.key === "Enter") { if (renameVal.trim()) patchChat(chat.id, c => ({ ...c, title: renameVal.trim() })); setRenamingId(null); } if (e.key === "Escape") setRenamingId(null); }}
                      style={{ flex: 1, margin: "4px 4px", padding: "5px 8px", background: "#0a1628", border: "1px solid rgba(0,200,255,0.3)", borderRadius: 5, color: "#c8e0f4", fontSize: 12, fontFamily: "monospace", outline: "none" }}
                    />
                  ) : (
                    <button onClick={() => { setActiveId(chat.id); setTab("chat"); }} style={{ flex: 1, background: "transparent", border: "none", color: activeId === chat.id ? "#d4eeff" : "#5a8aaa", cursor: "pointer", fontSize: 12, textAlign: "left", padding: "8px 8px", overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis", fontFamily: "monospace", minWidth: 0 }}>
                      <span style={{ opacity: 0.6, marginRight: 5 }}>💬</span>{chat.title}
                    </button>
                  )}
                  {hovered === chat.id && renamingId !== chat.id && (
                    <div style={{ display: "flex", gap: 1, paddingRight: 5, flexShrink: 0 }}>
                      <button title="Rename" onClick={e => { e.stopPropagation(); setRenamingId(chat.id); setRenameVal(chat.title); }} style={{ background: "transparent", border: "none", color: "#3a6a8a", cursor: "pointer", padding: "3px 5px", borderRadius: 4, lineHeight: 1, transition: "color 0.15s" }}
                        onMouseEnter={e => e.currentTarget.style.color = "#00c8ff"}
                        onMouseLeave={e => e.currentTarget.style.color = "#3a6a8a"}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                      </button>
                      <button title="Delete" onClick={e => { e.stopPropagation(); setConfirmDelete(chat.id); }} style={{ background: "transparent", border: "none", color: "#3a6a8a", cursor: "pointer", padding: "3px 5px", borderRadius: 4, lineHeight: 1, transition: "color 0.15s" }}
                        onMouseEnter={e => e.currentTarget.style.color = "#ff6b8a"}
                        onMouseLeave={e => e.currentTarget.style.color = "#3a6a8a"}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" /></svg>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>

        <div style={{ padding: "8px 14px", borderTop: "1px solid rgba(0,200,255,0.06)", fontSize: 10, color: "#1e3850", letterSpacing: 2 }}>
          {chats.length} CHAT{chats.length !== 1 ? "S" : ""}
        </div>
      </aside>

      {/* ── DELETE MODAL ── */}
      {confirmDelete && (
        <div style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(0,0,0,0.72)", display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => setConfirmDelete(null)}>
          <div onClick={e => e.stopPropagation()} style={{ background: "#0a1628", border: "1px solid rgba(255,107,138,0.25)", borderRadius: 14, padding: "30px 34px", maxWidth: 310, width: "90%", boxShadow: "0 0 50px rgba(255,107,138,0.08)", textAlign: "center" }}>
            <div style={{ fontSize: 36, marginBottom: 10 }}>🗑️</div>
            <div style={{ fontSize: 15, color: "#fff", fontWeight: "bold", marginBottom: 6 }}>Delete conversation?</div>
            <div style={{ fontSize: 12, color: "#3a6080", marginBottom: 22, lineHeight: 1.6 }}>
              "{chats.find(c => c.id === confirmDelete)?.title}" will be permanently removed.
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setConfirmDelete(null)} style={{ flex: 1, padding: "10px", background: "transparent", border: "1px solid rgba(0,200,255,0.18)", borderRadius: 8, color: "#4a7fa5", cursor: "pointer", fontSize: 12, letterSpacing: 1 }}>CANCEL</button>
              <button onClick={() => doDelete(confirmDelete)} style={{ flex: 1, padding: "10px", background: "rgba(255,107,138,0.12)", border: "1px solid rgba(255,107,138,0.35)", borderRadius: 8, color: "#ff6b8a", cursor: "pointer", fontSize: 12, fontWeight: "bold", letterSpacing: 1 }}>DELETE</button>
            </div>
          </div>
        </div>
      )}

      {/* ── MAIN PANEL ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", position: "relative", minWidth: 0 }}>
        <div style={{ position: "absolute", inset: 0, zIndex: 0, backgroundImage: "linear-gradient(rgba(0,200,255,0.022) 1px,transparent 1px),linear-gradient(90deg,rgba(0,200,255,0.022) 1px,transparent 1px)", backgroundSize: "40px 40px", pointerEvents: "none" }} />

        {/* Topbar */}
        <header style={{ position: "relative", zIndex: 10, background: "linear-gradient(90deg,#060d1a,#091629 60%,#0d1f3c)", borderBottom: "1px solid rgba(0,200,255,0.1)", padding: "0 16px", display: "flex", alignItems: "center", height: 56, gap: 12 }}>
          <button onClick={() => setSidebarOpen(s => !s)} style={{ background: "transparent", border: "1px solid rgba(0,200,255,0.12)", borderRadius: 7, color: "#3a6080", cursor: "pointer", padding: "5px 9px", transition: "all 0.18s", flexShrink: 0 }}
            onMouseEnter={e => { e.currentTarget.style.color = "#00c8ff"; e.currentTarget.style.borderColor = "rgba(0,200,255,0.3)"; }}
            onMouseLeave={e => { e.currentTarget.style.color = "#3a6080"; e.currentTarget.style.borderColor = "rgba(0,200,255,0.12)"; }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></svg>
          </button>
          <nav style={{ display: "flex", gap: 3, flex: 1, justifyContent: "center" }}>
            {[{ id: "chat", label: "💬 Chat" }, { id: "courses", label: "📚 Courses" }, { id: "appointments", label: "📅 Book" }, { id: "analytics", label: "📊 Analytics" }].map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} style={{ padding: "5px 13px", background: tab === t.id ? "rgba(0,200,255,0.1)" : "transparent", border: tab === t.id ? "1px solid rgba(0,200,255,0.3)" : "1px solid transparent", borderRadius: 7, color: tab === t.id ? "#00c8ff" : "#3a6080", cursor: "pointer", fontSize: 12, letterSpacing: 1, transition: "all 0.18s", whiteSpace: "nowrap" }}>{t.label}</button>
            ))}
          </nav>
          <div style={{ display: "flex", alignItems: "center", gap: 5, flexShrink: 0 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#00e5a0", boxShadow: "0 0 7px #00e5a0" }} />
            <span style={{ fontSize: 10, color: "#00e5a0", letterSpacing: 2 }}>ONLINE</span>
          </div>
        </header>

        {/* Content area */}
        <div style={{ flex: 1, overflow: "hidden", position: "relative", zIndex: 5 }}>
          <div style={{ height: "100%", overflow: "auto", padding: "16px 24px", boxSizing: "border-box", display: "flex", flexDirection: "column" }}>

            {/* ── CHAT TAB ── */}
            {tab === "chat" && (
              <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 120px)", maxWidth: 820, width: "100%", alignSelf: "center", flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10, paddingBottom: 9, borderBottom: "1px solid rgba(0,200,255,0.07)" }}>
                  <span style={{ fontSize: 12, color: "#3a6080", letterSpacing: 1, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis", maxWidth: "68%" }}>
                    {activeChat?.title}
                  </span>
                  <button onClick={startNewChat} style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 11px", background: "rgba(0,200,255,0.06)", border: "1px solid rgba(0,200,255,0.18)", borderRadius: 7, color: "#00c8ff", cursor: "pointer", fontSize: 11, letterSpacing: 1, flexShrink: 0, transition: "all 0.18s" }}
                    onMouseEnter={e => e.currentTarget.style.background = "rgba(0,200,255,0.12)"}
                    onMouseLeave={e => e.currentTarget.style.background = "rgba(0,200,255,0.06)"}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                    New Chat
                  </button>
                </div>

                <div style={{ flex: 1, overflowY: "auto", paddingRight: 2, scrollbarWidth: "thin", scrollbarColor: "#1a3a5c transparent" }}>
                  {messages.map((msg, i) => (
                    <div key={msg.id || i} style={{ display: "flex", flexDirection: msg.role === "user" ? "row-reverse" : "row", alignItems: "flex-start", gap: 10, marginBottom: 18, animation: "fadeIn 0.25s ease" }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, flexShrink: 0, background: msg.role === "assistant" ? "linear-gradient(135deg,#00c8ff,#0052ff)" : "linear-gradient(135deg,#7b2fff,#ff6b8a)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: "bold", color: "#fff", boxShadow: msg.role === "assistant" ? "0 0 10px rgba(0,200,255,0.22)" : "0 0 10px rgba(123,47,255,0.22)" }}>
                        {msg.role === "assistant" ? "A" : "S"}
                      </div>
                      <div style={{ maxWidth: "75%", display: "flex", flexDirection: "column", alignItems: msg.role === "user" ? "flex-end" : "flex-start" }}>
                        <div style={{ background: msg.role === "assistant" ? "linear-gradient(135deg,#0d1f3c,#0f2545)" : "linear-gradient(135deg,#1a0d3c,#25104a)", border: msg.role === "assistant" ? "1px solid rgba(0,200,255,0.1)" : "1px solid rgba(123,47,255,0.18)", borderRadius: msg.role === "assistant" ? "3px 12px 12px 12px" : "12px 3px 12px 12px", padding: "11px 15px", fontSize: 13, lineHeight: 1.75, color: "#c8e0f4" }}
                          dangerouslySetInnerHTML={{ __html: renderMsg(msg.content) }} />
                        <div style={{ fontSize: 10, color: "#1e3850", marginTop: 3, display: "flex", alignItems: "center", gap: 5 }}>
                          <span>{msg.time}</span>
                          {msg.sentiment && <span style={{ color: sentimentColor[msg.sentiment] }}>{sentimentEmoji[msg.sentiment]}</span>}
                        </div>
                      </div>
                    </div>
                  ))}

                  {loading && (
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg,#00c8ff,#0052ff)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", color: "#fff", fontSize: 12 }}>A</div>
                      <div style={{ background: "#0d1f3c", border: "1px solid rgba(0,200,255,0.1)", borderRadius: "3px 12px 12px 12px", padding: "13px 17px", display: "flex", gap: 6 }}>
                        {[0, 1, 2].map(j => <div key={j} style={{ width: 7, height: 7, borderRadius: "50%", background: "#00c8ff", animation: `bounce 1s ${j * 0.2}s infinite` }} />)}
                      </div>
                    </div>
                  )}
                  <div ref={endRef} />
                </div>

                {messages.filter(m => m.role === "user").length === 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 10 }}>
                    {quickPrompts.map((p, i) => (
                      <button key={i} onClick={() => { setInput(p); inputRef.current?.focus(); }} style={{ padding: "5px 12px", background: "rgba(0,200,255,0.04)", border: "1px solid rgba(0,200,255,0.15)", borderRadius: 20, color: "#4a8faf", cursor: "pointer", fontSize: 12, transition: "all 0.18s" }}
                        onMouseEnter={e => e.currentTarget.style.background = "rgba(0,200,255,0.1)"}
                        onMouseLeave={e => e.currentTarget.style.background = "rgba(0,200,255,0.04)"}>{p}</button>
                    ))}
                  </div>
                )}

                <div style={{ display: "flex", gap: 8, background: "#080f1e", border: "1px solid rgba(0,200,255,0.15)", borderRadius: 12, padding: "7px 7px 7px 15px", marginTop: 4 }}>
                  <input ref={inputRef} value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && !e.shiftKey && send()} placeholder="Ask AIVON anything about your academics..." style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: "#c8e0f4", fontSize: 13, fontFamily: "monospace" }} />
                  <button onClick={send} disabled={loading || !input.trim()} style={{ padding: "8px 18px", background: loading || !input.trim() ? "#0c1a2e" : "linear-gradient(135deg,#00c8ff,#0052ff)", border: "none", borderRadius: 9, color: loading || !input.trim() ? "#1e3850" : "#fff", cursor: loading || !input.trim() ? "not-allowed" : "pointer", fontSize: 12, fontWeight: "bold", letterSpacing: 1, transition: "all 0.18s", boxShadow: !loading && input.trim() ? "0 0 16px rgba(0,200,255,0.22)" : "none" }}>SEND →</button>
                </div>
              </div>
            )}

            {/* ── COURSES TAB ── */}
            {tab === "courses" && (
              <div>
                <h2 style={{ color: "#fff", fontSize: 19, letterSpacing: 3, marginBottom: 3 }}>COURSE CATALOG</h2>
                <p style={{ color: "#3a6080", fontSize: 11, letterSpacing: 1, marginBottom: 16 }}>AI-CURATED RECOMMENDATIONS</p>
                <input value={courseSrch} onChange={e => setCourseSrch(e.target.value)} placeholder="Search by name, code, or department..." style={{ width: "100%", padding: "10px 15px", background: "#080f1e", border: "1px solid rgba(0,200,255,0.18)", borderRadius: 9, color: "#c8e0f4", fontSize: 13, fontFamily: "monospace", outline: "none", marginBottom: 16, boxSizing: "border-box" }} />
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(230px,1fr))", gap: 12 }}>
                  {filteredCourses.map((c, i) => (
                    <div key={i} style={{ background: "linear-gradient(135deg,#0a1628,#0c1e38)", border: "1px solid rgba(0,200,255,0.09)", borderRadius: 11, padding: 15, transition: "all 0.18s" }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(0,200,255,0.32)"}
                      onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(0,200,255,0.09)"}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                        <span style={{ fontSize: 10, color: "#00c8ff", letterSpacing: 2, fontWeight: "bold" }}>{c.code}</span>
                        <span style={{ fontSize: 10, color: diffColor[c.difficulty], border: `1px solid ${diffColor[c.difficulty]}33`, borderRadius: 20, padding: "1px 7px" }}>{c.difficulty}</span>
                      </div>
                      <div style={{ fontSize: 14, color: "#d4eeff", fontWeight: "bold", marginBottom: 2 }}>{c.name}</div>
                      <div style={{ fontSize: 11, color: "#3a6080", marginBottom: 10 }}>{c.dept}</div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 11, color: "#5a8aaa" }}>{c.credits} credits</span>
                        <button onClick={() => { setTab("chat"); setInput(`Tell me about ${c.code} - ${c.name}`); }} style={{ fontSize: 10, color: "#00c8ff", background: "rgba(0,200,255,0.07)", border: "1px solid rgba(0,200,255,0.15)", borderRadius: 5, padding: "3px 9px", cursor: "pointer" }}>Ask AIVON →</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── APPOINTMENTS TAB ── */}
            {tab === "appointments" && (
              <div style={{ maxWidth: 500, margin: "0 auto", width: "100%" }}>
                <h2 style={{ color: "#fff", fontSize: 19, letterSpacing: 3, marginBottom: 3 }}>BOOK APPOINTMENT</h2>
                <p style={{ color: "#3a6080", fontSize: 11, letterSpacing: 1, marginBottom: 20 }}>SCHEDULE AN ADVISOR MEETING</p>
                {appt.booked ? (
                  <div style={{ background: "linear-gradient(135deg,#001810,#00250e)", border: "1px solid rgba(0,229,160,0.25)", borderRadius: 14, padding: "28px", textAlign: "center" }}>
                    <div style={{ fontSize: 40, marginBottom: 10 }}>✅</div>
                    <div style={{ fontSize: 16, color: "#00e5a0", fontWeight: "bold", letterSpacing: 2, marginBottom: 10 }}>CONFIRMED</div>
                    <div style={{ color: "#3a8060", lineHeight: 2.2, fontSize: 13 }}>
                      <div>👤 {appt.name}</div><div>📅 {appt.date}</div><div>⏰ {appt.time}</div><div>📝 {appt.reason}</div>
                    </div>
                    <button onClick={() => setAppt({ name: "", date: "", time: "", reason: "", booked: false })} style={{ marginTop: 16, padding: "8px 20px", background: "rgba(0,229,160,0.1)", border: "1px solid rgba(0,229,160,0.25)", borderRadius: 7, color: "#00e5a0", cursor: "pointer", fontSize: 11, letterSpacing: 1 }}>BOOK ANOTHER</button>
                  </div>
                ) : (
                  <div style={{ background: "linear-gradient(135deg,#0a1628,#0c1e38)", border: "1px solid rgba(0,200,255,0.1)", borderRadius: 14, padding: "24px" }}>
                    {[{ label: "YOUR NAME", key: "name", type: "text", ph: "Full name" }, { label: "DATE", key: "date", type: "date" }, { label: "TIME", key: "time", type: "time" }].map(f => (
                      <div key={f.key} style={{ marginBottom: 16 }}>
                        <label style={{ display: "block", fontSize: 10, color: "#00c8ff", letterSpacing: 2, marginBottom: 6 }}>{f.label}</label>
                        <input type={f.type} value={appt[f.key]} onChange={e => setAppt(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.ph || ""}
                          style={{ width: "100%", padding: "9px 13px", background: "#060d1a", border: "1px solid rgba(0,200,255,0.15)", borderRadius: 7, color: "#c8e0f4", fontSize: 13, fontFamily: "monospace", outline: "none", boxSizing: "border-box", colorScheme: "dark" }} />
                      </div>
                    ))}
                    <div style={{ marginBottom: 20 }}>
                      <label style={{ display: "block", fontSize: 10, color: "#00c8ff", letterSpacing: 2, marginBottom: 6 }}>REASON</label>
                      <select value={appt.reason} onChange={e => setAppt(p => ({ ...p, reason: e.target.value }))} style={{ width: "100%", padding: "9px 13px", background: "#060d1a", border: "1px solid rgba(0,200,255,0.15)", borderRadius: 7, color: appt.reason ? "#c8e0f4" : "#1e3850", fontSize: 13, fontFamily: "monospace", outline: "none", boxSizing: "border-box", colorScheme: "dark" }}>
                        <option value="">Select a reason...</option>
                        <option>Course Registration Help</option><option>Academic Planning</option>
                        <option>GPA / Academic Standing</option><option>Graduation Requirements</option>
                        <option>Transfer Credits</option><option>Career Guidance</option><option>Other</option>
                      </select>
                    </div>
                    <button onClick={() => { if (appt.name && appt.date && appt.time && appt.reason) setAppt(p => ({ ...p, booked: true })); }}
                      disabled={!appt.name || !appt.date || !appt.time || !appt.reason}
                      style={{ width: "100%", padding: 12, background: (appt.name && appt.date && appt.time && appt.reason) ? "linear-gradient(135deg,#00c8ff,#0052ff)" : "#0c1a2e", border: "none", borderRadius: 9, color: (appt.name && appt.date && appt.time && appt.reason) ? "#fff" : "#1e3850", cursor: (appt.name && appt.date && appt.time && appt.reason) ? "pointer" : "not-allowed", fontSize: 12, fontWeight: "bold", letterSpacing: 2, transition: "all 0.2s" }}>
                      CONFIRM APPOINTMENT
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ── ANALYTICS TAB ── */}
            {tab === "analytics" && (
              <div>
                <h2 style={{ color: "#fff", fontSize: 19, letterSpacing: 3, marginBottom: 3 }}>INTERACTION ANALYTICS</h2>
                <p style={{ color: "#3a6080", fontSize: 11, letterSpacing: 1, marginBottom: 18 }}>REAL-TIME STUDENT ENGAGEMENT DASHBOARD</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 12, marginBottom: 16 }}>
                  {[{ label: "TOTAL STUDENTS", value: ANALYTICS_DATA.totalStudents, color: "#00c8ff", icon: "👥" }, { label: "QUERIES RESOLVED", value: ANALYTICS_DATA.resolvedQueries, color: "#00e5a0", icon: "✅" }, { label: "AVG SATISFACTION", value: `${ANALYTICS_DATA.avgSatisfaction}/5`, color: "#f7b731", icon: "⭐" }].map((k, i) => (
                    <div key={i} style={{ background: "linear-gradient(135deg,#0a1628,#0c1e38)", border: `1px solid ${k.color}1a`, borderRadius: 11, padding: 16, opacity: analyticsIn ? 1 : 0, transform: analyticsIn ? "translateY(0)" : "translateY(18px)", transition: `all 0.45s ${i * 0.08}s ease` }}>
                      <div style={{ fontSize: 20, marginBottom: 4 }}>{k.icon}</div>
                      <div style={{ fontSize: 24, fontWeight: "bold", color: k.color, marginBottom: 2 }}>{k.value}</div>
                      <div style={{ fontSize: 9, color: "#3a6080", letterSpacing: 2 }}>{k.label}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 12 }}>
                  <div style={{ background: "linear-gradient(135deg,#0a1628,#0c1e38)", border: "1px solid rgba(0,200,255,0.08)", borderRadius: 11, padding: 16, opacity: analyticsIn ? 1 : 0, transition: "all 0.45s 0.24s ease" }}>
                    <div style={{ fontSize: 10, color: "#00c8ff", letterSpacing: 2, marginBottom: 12 }}>WEEKLY INTERACTIONS</div>
                    <Sparkline data={ANALYTICS_DATA.interactions} labels={ANALYTICS_DATA.labels} />
                  </div>
                  <div style={{ background: "linear-gradient(135deg,#0a1628,#0c1e38)", border: "1px solid rgba(0,200,255,0.08)", borderRadius: 11, padding: 16, opacity: analyticsIn ? 1 : 0, transition: "all 0.45s 0.32s ease" }}>
                    <div style={{ fontSize: 10, color: "#00c8ff", letterSpacing: 2, marginBottom: 12 }}>SENTIMENT ANALYSIS</div>
                    {Object.entries(ANALYTICS_DATA.sentiments).map(([k, v]) => (
                      <div key={k} style={{ marginBottom: 11 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                          <span style={{ fontSize: 11, color: sentimentColor[k], textTransform: "uppercase", letterSpacing: 1 }}>{sentimentEmoji[k]} {k}</span>
                          <span style={{ fontSize: 11, color: "#5a8aaa" }}>{v}%</span>
                        </div>
                        <MiniBar value={v} max={100} color={sentimentColor[k]} />
                      </div>
                    ))}
                  </div>
                  <div style={{ background: "linear-gradient(135deg,#0a1628,#0c1e38)", border: "1px solid rgba(0,200,255,0.08)", borderRadius: 11, padding: 16, gridColumn: "1/-1", opacity: analyticsIn ? 1 : 0, transition: "all 0.45s 0.4s ease" }}>
                    <div style={{ fontSize: 10, color: "#00c8ff", letterSpacing: 2, marginBottom: 12 }}>TOP QUERY TOPICS</div>
                    {ANALYTICS_DATA.topTopics.map((t, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 9 }}>
                        <span style={{ fontSize: 10, color: "#2a4a62", width: 18, textAlign: "right" }}>#{i + 1}</span>
                        <span style={{ fontSize: 12, color: "#b0d0e8", width: 160, flexShrink: 0 }}>{t.topic}</span>
                        <div style={{ flex: 1 }}><MiniBar value={t.count} max={150} color={`hsl(${200 - i * 20},75%,58%)`} /></div>
                        <span style={{ fontSize: 11, color: "#5a8aaa", width: 28 }}>{t.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity:0; transform:translateY(7px); } to { opacity:1; transform:translateY(0); } }
        @keyframes bounce { 0%,80%,100% { transform:translateY(0); opacity:0.35; } 40% { transform:translateY(-6px); opacity:1; } }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #1a3a5c; border-radius: 3px; }
        input[type="date"]::-webkit-calendar-picker-indicator,
        input[type="time"]::-webkit-calendar-picker-indicator { filter: invert(0.45) sepia(1) saturate(5) hue-rotate(175deg); }
      `}</style>
    </div>
  );
};