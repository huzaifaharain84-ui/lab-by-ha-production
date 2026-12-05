# Lab by H&A Production — Upload aur Install Guide

## GitHub par upload kaise karna hai?

1. ZIP extract karein.
2. github.com open karke login karein.
3. **New repository** par click karein.
4. Repository ka naam `lab-by-ha-production` rakh dein.
5. **Create repository** karein.
6. **Add file → Upload files** select karein.
7. Extract kiye huay folder ke andar ki tamam files select karke upload karein.
8. **Commit changes** press karein.

## App ko online kaise chalana hai?

1. vercel.com par GitHub se login karein.
2. **Add New → Project** mein apni GitHub repository import karein.
3. Build command `npm run build` aur output directory `dist` rakhein.
4. Settings → Environment Variables mein `OPENAI_API_KEY` add karein.
5. Deploy press karein.
6. Jo HTTPS link mile, woh doosre bande ko bhej dein.

**Zaroori:** API key ko GitHub par kabhi upload na karein. `.env.example` sirf sample hai. Real key Vercel ke Environment Variables mein hi add karni hai. AI API usage ki charges lag sakti hain.

## Doosra banda mobile mein kaise install karega?

### Android
1. Aapka Vercel link Chrome mein open kare.
2. Three dots menu press kare.
3. **Install app** ya **Add to Home screen** select kare.
4. Confirm kare. App home screen par aa jayegi.

### iPhone
1. Link Safari mein open kare.
2. Share icon press kare.
3. **Add to Home Screen** select kare.

## APK kaise banegi?

Computer par Node.js aur Android Studio install karein. Project folder mein terminal open karke:

```bash
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

Android Studio open hone ke baad **Build → Build Bundle(s) / APK(s) → Build APK(s)** select karein. APK build hone ke baad us file ko share kar sakte hain.

APK ko install karne ke liye Android phone par file open karein. Agar phone permission maange to us source se app install karne ki permission allow karein.

## Yaad rahe

- Web app link se install ho sakti hai.
- APK Android Studio se build hogi; ZIP ke andar pehle se compiled APK nahi hai.
- AI features tab chalenge jab server par API key configure hogi.
- Voice features phone/browser ki support par depend karte hain.
