# Lab by H&A Production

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

## Requirements

- Node.js 20 or newer
- npm
- A hosting account that supports Vercel Functions for the `/api/chat.js` endpoint
- An OpenAI API key for AI features
- For Android APK builds: Android Studio, Android SDK, and a compatible Java/JDK setup

## 1. Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

The front-end will load, but AI tools need the server endpoint and API key. For a full local API setup, run the project with Vercel CLI:

```bash
npm install -g vercel
vercel dev
```

Create a local `.env` file (do not upload it to GitHub):

```env
OPENAI_API_KEY=your_real_api_key
OPENAI_MODEL=gpt-4.1-mini
```

Restart `vercel dev` after adding environment variables.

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

Recommended: Vercel.

1. Sign in at [https://vercel.com](https://vercel.com) using GitHub.
2. Choose **Add New → Project** and import your GitHub repository.
3. Keep the default Vite build settings. Build command: `npm run build`; output directory: `dist`.
4. Open **Settings → Environment Variables**.
5. Add `OPENAI_API_KEY` with your real API key. Optionally add `OPENAI_MODEL`.
6. Deploy.
7. After deployment, open the generated HTTPS URL on your phone.

Do not put the API key in React files, `src/`, `VITE_*` variables, or GitHub. The key belongs only in the hosting provider's server-side environment variables. Set usage limits/budget alerts with your AI provider.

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

- AI tools require an active API key, internet access, and a deployed `/api/chat` function.
- AI API usage may incur charges. The app does not include free AI credits.
- Voice recognition depends on browser/device support and may require internet. Chrome on Android is a good option.
- Text-to-speech uses voices installed on the user's device.
- History is stored in that browser's local storage and does not automatically sync between devices.
- This starter project does not include user accounts, cloud-synced history, payments, or admin controls.
- Add rate limiting, authentication, and abuse protection before making the AI endpoint public at scale.
- The default model is configurable with `OPENAI_MODEL` in the hosting environment.
