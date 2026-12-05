import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  MessageCircle, Languages, SpellCheck, FileText, PenLine, Code2, Mic,
  Volume2, BookOpen, History, Sparkles, Menu, X, Send, Copy, Trash2,
  ArrowLeft, ChevronRight, Search, Check, Download, Sun, Zap, Bot,
  KeyRound, Eye, EyeOff, ExternalLink, ShieldCheck
} from "lucide-react";
import { PROVIDERS, KEY_TOOLS, FREE_CAPABLE_TOOLS, loadSettings, saveSettings, getKey, listModels, runTool } from "./ai.js";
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
  const [settings, setSettings] = useState(loadSettings);
  const [needKey, setNeedKey] = useState(false);
  const [voiceLang, setVoiceLang] = useState("en-US");
  const hasKey = !!getKey(settings);

  useEffect(() => saveSettings(settings), [settings]);
  useEffect(() => localStorage.setItem("ha-history", JSON.stringify(history.slice(0, 50))), [history]);

  const currentTool = tools.find(t => t.id === active);
  const filteredTools = useMemo(() => tools.filter(t => t.name.toLowerCase().includes(query.toLowerCase())), [query]);

  function openTool(id) {
    setActive(id); setInput(""); setResult(""); setError(""); setNeedKey(false); setMobileNav(false);
  }

  async function runAI() {
    if (!input.trim() || busy) return;
    setError(""); setResult(""); setNeedKey(false);
    const mustUseKey = KEY_TOOLS.includes(active);
    if (mustUseKey && !hasKey) { setNeedKey(true); return; }
    const useAI = mustUseKey || (hasKey && settings.engine !== "free");
    setBusy(true);
    try {
      const [sourceLanguage, targetLanguage] = language.split(" → ");
      const answer = await runTool({ tool: active, text: input.trim(), sourceLanguage, targetLanguage, settings, useAI });
      setResult(answer || "");
      setHistory(prev => [{ id: Date.now(), tool: currentTool?.name || "AI Chat", prompt: input.trim(), answer, date: new Date().toLocaleString() }, ...prev].slice(0, 50));
    } catch (e) {
      if (e.message === "NO_KEY") setNeedKey(true);
      else setError(e instanceof TypeError ? "Could not connect. Check your internet connection and try again." : (e.message || "Something went wrong."));
    } finally { setBusy(false); }
  }

  function startVoice() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { setError("Voice recognition is not supported in this browser. Try Chrome on Android."); return; }
    const recognition = new SpeechRecognition();
    recognition.lang = voiceLang;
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
          <button className={`nav-link ${active === "settings" ? "selected" : ""}`} onClick={() => openTool("settings")}><KeyRound size={18}/> API Key & Settings</button>
          <button className={`nav-link ${active === "history" ? "selected" : ""}`} onClick={() => openTool("history")}><History size={18}/> History</button>
          <div className="sidebar-note"><div className="note-icon"><Zap size={16}/></div><strong>Your ideas, powered by AI.</strong><span>One simple space for everyday productivity.</span></div>
          <div className="copyright">LAB BY H&A PRODUCTION © 2026<br/>DEVELOPED BY HUZAIFAH IFTIKHAR<br/>CEO OF TRINOVA ECOM</div>
        </div>
      </aside>

      {mobileNav && <div className="scrim" onClick={() => setMobileNav(false)} />}
      <main className="main-area">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setMobileNav(true)}><Menu size={21}/></button>
          <div className="crumb">Workspace <ChevronRight size={14}/> <span>{active === "home" ? "Dashboard" : active === "history" ? "History" : active === "settings" ? "Settings" : currentTool?.name}</span></div>
          <div className="top-right"><span className={`status-dot ${hasKey ? "" : "dot-free"}`}/> {hasKey ? PROVIDERS[settings.provider].label.toUpperCase() : "FREE MODE"} <div className="avatar">H</div></div>
        </header>

        {active === "home" && <section className="content dashboard">
          <div className="welcome-row"><div><div className="eyebrow"><span className="sparkle-dot"/> YOUR AI PRODUCTIVITY SPACE</div><h1>Make ideas happen<span>.</span></h1><p>Welcome to Lab by H&A Production. What would you like to do today?</p></div><div className="welcome-art"><div className="orb orb-one"/><div className="orb orb-two"/><Bot size={62}/><Sparkles className="art-spark" size={22}/></div></div>
          <div className="quick-stats"><div><strong>09</strong><span>Smart tools</span></div><div><strong>01</strong><span>Simple workspace</span></div><div><strong>∞</strong><span>Ideas to explore</span></div></div>
          <div className="section-heading"><div><h2>Explore AI tools</h2><p>Choose a tool and get started.</p></div><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search tools"/></div></div>
          <div className="tool-grid">{filteredTools.map(t => <ToolCard key={t.id} tool={t} hasKey={hasKey} onClick={() => openTool(t.id)}/>)}</div>
          <div className="dev-card"><div className="dev-avatar">HI</div><div className="dev-copy"><small>DEVELOPED BY</small><strong>HUZAIFAH IFTIKHAR</strong><span>CEO of TriNova Ecom</span></div><div className="dev-badge"><ShieldCheck size={14}/> Official developer</div></div>
          <footer className="page-footer">Made with care by <strong>H&A Production</strong> · Developed by <strong>Huzaifah Iftikhar</strong>, CEO of TriNova Ecom<span>© 2026</span></footer>
        </section>}

        {currentTool && <section className="content tool-page">
          <button className="back-link" onClick={() => openTool("home")}><ArrowLeft size={16}/> All tools</button>
          <div className="tool-intro"><div className={`tool-icon ${currentTool.color}`}><currentTool.icon size={25}/></div><div><div className="eyebrow">H&A AI WORKSPACE</div><h1>{currentTool.name}</h1><p>{currentTool.desc}</p></div></div>
          {active === "translate" && <div className="language-row"><label>Translation direction</label><select value={language} onChange={e => setLanguage(e.target.value)}><option>English → Urdu</option><option>Urdu → English</option><option>English → Arabic</option><option>Arabic → English</option><option>English → Punjabi</option><option>Punjabi → English</option></select></div>}
          {KEY_TOOLS.includes(active) && !hasKey && <div className="notice-box"><KeyRound size={18}/><div><strong>This tool needs a free API key</strong><span>Get a free key in 1 minute (Gemini or Groq) and paste it in Settings. It stays only on this device.</span></div><button className="primary-btn" onClick={() => openTool("settings")}>Add key</button></div>}
          {FREE_CAPABLE_TOOLS.includes(active) && <div className="engine-row"><span>Engine</span><div className="seg"><button className={!hasKey || settings.engine === "free" ? "on" : ""} onClick={() => setSettings({ ...settings, engine: "free" })}>Free (no key)</button><button disabled={!hasKey} title={hasKey ? "" : "Add an API key in Settings to use AI"} className={hasKey && settings.engine !== "free" ? "on" : ""} onClick={() => setSettings({ ...settings, engine: "ai" })}>AI (your key)</button></div></div>}
          {active === "voice" ? <div className="voice-panel"><div className={`mic-orb ${listening ? "recording" : ""}`}><Mic size={34}/></div><h2>{listening ? "Listening..." : "Speak naturally"}</h2><p>Tap the button and allow microphone access when your browser asks.</p><div className="language-row center"><label>Speaking language</label><select value={voiceLang} onChange={e => setVoiceLang(e.target.value)}><option value="en-US">English</option><option value="ur-PK">Urdu (اردو)</option><option value="ar-SA">Arabic</option><option value="pa-IN">Punjabi</option></select></div><button className="primary-btn" onClick={startVoice}><Mic size={17}/>{listening ? "Listening..." : "Start speaking"}</button><textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Your speech will appear here..."/></div>
            : active === "speech" ? <div className="voice-panel"><div className="mic-orb speech-orb"><Volume2 size={34}/></div><h2>Listen to your text</h2><p>Enter English or Urdu text and play it using your device's available voice.</p><textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Type or paste text to hear it..."/><button className="primary-btn" onClick={speakText}><Volume2 size={17}/> Play voice</button><button className="secondary-btn" onClick={() => window.speechSynthesis?.cancel()}>Stop audio</button></div>
            : <div className="workspace-card">
              <div className="input-head"><label>{active === "chat" ? "YOUR MESSAGE" : active === "translate" ? "TEXT TO TRANSLATE" : "YOUR TEXT / INSTRUCTIONS"}</label><span>{input.length.toLocaleString()} / 12,000</span></div>
              <textarea value={input} maxLength={12000} onChange={e => setInput(e.target.value)} placeholder={currentTool.placeholder}/>
              <div className="input-actions"><span> <Sparkles size={14}/> {KEY_TOOLS.includes(active) || (hasKey && settings.engine !== "free") ? `AI: ${PROVIDERS[settings.provider].label}` : "Free engine — no key needed"}</span><button className="primary-btn" disabled={!input.trim() || busy} onClick={runAI}>{busy ? <><span className="spinner"/> Working...</> : <><Send size={16}/> {active === "chat" ? "Send message" : "Generate"}</>}</button></div>
            </div>}
          {needKey && <div className="error-box">Please add your own API key first. It is free to get. <button className="link-btn" onClick={() => openTool("settings")}>Open Settings</button></div>}
          {error && <div className="error-box">{error}</div>}
          {result && <div className="result-card"><div className="result-head"><div><span className="result-check"><Check size={15}/></span><strong>Result</strong></div><button className="copy-btn" onClick={copyResult}>{copied ? <Check size={15}/> : <Copy size={15}/>} {copied ? "Copied" : "Copy"}</button></div><div className="result-text">{result}</div><div className="result-bottom"><span>Generated by H&A Lab AI</span><button onClick={() => {setInput(result); setResult("");}}>Use as input</button></div></div>}
          <div className="privacy-hint"><span>🔒</span> Free tools use public free services; AI tools talk directly to your chosen provider with your own key. Avoid entering passwords or sensitive personal information.</div>
        </section>}

        {active === "settings" && <SettingsPage settings={settings} setSettings={setSettings}/>}

        {active === "history" && <section className="content history-page"><div className="eyebrow">YOUR WORKSPACE</div><h1>Recent activity</h1><p className="muted">Your recent AI chats and tool results are saved on this device.</p>{history.length ? <><div className="history-actions"><span>{history.length} saved items</span><button className="secondary-btn small" onClick={clearHistory}><Trash2 size={14}/> Clear history</button></div><div className="history-list">{history.map(item => <div className="history-item" key={item.id}><div className="history-item-top"><strong>{item.tool}</strong><time>{item.date}</time></div><p>{item.prompt}</p><button onClick={() => {setActive(tools.find(t => t.name === item.tool)?.id || "chat");setInput(item.prompt);setResult(item.answer);}}>View result <ChevronRight size={14}/></button></div>)}</div></> : <div className="empty-state"><History size={35}/><h3>No activity yet</h3><p>Use any AI tool and your recent work will appear here.</p><button className="primary-btn" onClick={() => openTool("home")}>Explore tools</button></div>}</section>}
      </main>
    </div>
  );
}

