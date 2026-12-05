# Lab by H&A Production

**Developed by HUZAIFAH IFTIKHAR — CEO of TriNova Ecom**

A light-theme AI productivity app built with React + Vite. It includes a responsive web app (PWA), a Capacitor Android wrapper, local history, browser voice tools, and a server-side AI endpoint.

## Included tools

- AI Chat
- English/Urdu and other language translation
- Grammar checker
- Text summarizer
- Writing assistant
- Code assistant
- Voice to Text (browser speech recognition)
- Text to Speech (device/browser speech synthesis)
- Dictionary with Urdu meanings
- Local activity history

## How API keys work (bring your own key)

This project has **no server-side API key**. Nothing is stored on your hosting provider, and the owner's key is never shared.

- **No key needed:** Translator (MyMemory), Grammar Checker (LanguageTool), Text Summarizer (built-in, runs on-device), Dictionary (dictionaryapi.dev + MyMemory), Voice to Text, Text to Speech.
- **Free key needed:** AI Chat, Writing Assistant, Code Assistant.
- Each user opens **API Key & Settings**, picks a provider (Google Gemini, Groq, OpenRouter or OpenAI), pastes their own key, optionally presses **Test key & load models**, then **Save**.
- The key is stored in that browser's `localStorage` only and is sent directly from the browser to the chosen provider.
- When a key is saved, Translator / Grammar / Summarizer / Dictionary get an **AI (your key)** engine toggle for better quality.

Provider free tiers, limits and model names change often. The model field is editable and **Test key & load models** lists what the key can actually use.

## Requirements

- Node.js 20 or newer and npm
- Any static host (Vercel, Netlify, GitHub Pages, Cloudflare Pages). No serverless function is required.
- For Android APK builds: Android Studio, Android SDK, and a compatible JDK

## 1. Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, then add a key in **API Key & Settings** to use the AI tools.

## 2. Upload the project to GitHub

1. Extract the ZIP file.
2. Open [https://github.com](https://github.com) and sign in.
3. Click **New repository**.
4. Give it a name, for example `lab-by-ha-production`.
5. Choose Public or Private. Private is recommended if you want to keep the source code private.
6. Create the repository.
7. In the repository, choose **Add file → Upload files**.
8. Upload the contents inside the extracted project folder (not the ZIP itself).
9. Commit the files.

You can also upload with Git:

```bash
git init
git add .
git commit -m "Initial Lab by H&A Production app"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/lab-by-ha-production.git
git push -u origin main
```

## 3. Publish the web app

1. Sign in at [https://vercel.com](https://vercel.com) using GitHub.
2. Choose **Add New → Project** and import your GitHub repository.
3. Keep the default Vite settings. Build command: `npm run build`; output directory: `dist`.
4. Deploy. No environment variables are needed.
5. Open the generated HTTPS URL on your phone and share it.

## 4. Install the web app on another phone

1. Send the deployed HTTPS link to the person.
2. They open it in Chrome on Android.
3. Tap the browser menu (three dots).
4. Choose **Install app** or **Add to Home screen**.
5. Confirm. The app icon will appear on their home screen.

On iPhone, open the link in Safari, tap Share, then **Add to Home Screen**. PWA installation options vary by browser and device.

## 5. Build an Android APK

This repository contains the Capacitor configuration. Generate the native Android project after installing dependencies:

```bash
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

In Android Studio:
1. Wait for Gradle sync to finish.
2. Select **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
3. When the build completes, click **locate** to find the APK. Usually it is under `android/app/build/outputs/apk/debug/`.
4. Share the APK with the recipient. They install it on Android and may need to allow installation from that source.

For a signed release APK, use **Build → Generate Signed Bundle / APK** in Android Studio and create a private signing key. Keep the keystore and passwords safe; never commit them to GitHub.

Whenever you change the web code, rebuild and sync before making a new APK:

```bash
npm run build
npx cap sync android
```

## Notes and limitations

- Free engines depend on public services with their own daily/rate limits (for example, MyMemory has a daily character quota).
- AI tools need internet and a valid user-supplied key. Usage and charges (if any) belong to that user's own provider account.
- Keys are visible to anyone with access to that browser profile/device. Do not use a shared device.
- Voice recognition depends on browser/device support and may require internet. Chrome on Android is a good option.
- Text-to-speech uses voices installed on the user's device.
- History and settings are stored in that browser's local storage and do not sync between devices.
