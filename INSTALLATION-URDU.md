# Lab by H&A Production — Upload aur Install Guide

Is version mein **koi server API key nahi hai**. Aapki apni key kisi file ya Vercel mein nahi hai.
Har banda app khol kar **API Key & Settings** mein apni khud ki (free) key lagata hai.

## GitHub par upload kaise karna hai?

1. ZIP extract karein.
2. github.com par login karke **New repository** banayein (naam: `lab-by-ha-production`).
3. **Add file → Upload files** se folder ke andar ki tamam files upload karein.
4. **Commit changes** press karein.

## App ko online kaise chalana hai?

1. vercel.com par GitHub se login karein.
2. **Add New → Project** mein repository import karein.
3. Build command `npm run build`, output directory `dist`.
4. **Koi Environment Variable add karne ki zaroorat nahi.**
5. Deploy press karein aur HTTPS link doosron ko bhej dein.

## Doosra banda kya karega? (Free ma use karne ke liye)

**Bina key ke free chalne wale tools:**
Translator, Grammar Checker, Text Summarizer, Dictionary, Voice to Text, Text to Speech.

**AI Chat, Writing Assistant, Code Assistant ke liye free key chahiye (1 minute ka kaam):**

1. App kholein → left menu mein **API Key & Settings**.
2. Provider chunein (Gemini ya Groq ki free tier hoti hai) aur **Get your free key** link se key banayein:
   - Gemini: https://aistudio.google.com/apikey
   - Groq: https://console.groq.com/keys
   - OpenRouter: https://openrouter.ai/keys (free models)
   - OpenAI: https://platform.openai.com/api-keys (paid)
3. Key paste karke **Test key & load models** dabayein, phir **Save**.
4. Key sirf us banday ke phone/browser mein save hoti hai. Aap tak ya kisi server tak nahi aati.

Key lagane ke baad Translator, Grammar, Summarizer aur Dictionary mein **AI (your key)** ka option bhi on ho jata hai (behtar quality).

## Mobile mein install

### Android
Chrome mein link kholein → three dots → **Install app** / **Add to Home screen**.

### iPhone
Safari mein link kholein → Share → **Add to Home Screen**.

## APK kaise banegi?

```bash
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

Android Studio mein **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

## Yaad rahe

- Free limits har provider ki apni hoti hain aur badal sakti hain.
- Free Translator ki daily limit hoti hai (MyMemory). Limit khatam ho to agle din try karein ya AI engine use karein.
- Key ka kharcha sirf us bande ke apne account par aata hai, aapke account par nahi.
