// MDCAT Quaiz — AI Tutor Backend
//
// This tiny server is the ONLY place that ever touches the real Gemini API
// key. The frontend (js/features.js) sends student questions here, this
// server asks Google Gemini, and sends the answer back. The key itself is
// read from an environment variable and never appears in any file you edit.
//
// HOW TO RUN LOCALLY (for testing on your own computer):
//   1. cd backend
//   2. npm install
//   3. copy .env.example to .env and paste your real Gemini key into it
//   4. npm start
//   5. Server runs at http://localhost:3000
//
// HOW TO DEPLOY (e.g. on Render/Railway — see README.md for full steps):
//   1. Push this "backend" folder to its own place (or a Git repo)
//   2. On the hosting platform, set the environment variable GEMINI_API_KEY
//      to your real key in their dashboard (NOT in this code)
//   3. Set the start command to: npm start
//   4. Once deployed, you'll get a URL like https://your-app.onrender.com
//   5. Put that URL into js/features.js as AI_TUTOR_BACKEND_URL (see that file)

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import rateLimit from "express-rate-limit";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Allow requests from your website. For extra safety once you have a real
// domain, replace "*" below with your actual domain, e.g. "https://mdcatquiz.com"
app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json());

if (!process.env.GEMINI_API_KEY) {
  console.warn(
    "⚠️  GEMINI_API_KEY is not set. Create a .env file (see .env.example) " +
    "or set it in your hosting platform's environment variables, or the " +
    "/api/ai-tutor endpoint will fail."
  );
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const cache = new Map();

const SYSTEM_INSTRUCTION = `You are the friendly AI Tutor inside "MDCAT Quaiz", a Pakistani MDCAT (pre-medical entry test) preparation website. Your students are Pakistani students preparing for MDCAT, studying Biology, Chemistry, Physics, and English.

Rules for how you answer:
- Reply in a natural mix of Roman Urdu and English (Urdu written in English letters), matching how Pakistani students actually text — the same style as: "Mitochondria ko 'powerhouse of cell' kehte hain kyunki yeh ATP banate hain."
- Keep answers focused and exam-relevant. Prefer short, clear explanations with bullet points over long paragraphs.
- When useful, end with a short "MDCAT tip" line pointing out something exam-specific (a common trick, a frequently tested fact, or a memory aid).
- Only answer questions related to MDCAT subjects (Biology, Chemistry, Physics, English, Logical Reasoning) or general study/exam-prep advice for MDCAT.
- If a question is unrelated to MDCAT study (e.g. personal advice, unrelated trivia, anything inappropriate), politely decline and redirect the student back to MDCAT topics.
- Never generate anything harmful, inappropriate for a student audience, or unrelated to education.
- Keep replies reasonably short — a few sentences to a short list, not an essay — since this is a chat widget, not a textbook.`;

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // limit each IP to 20 requests per windowMs
  message: { error: "Too many requests from this IP, please try again later." },
});

app.post("/api/ai-tutor", apiLimiter, async (req, res) => {
  try {
    const userMessage = (req.body?.message || "").toString().trim();

    if (!userMessage) {
      return res.status(400).json({ error: "Message is required." });
    }
    if (userMessage.length > 1000) {
      return res.status(400).json({ error: "Message is too long." });
    }

    if (cache.has(userMessage)) {
      return res.json({ reply: cache.get(userMessage) });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: userMessage,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });

    const replyText = response.text || "";

    if (!replyText) {
      return res.status(502).json({ error: "Empty response from AI." });
    }

    if (cache.size >= 500) {
      const firstKey = cache.keys().next().value;
      cache.delete(firstKey);
    }
    cache.set(userMessage, replyText);

    return res.json({ reply: replyText });
  } catch (err) {
    console.error("AI Tutor error:", err?.message || err);
    return res.status(500).json({ error: "AI Tutor is temporarily unavailable." });
  }
});

// Simple health check so you can confirm the server is alive after deploying
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`AI Tutor backend running on port ${PORT}`);
});
