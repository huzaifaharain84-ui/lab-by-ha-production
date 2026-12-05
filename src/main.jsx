import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  MessageCircle, Languages, SpellCheck, FileText, PenLine, Code2, Mic,
  Volume2, BookOpen, History, Sparkles, Menu, X, Send, Copy, Trash2,
  ArrowLeft, ChevronRight, Search, Check, Download, Sun, Zap, Bot
} from "lucide-react";
import "./style.css";

const tools = [
  { id: "chat", name: "AI Chat", desc: "Ask anything and get helpful answers.", icon: MessageCircle, color: "blue", placeholder: "Ask me anything..." },
  { id: "translate", name: "Translator", desc: "Translate English, Urdu and more.", icon: Languages, color: "violet", placeholder: "Type or paste text to translate..." },
  { id: "grammar", name: "Grammar Checker", desc: "Fix grammar, spelling and punctuation.", icon: SpellCheck, color: "green", placeholder: "Paste your text here..." },
  { id: "summarize", name: "Text Summarizer", desc: "Turn long text into clear key points.", icon: FileText, color: "orange", placeholder: "Paste the text you want summarized..." },
  { id: "write", name: "Writing Assistant", desc: "Create emails, messages and captions.", icon: PenLine, color: "pink", placeholder: "Tell me what you want to write..." },
  { id: "code", name: "Code Assistant", desc: "Understand code and solve programming problems.", icon: Code2, color: "slate", placeholder: "Describe your coding question..." },
  { id: "voice", name: "Voice to Text", desc: "Speak and convert your words to text.", icon: Mic, color: "red", local: true },
  { id: "speech", name: "Text to Speech", desc: "Listen to text using your device voice.", icon: Volume2, color: "cyan", local: true },
  { id: "dictionary", name: "Dictionary", desc: "Understand English words with Urdu meanings.", icon: BookOpen, color: "yellow", placeholder: "Enter an English word..." }
];

