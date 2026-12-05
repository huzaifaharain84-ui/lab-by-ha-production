// All AI calls happen directly from the user's own browser/phone using THEIR OWN key.
// There is no server-side key anywhere in this project.

export const PROVIDERS = {
  gemini: {
    label: "Google Gemini",
    badge: "Free tier",
    keyUrl: "https://aistudio.google.com/apikey",
    defaultModel: "gemini-3.8-flash",
    placeholder: "AIza..."
  },
  groq: {
    label: "Groq",
    badge: "Free tier",
    keyUrl: "https://console.groq.com/keys",
    defaultModel: "llama-3.3-70b-versatile",
    placeholder: "gsk_..."
  },
  openrouter: {
    label: "OpenRouter",
    badge: "Free models",
    keyUrl: "https://openrouter.ai/keys",
    defaultModel: "meta-llama/llama-3.3-70b-instruct:free",
    placeholder: "sk-or-..."
  },
  openai: {
    label: "OpenAI",
    badge: "Paid",
    keyUrl: "https://platform.openai.com/api-keys",
    defaultModel: "gpt-4.1-mini",
    placeholder: "sk-..."
  }
};

const OPENAI_STYLE_URLS = {
  groq: "https://api.groq.com/openai/v1",
  openrouter: "https://openrouter.ai/api/v1",
  openai: "https://api.openai.com/v1"
};

// Tools that always need an AI key. Everything else has a free no-key engine.
export const KEY_TOOLS = ["chat", "write", "code"];
export const FREE_CAPABLE_TOOLS = ["translate", "grammar", "summarize", "dictionary"];

const DEFAULT_SETTINGS = { provider: "gemini", keys: {}, models: {}, engine: "ai" };

export function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem("ha-settings") || "{}");
    return { ...DEFAULT_SETTINGS, ...saved, keys: { ...(saved.keys || {}) }, models: { ...(saved.models || {}) } };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  try { localStorage.setItem("ha-settings", JSON.stringify(settings)); } catch { /* storage full/blocked */ }
}

export const getKey = s => (s.keys[s.provider] || "").trim();
export const getModel = s => (s.models[s.provider] || "").trim() || PROVIDERS[s.provider].defaultModel;

const SYSTEM_PROMPTS = {
  chat: "You are Lab by H&A Production's helpful AI assistant. Answer clearly, accurately and in a friendly tone. If the user writes in Urdu or Roman Urdu, respond in a matching style unless asked otherwise.",
  grammar: "Correct grammar, spelling and punctuation. Preserve the original meaning and writing style. Return the corrected text, then a short list of important changes.",
  summarize: "Summarize the supplied text in clear, simple language. Use concise bullet points and include the main takeaway.",
  write: "Act as a practical writing assistant. Improve or draft the requested message in a natural, human tone. Avoid unnecessarily formal or robotic wording.",
  code: "Act as a patient programming assistant. Explain the solution in simple steps, provide readable code when useful, and mention important assumptions.",
  dictionary: "Explain the word or phrase. Include its simple English meaning, Urdu meaning, pronunciation guide, and one short example sentence."
};

function systemFor(tool, sourceLanguage, targetLanguage) {
  if (tool === "translate") {
    return `Translate the supplied text from ${sourceLanguage || "English"} to ${targetLanguage || "Urdu"}. Preserve meaning and tone. Return only the translation.`;
  }
  return SYSTEM_PROMPTS[tool] || SYSTEM_PROMPTS.chat;
}

function friendlyError(status, message) {
  if (status === 400 && /api key/i.test(message || "")) return "This API key is not valid. Please check it in Settings.";
  if (status === 401 || status === 403) return "The API key was rejected (invalid, expired, or no permission). Please check it in Settings.";
  if (status === 404) return "This model was not found for your key. Open Settings, press “Test key & load models”, and pick a model from the list.";
  if (status === 429) return "Rate limit reached for your key/provider. Wait a minute and try again, or switch provider in Settings.";
  return message || "The AI service could not complete the request.";
}

async function readJson(response) {
  try { return await response.json(); } catch { return {}; }
}

