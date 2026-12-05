export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "AI service is not configured. Add OPENAI_API_KEY in your hosting environment." });

  try {
    const { tool, text, sourceLanguage, targetLanguage } = req.body || {};
    if (!text || typeof text !== "string") return res.status(400).json({ error: "Please enter some text first." });
    if (text.length > 12000) return res.status(413).json({ error: "Text is too long. Please keep it under 12,000 characters." });

    const prompts = {
      chat: "You are Lab by H&A Production's helpful AI assistant. Answer clearly, accurately and in a friendly tone. If the user writes in Urdu or Roman Urdu, respond in a matching style unless asked otherwise.",
      translate: `Translate the supplied text from ${sourceLanguage || "English"} to ${targetLanguage || "Urdu"}. Preserve meaning and tone. Return only the translation.`,
      grammar: "Correct grammar, spelling and punctuation. Preserve the original meaning and writing style. Return the corrected text, then a short list of important changes.",
      summarize: "Summarize the supplied text in clear, simple language. Use concise bullet points and include the main takeaway.",
      write: "Act as a practical writing assistant. Improve or draft the requested message in a natural, human tone. Avoid unnecessarily formal or robotic wording.",
      code: "Act as a patient programming assistant. Explain the solution in simple steps, provide readable code when useful, and mention important assumptions.",
      dictionary: "Explain the word or phrase. Include its simple English meaning, Urdu meaning, pronunciation guide, and one short example sentence."
    };

    const system = prompts[tool] || prompts.chat;
    const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        messages: [
          { role: "system", content: system },
          { role: "user", content: text }
        ],
        temperature: tool === "translate" ? 0.2 : 0.6
      })
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: data?.error?.message || "The AI service could not complete the request." });
    }
    return res.status(200).json({ answer: data.choices?.[0]?.message?.content?.trim() || "No response was returned." });
  } catch (error) {
    return res.status(500).json({ error: "Something went wrong while contacting the AI service." });
  }
}