function App() {
  const [active, setActive] = useState("home");
  const [mobileNav, setMobileNav] = useState(false);
  const [input, setInput] = useState("");
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState(() => JSON.parse(localStorage.getItem("ha-history") || "[]"));
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [listening, setListening] = useState(false);
  const [language, setLanguage] = useState("English → Urdu");

  useEffect(() => localStorage.setItem("ha-history", JSON.stringify(history.slice(0, 50))), [history]);

  const currentTool = tools.find(t => t.id === active);
  const filteredTools = useMemo(() => tools.filter(t => t.name.toLowerCase().includes(query.toLowerCase())), [query]);

  function openTool(id) {
    setActive(id); setInput(""); setResult(""); setError(""); setMobileNav(false);
  }

  async function runAI() {
    if (!input.trim() || busy) return;
    setBusy(true); setError(""); setResult("");
    try {
      const [sourceLanguage, targetLanguage] = language.split(" → ");
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tool: active, text: input.trim(), sourceLanguage, targetLanguage })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Request failed.");
      setResult(data.answer || "");
      setHistory(prev => [{ id: Date.now(), tool: currentTool?.name || "AI Chat", prompt: input.trim(), answer: data.answer, date: new Date().toLocaleString() }, ...prev].slice(0, 50));
    } catch (e) {
      setError(e.message || "Could not connect. Check your internet and AI setup.");
    } finally { setBusy(false); }
  }

  function startVoice() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { setError("Voice recognition is not supported in this browser. Try Chrome on Android."); return; }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => { setListening(false); setError("Microphone access or speech recognition failed."); };
    recognition.onresult = e => setInput(prev => (prev ? prev + " " : "") + e.results[0][0].transcript);
    recognition.start();
  }

  function speakText() {
    if (!("speechSynthesis" in window)) { setError("Text to Speech is not supported on this device."); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(input || result);
    utterance.lang = /[\u0600-\u06FF]/.test(input || result) ? "ur-PK" : "en-US";
    window.speechSynthesis.speak(utterance);
  }

  async function copyResult() {
    try { await navigator.clipboard.writeText(result); setCopied(true); setTimeout(() => setCopied(false), 1600); }
    catch { setError("Copy failed. Please select and copy the text manually."); }
  }

  function clearHistory() { setHistory([]); localStorage.removeItem("ha-history"); }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">H<span>&</span>A</div>
          <div><strong>H&A LAB</strong><small>BY H&A PRODUCTION</small></div>
          <button className="icon-btn close-nav" onClick={() => setMobileNav(false)}><X size={19}/></button>
        </div>
        <button className={`nav-link ${active === "home" ? "selected" : ""}`} onClick={() => openTool("home")}><Sparkles size={18}/> Dashboard</button>
        <div className="nav-label">AI WORKSPACE</div>
        {tools.map(t => <button key={t.id} className={`nav-link ${active === t.id ? "selected" : ""}`} onClick={() => openTool(t.id)}><t.icon size={18}/>{t.name}</button>)}
        <div className="sidebar-bottom">
          <button className={`nav-link ${active === "history" ? "selected" : ""}`} onClick={() => openTool("history")}><History size={18}/> History</button>
          <div className="sidebar-note"><div className="note-icon"><Zap size={16}/></div><strong>Your ideas, powered by AI.</strong><span>One simple space for everyday productivity.</span></div>
          <div className="copyright">LAB BY H&A PRODUCTION © 2026</div>
        </div>
      </aside>

      {mobileNav && <div className="scrim" onClick={() => setMobileNav(false)} />}
      <main className="main-area">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setMobileNav(true)}><Menu size={21}/></button>
          <div className="crumb">Workspace <ChevronRight size={14}/> <span>{active === "home" ? "Dashboard" : active === "history" ? "History" : currentTool?.name}</span></div>
          <div className="top-right"><span className="status-dot"/> AI LAB <div className="avatar">H</div></div>
        </header>

        {active === "home" && <section className="content dashboard">
          <div className="welcome-row"><div><div className="eyebrow"><span className="sparkle-dot"/> YOUR AI PRODUCTIVITY SPACE</div><h1>Make ideas happen<span>.</span></h1><p>Welcome to Lab by H&A Production. What would you like to do today?</p></div><div className="welcome-art"><div className="orb orb-one"/><div className="orb orb-two"/><Bot size={62}/><Sparkles className="art-spark" size={22}/></div></div>
          <div className="quick-stats"><div><strong>09</strong><span>Smart tools</span></div><div><strong>01</strong><span>Simple workspace</span></div><div><strong>∞</strong><span>Ideas to explore</span></div></div>
          <div className="section-heading"><div><h2>Explore AI tools</h2><p>Choose a tool and get started.</p></div><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search tools"/></div></div>
          <div className="tool-grid">{filteredTools.map(t => <ToolCard key={t.id} tool={t} onClick={() => openTool(t.id)}/>)}</div>
          <footer className="page-footer">Made with care by <strong>H&A Production</strong><span>© 2026</span></footer>
        </section>}

        {currentTool && <section className="content tool-page">
          <button className="back-link" onClick={() => openTool("home")}><ArrowLeft size={16}/> All tools</button>
          <div className="tool-intro"><div className={`tool-icon ${currentTool.color}`}><currentTool.icon size={25}/></div><div><div className="eyebrow">H&A AI WORKSPACE</div><h1>{currentTool.name}</h1><p>{currentTool.desc}</p></div></div>
          {active === "translate" && <div className="language-row"><label>Translation direction</label><select value={language} onChange={e => setLanguage(e.target.value)}><option>English → Urdu</option><option>Urdu → English</option><option>English → Arabic</option><option>Arabic → English</option><option>English → Punjabi</option><option>Punjabi → English</option></select></div>}
          {active === "voice" ? <div className="voice-panel"><div className={`mic-orb ${listening ? "recording" : ""}`}><Mic size={34}/></div><h2>{listening ? "Listening..." : "Speak naturally"}</h2><p>Tap the button and allow microphone access when your browser asks.</p><button className="primary-btn" onClick={startVoice}><Mic size={17}/>{listening ? "Listening..." : "Start speaking"}</button><textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Your speech will appear here..."/></div>
            : active === "speech" ? <div className="voice-panel"><div className="mic-orb speech-orb"><Volume2 size={34}/></div><h2>Listen to your text</h2><p>Enter English or Urdu text and play it using your device's available voice.</p><textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Type or paste text to hear it..."/><button className="primary-btn" onClick={speakText}><Volume2 size={17}/> Play voice</button><button className="secondary-btn" onClick={() => window.speechSynthesis?.cancel()}>Stop audio</button></div>
            : <div className="workspace-card">
              <div className="input-head"><label>{active === "chat" ? "YOUR MESSAGE" : active === "translate" ? "TEXT TO TRANSLATE" : "YOUR TEXT / INSTRUCTIONS"}</label><span>{input.length.toLocaleString()} / 12,000</span></div>
              <textarea value={input} maxLength={12000} onChange={e => setInput(e.target.value)} placeholder={currentTool.placeholder}/>
              <div className="input-actions"><span> <Sparkles size={14}/> AI-powered assistance</span><button className="primary-btn" disabled={!input.trim() || busy} onClick={runAI}>{busy ? <><span className="spinner"/> Working...</> : <><Send size={16}/> {active === "chat" ? "Send message" : "Generate"}</>}</button></div>
            </div>}
          {error && <div className="error-box">{error}</div>}
          {result && <div className="result-card"><div className="result-head"><div><span className="result-check"><Check size={15}/></span><strong>Result</strong></div><button className="copy-btn" onClick={copyResult}>{copied ? <Check size={15}/> : <Copy size={15}/>} {copied ? "Copied" : "Copy"}</button></div><div className="result-text">{result}</div><div className="result-bottom"><span>Generated by H&A Lab AI</span><button onClick={() => {setInput(result); setResult("");}}>Use as input</button></div></div>}
          <div className="privacy-hint"><span>🔒</span> Your AI requests are sent securely through the configured server. Avoid entering passwords or sensitive personal information.</div>
        </section>}

        {active === "history" && <section className="content history-page"><div className="eyebrow">YOUR WORKSPACE</div><h1>Recent activity</h1><p className="muted">Your recent AI chats and tool results are saved on this device.</p>{history.length ? <><div className="history-actions"><span>{history.length} saved items</span><button className="secondary-btn small" onClick={clearHistory}><Trash2 size={14}/> Clear history</button></div><div className="history-list">{history.map(item => <div className="history-item" key={item.id}><div className="history-item-top"><strong>{item.tool}</strong><time>{item.date}</time></div><p>{item.prompt}</p><button onClick={() => {setActive(tools.find(t => t.name === item.tool)?.id || "chat");setInput(item.prompt);setResult(item.answer);}}>View result <ChevronRight size={14}/></button></div>)}</div></> : <div className="empty-state"><History size={35}/><h3>No activity yet</h3><p>Use any AI tool and your recent work will appear here.</p><button className="primary-btn" onClick={() => openTool("home")}>Explore tools</button></div>}</section>}
      </main>
    </div>
  );
}

function ToolCard({ tool, onClick }) {
  return <button className="tool-card" onClick={onClick}><div className={`tool-icon ${tool.color}`}><tool.icon size={22}/></div><div className="tool-card-copy"><strong>{tool.name}</strong><span>{tool.desc}</span></div><div className="card-arrow"><ChevronRight size={18}/></div></button>;
}

createRoot(document.getElementById("root")).render(<App/>);
