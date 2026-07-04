# AI Tutor Backend — Deploy Karne Ka Tareeqa (Beginner Guide)

Ye chhota sa server hai jo aapke Gemini API key ko safe rakhta hai aur AI Tutor
ke sawalon ka jawab deta hai. Neeche step by step, bilkul beginner ke liye
tareeqa hai — koi coding knowledge nahi chahiye, bas click follow karo.

Hum yahan **Render.com** use kareinge kyunke uska free tier hai aur setup
sabse aasan hai. (Vercel/Railway pe bhi kar sakte ho, tareeqa similar hai.)

---

## Step 1: Gemini API Key banao (agar abhi nahi banai)
1. https://aistudio.google.com/app/apikey pe jao
2. Apne Google/Gmail account se sign in karo
3. "Create API key" pe click karo
4. Key copy kar ke kisi safe jagah (Notes app) save kar lo — ye `AIza...` se start hogi

## Step 2: Ye "backend" folder GitHub pe upload karo
1. https://github.com pe free account banao (agar nahi hai)
2. Naya repository banao (e.g. "mdcat-ai-backend") — Public ya Private, dono chalega
3. Sirf iss `backend` folder ka content us repository mein upload kar do
   (GitHub website pe "uploading an existing file" wala option use kar sakte ho,
   drag-and-drop se)

## Step 3: Render.com pe deploy karo
1. https://render.com pe jao, "Get Started" pe click karo, GitHub account se sign in karo
2. Dashboard mein "New +" → "Web Service" pe click karo
3. Apna GitHub repository (jo Step 2 mein banaya) select karo
4. Ye settings bharo:
   - **Name:** mdcat-ai-tutor (ya koi bhi naam)
   - **Root Directory:** (khaali chhod do agar poora repo backend hi hai)
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
5. Neeche "Environment Variables" section mein "Add Environment Variable" pe click karo:
   - **Key:** `GEMINI_API_KEY`
   - **Value:** (apni Step 1 wali asal key paste karo)
6. "Create Web Service" pe click karo aur 2-3 minute wait karo

## Step 4: Apna backend URL le lo
Deploy hone ke baad Render aapko ek URL degi jaise:
```
https://mdcat-ai-tutor.onrender.com
```
Ye URL copy kar lo.

## Step 5: Website ko is URL se jorna
`js/features.js` file mein sabse upar ek line hai:
```javascript
const AI_TUTOR_BACKEND_URL = "";
```
Isko apne Render URL se update karo (aakhir mein `/api/ai-tutor` lagana):
```javascript
const AI_TUTOR_BACKEND_URL = "https://mdcat-ai-tutor.onrender.com/api/ai-tutor";
```
Save kar ke website ko dobara upload/deploy kar do. Ab AI Tutor asli AI se jawab dega!

---

## Test karne ka tareeqa
Browser mein ye URL khol ke check karo ke server chal raha hai:
```
https://mdcat-ai-tutor.onrender.com/api/health
```
Agar `{"status":"ok"}` dikhe to sab theek hai.

## Note
- Render ka free tier kuch der inactive rehne ke baad "so" jata hai — pehla
  sawal thoda slow (10-20 second) aa sakta hai jab server "wake up" ho raha ho.
  Ye normal hai, free tier ka limitation hai.
- Agar kabhi AI Tutor jawab na de, website automatically purane hardcoded
  jawabon pe wapas chali jayegi (fallback), site kabhi break nahi hogi.