// ---------- Real AI (user's own key) ----------
export async function callAI(settings, tool, text, { sourceLanguage, targetLanguage } = {}) {
  const key = getKey(settings);
  if (!key) throw new Error("NO_KEY");
  const model = getModel(settings);
  const system = systemFor(tool, sourceLanguage, targetLanguage);
  const temperature = tool === "translate" ? 0.2 : 0.6;

  if (settings.provider === "gemini") {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model.replace(/^models\//, ""))}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text }] }],
          generationConfig: { temperature }
        })
      }
    );
    const data = await readJson(response);
    if (!response.ok) throw new Error(friendlyError(response.status, data?.error?.message));
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const answer = parts.map(p => p.text || "").join("").trim();
    if (!answer) throw new Error(data?.promptFeedback?.blockReason ? "The request was blocked by the provider's safety filter." : "No response was returned.");
    return answer;
  }

  const base = OPENAI_STYLE_URLS[settings.provider];
  const response = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages: [{ role: "system", content: system }, { role: "user", content: text }],
      temperature
    })
  });
  const data = await readJson(response);
  if (!response.ok) throw new Error(friendlyError(response.status, data?.error?.message));
  return data?.choices?.[0]?.message?.content?.trim() || "No response was returned.";
}

// Validates a key and returns the list of model ids available to it.
export async function listModels(provider, key) {
  if (!key) throw new Error("Please paste your API key first.");
  if (provider === "gemini") {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", {
      headers: { "x-goog-api-key": key }
    });
    const data = await readJson(response);
    if (!response.ok) throw new Error(friendlyError(response.status, data?.error?.message));
    return (data.models || [])
      .filter(m => (m.supportedGenerationMethods || []).includes("generateContent"))
      .map(m => m.name.replace(/^models\//, ""))
      .filter(id => /gemini|gemma/i.test(id));
  }
  const response = await fetch(`${OPENAI_STYLE_URLS[provider]}/models`, { headers: { Authorization: `Bearer ${key}` } });
  const data = await readJson(response);
  if (!response.ok) throw new Error(friendlyError(response.status, data?.error?.message));
  let ids = (data.data || []).map(m => m.id);
  if (provider === "openrouter") ids = [...ids.filter(id => id.endsWith(":free")), ...ids.filter(id => !id.endsWith(":free"))];
  if (provider === "openai") ids = ids.filter(id => /^(gpt|o\d)/.test(id));
  return ids;
}

// ---------- Free engines (no key at all) ----------
const LANG_CODES = { English: "en", Urdu: "ur", Arabic: "ar", Punjabi: "pa" };

function splitForMyMemory(line) {
  const max = /[^\x00-\x7F]/.test(line) ? 200 : 450; // MyMemory limit is 500 bytes per request
  const sentences = line.split(/(?<=[.!?۔؟])\s+/);
  const out = [];
  let cur = "";
  for (const s of sentences) {
    if (s.length > max) {
      if (cur) { out.push(cur); cur = ""; }
      for (let i = 0; i < s.length; i += max) out.push(s.slice(i, i + max));
    } else if ((cur + " " + s).trim().length > max) {
      out.push(cur); cur = s;
    } else {
      cur = (cur + " " + s).trim();
    }
  }
  if (cur) out.push(cur);
  return out;
}