function SettingsPage({ settings, setSettings }) {
  const provider = settings.provider;
  const info = PROVIDERS[provider];
  const [draftKey, setDraftKey] = useState(settings.keys[provider] || "");
  const [draftModel, setDraftModel] = useState(settings.models[provider] || "");
  const [show, setShow] = useState(false);
  const [models, setModels] = useState([]);
  const [status, setStatus] = useState(null);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    setDraftKey(settings.keys[provider] || ""); setDraftModel(settings.models[provider] || "");
    setModels([]); setStatus(null); setShow(false);
  }, [provider]);

  function save() {
    setSettings({ ...settings, keys: { ...settings.keys, [provider]: draftKey.trim() }, models: { ...settings.models, [provider]: draftModel.trim() } });
    setStatus({ ok: true, text: draftKey.trim() ? "Saved on this device. You can now use the AI tools." : "Key removed." });
  }
  function remove() {
    setDraftKey(""); setDraftModel("");
    setSettings({ ...settings, keys: { ...settings.keys, [provider]: "" }, models: { ...settings.models, [provider]: "" } });
    setStatus({ ok: true, text: "Key removed from this device." });
  }
  async function test() {
    setTesting(true); setStatus(null);
    try {
      const list = await listModels(provider, draftKey.trim());
      setModels(list);
      setStatus({ ok: true, text: `Key works ✓  ${list.length} models available. Pick one below, then press Save.` });
    } catch (e) {
      setStatus({ ok: false, text: e instanceof TypeError ? "Could not connect to the provider. Check your internet." : e.message });
    } finally { setTesting(false); }
  }

  return <section className="content settings-page">
    <div className="eyebrow">YOUR WORKSPACE</div>
    <h1>API Key & Settings</h1>
    <p className="muted">Use your own key — nobody else's. Your key is saved only in this browser/app on this device and is sent only to the provider you choose.</p>

    <div className="settings-card">
      <h3>1. Choose provider</h3>
      <div className="provider-tabs">
        {Object.entries(PROVIDERS).map(([id, p]) => <button key={id} className={`provider-tab ${provider === id ? "on" : ""}`} onClick={() => setSettings({ ...settings, provider: id })}><strong>{p.label}</strong><span>{p.badge}</span></button>)}
      </div>
      <a className="get-key" href={info.keyUrl} target="_blank" rel="noreferrer">Get your {info.badge === "Paid" ? "" : "free "}{info.label} key <ExternalLink size={13}/></a>

      <h3>2. Paste your API key</h3>
      <div className="key-row">
        <input type={show ? "text" : "password"} value={draftKey} onChange={e => setDraftKey(e.target.value)} placeholder={info.placeholder} autoComplete="off" spellCheck={false}/>
        <button className="icon-btn" onClick={() => setShow(!show)} aria-label="Show or hide key">{show ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
      </div>

      <h3>3. Model <small>(optional)</small></h3>
      <input className="model-input" list="model-list" value={draftModel} onChange={e => setDraftModel(e.target.value)} placeholder={`Default: ${info.defaultModel}`}/>
      <datalist id="model-list">{models.map(m => <option key={m} value={m}/>)}</datalist>

      <div className="settings-actions">
        <button className="primary-btn" onClick={save}><Check size={16}/> Save</button>
        <button className="secondary-btn" disabled={!draftKey.trim() || testing} onClick={test}>{testing ? "Checking..." : "Test key & load models"}</button>
        {settings.keys[provider] && <button className="secondary-btn" onClick={remove}><Trash2 size={14}/> Remove key</button>}
      </div>
      {status && <div className={status.ok ? "ok-box" : "error-box"}>{status.text}</div>}
    </div>

    <div className="settings-card">
      <h3><ShieldCheck size={16}/> What works without any key?</h3>
      <ul className="help-list">
        <li><strong>Free, no key:</strong> Translator, Grammar Checker, Text Summarizer, Dictionary, Voice to Text, Text to Speech.</li>
        <li><strong>Needs a key (free to get):</strong> AI Chat, Writing Assistant, Code Assistant. Gemini and Groq both have free tiers.</li>
        <li>If you add a key, Translator, Grammar, Summarizer and Dictionary can switch to the better AI engine from each tool page.</li>
        <li>Free limits belong to each provider and can change. Usage on your key is your own.</li>
      </ul>
    </div>
    <div className="dev-card settings-dev"><div className="dev-avatar">HI</div><div className="dev-copy"><small>DEVELOPED BY</small><strong>HUZAIFAH IFTIKHAR</strong><span>CEO of TriNova Ecom</span></div></div>
  </section>;
}

function ToolCard({ tool, hasKey, onClick }) {
  const needs = KEY_TOOLS.includes(tool.id);
  const tag = needs ? (hasKey ? ["ready", "Ready"] : ["key", "Free key needed"]) : ["free", "Free"];
  return <button className="tool-card" onClick={onClick}><div className={`tool-icon ${tool.color}`}><tool.icon size={22}/></div><div className="tool-card-copy"><strong>{tool.name}</strong><span>{tool.desc}</span><em className={`tag ${tag[0]}`}>{tag[1]}</em></div><div className="card-arrow"><ChevronRight size={18}/></div></button>;
}

createRoot(document.getElementById("root")).render(<App/>);