async function myMemory(q, from, to) {
  const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${from}|${to}`);
  const data = await readJson(response);
  const out = data?.responseData?.translatedText || "";
  if (/^MYMEMORY WARNING/i.test(out) || data?.quotaFinished) {
    throw new Error("The free translator's daily limit is finished. Try again tomorrow, or add a free API key in Settings for unlimited-style use.");
  }
  if (!response.ok || (data.responseStatus && Number(data.responseStatus) !== 200)) {
    throw new Error(data?.responseDetails || "Free translator could not complete the request.");
  }
  return out;
}

export async function freeTranslate(text, sourceLanguage, targetLanguage) {
  const from = LANG_CODES[sourceLanguage] || "en";
  const to = LANG_CODES[targetLanguage] || "ur";
  const lines = text.split("\n");
  const result = [];
  for (const line of lines) {
    if (!line.trim()) { result.push(""); continue; }
    const pieces = [];
    for (const chunk of splitForMyMemory(line.trim())) pieces.push(await myMemory(chunk, from, to));
    result.push(pieces.join(" "));
  }
  return result.join("\n");
}

export async function freeGrammar(text) {
  const body = new URLSearchParams({ text, language: "auto" });
  const response = await fetch("https://api.languagetool.org/v2/check", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body
  });
  if (!response.ok) {
    if (response.status === 429) throw new Error("Free grammar checker is busy. Please wait a minute and try again.");
    throw new Error("Free grammar checker could not complete the request.");
  }
  const data = await response.json();
  const matches = (data.matches || []).filter(m => m.replacements?.length);
  if (!matches.length) return "No grammar or spelling problems found. ✅";
  let corrected = text;
  [...matches].sort((a, b) => b.offset - a.offset).forEach(m => {
    corrected = corrected.slice(0, m.offset) + m.replacements[0].value + corrected.slice(m.offset + m.length);
  });
  const changes = matches.slice(0, 15).map(m => {
    const wrong = text.slice(m.offset, m.offset + m.length);
    return `• “${wrong}” → “${m.replacements[0].value}” — ${m.message}`;
  });
  return `${corrected}\n\nChanges made (${matches.length}):\n${changes.join("\n")}\n\nTip: the free checker is rule-based — please read the result once before using it.`;
}

export async function freeDictionary(input) {
  const word = input.trim().split(/\s+/)[0].replace(/[^\p{L}'-]/gu, "");
  if (!word) throw new Error("Please enter an English word.");
  let urdu = "";
  try { urdu = await myMemory(word, "en", "ur"); } catch { /* optional */ }
  let lines = [`${word}${urdu ? `  —  اردو: ${urdu}` : ""}`];
  try {
    const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
    if (response.ok) {
      const entries = await response.json();
      const entry = entries[0];
      const phonetic = entry.phonetic || entry.phonetics?.find(p => p.text)?.text;
      if (phonetic) lines.push(`Pronunciation: ${phonetic}`);
      (entry.meanings || []).slice(0, 3).forEach(m => {
        lines.push("", `(${m.partOfSpeech})`);
        (m.definitions || []).slice(0, 2).forEach((d, i) => {
          lines.push(`${i + 1}. ${d.definition}`);
          if (d.example) lines.push(`   Example: ${d.example}`);
        });
      });
    } else if (!urdu) {
      throw new Error("No definition found for this word.");
    } else {
      lines.push("", "(English definition not found in the free dictionary.)");
    }
  } catch (e) {
    if (!urdu) throw e;
  }
  return lines.join("\n");
}

const STOP = new Set("the and for that with this from have has had was were are been will would could should their there which about into than then them they what when where who whom your you our not but can all any may also its his her she him one two more most such only over very just like how why too out per via and ہے ہیں تھا تھی تھے اور کے کی کا کو میں سے پر یہ وہ نے بھی کہ جو".split(" "));

export function freeSummarize(text) {
  const sentences = (text.replace(/\s+/g, " ").match(/[^.!?۔؟]+[.!?۔؟]*/g) || []).map(s => s.trim()).filter(s => s.length > 15);
  if (sentences.length <= 3) {
    return `This text is already short:\n${sentences.map(s => `• ${s}`).join("\n") || `• ${text.trim()}`}`;
  }
  const words = s => (s.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter(w => w.length > 2 && !STOP.has(w));
  const freq = new Map();
  sentences.forEach(s => words(s).forEach(w => freq.set(w, (freq.get(w) || 0) + 1)));
  const scored = sentences.map((s, index) => {
    const w = words(s);
    const score = w.reduce((sum, x) => sum + freq.get(x), 0) / Math.sqrt(w.length || 1);
    return { s, index, score };
  });
  const count = Math.max(3, Math.min(7, Math.ceil(sentences.length * 0.25)));
  const picked = [...scored].sort((a, b) => b.score - a.score).slice(0, count);
  const ordered = [...picked].sort((a, b) => a.index - b.index);
  return `Key points:\n${ordered.map(p => `• ${p.s}`).join("\n")}\n\nMain takeaway: ${picked[0].s}`;
}

export async function runTool({ tool, text, sourceLanguage, targetLanguage, settings, useAI }) {
  if (useAI) return callAI(settings, tool, text, { sourceLanguage, targetLanguage });
  switch (tool) {
    case "translate": return freeTranslate(text, sourceLanguage, targetLanguage);
    case "grammar": return freeGrammar(text);
    case "dictionary": return freeDictionary(text);
    case "summarize": return freeSummarize(text);
    default: throw new Error("NO_KEY");
  }
}
