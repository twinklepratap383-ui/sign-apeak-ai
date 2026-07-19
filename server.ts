import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { synthesizeSpeech } from "./src/utils/gnani";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory data repository to support the "SaaS platform" feel
let translationHistory = [
  { id: "1", timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), rawText: "HELLO WELCOME", correctedText: "Hello, welcome!", confidence: 0.95 },
  { id: "2", timestamp: new Date(Date.now() - 3600000 * 5).toISOString(), rawText: "PLEASE HELP ME", correctedText: "Please help me.", confidence: 0.98 },
  { id: "3", timestamp: new Date().toISOString(), rawText: "I WANT WATER", correctedText: "I want water.", confidence: 0.92 }
];

let customGestures = [
  { id: "g1", label: "Thank You", landmarksCount: 42, durationMs: 1200, description: "Waving hand from chin forward" },
  { id: "g2", label: "Please", landmarksCount: 38, durationMs: 1000, description: "Flat hand rubbing chest clockwise" }
];

// Lazy helper to get Gemini instance safely
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// REST Endpoints
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "SignSpeak AI Backend" });
});

app.post("/api/voice", async (req, res) => {
  const { text, language, voice } = req.body;
  if (!text || typeof text !== "string" || text.trim() === "") {
    res.status(400).json({ error: "Text parameter is required and must be a string." });
    return;
  }

  try {
    const response = await synthesizeSpeech({
      text,
      language: language || "en-IN",
      voice: voice || "female"
    });

    res.setHeader("Content-Type", response.contentType);
    res.send(response.audioBuffer);
  } catch (err: any) {
    console.error("Gnani voice synthesis backend error:", err);
    res.status(500).json({ 
      error: "Failed to synthesize speech via Gnani AI", 
      details: err?.message || err 
    });
  }
});

app.get("/api/history", (req, res) => {
  res.json({ history: translationHistory });
});

app.post("/api/history/save", (req, res) => {
  const { rawText, correctedText, confidence } = req.body;
  if (!rawText || !correctedText) {
    res.status(400).json({ error: "Missing physical text parts" });
    return;
  }
  const item = {
    id: String(translationHistory.length + 1),
    timestamp: new Date().toISOString(),
    rawText,
    correctedText,
    confidence: confidence || 0.85
  };
  translationHistory.unshift(item);
  res.status(201).json({ success: true, item });
});

// Real Gemini-powered grammar correction endpoint
app.post("/api/translate", async (req, res) => {
  const { signSequence } = req.body;
  if (!signSequence || typeof signSequence !== "string" || signSequence.trim() === "") {
    res.status(400).json({ error: "Empty sign sequence provided." });
    return;
  }

  const rawText = signSequence.toUpperCase();
  const aiClient = getGeminiClient();

  if (!aiClient) {
    // Elegant fallback rules as staff-engineer requirement
    let correctedText = rawText.charAt(0) + rawText.slice(1).toLowerCase();
    if (!correctedText.endsWith(".") && !correctedText.endsWith("!") && !correctedText.endsWith("?")) {
      correctedText += ".";
    }
    res.json({
      success: true,
      rawText,
      correctedText,
      confidence: 0.88,
      source: "local-grammar-model-fallback"
    });
    return;
  }

  try {
    const prompt = `You are SignSpeak's main Translation Engine. Complete the translation pipeline.
    
We are translating American Sign Language (ASL).
Input consists of raw, capital sign-language word strings stream (e.g. 'I GO COLLEGE YESTERDAY', 'YOU WANT WATER').
Output the polished, grammatically natural, correctly spelled, and punctuated English translation of this stream (e.g. 'I went to college yesterday.', 'Do you want some water?').

Rules:
1. Output ONLY the polished translated string. No explanations, no bullet points, no extra text.
2. Maintain the conversational intent and emotional tone.

Input stream: "${rawText}"
High-quality output:`;

    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.2
      }
    });

    const correctedText = response.text?.trim() || rawText;
    res.json({
      success: true,
      rawText,
      correctedText,
      confidence: 0.97,
      source: "gemini-3.5-flash"
    });
  } catch (err: any) {
    console.error("Gemini correction error:", err);
    res.status(500).json({ error: "Gemini server-side API error", details: err?.message });
  }
});

app.get("/api/gestures", (req, res) => {
  res.json({ gestures: customGestures });
});

app.post("/api/gestures/save", (req, res) => {
  const { label, description, landmarksCount, durationMs } = req.body;
  if (!label) {
    res.status(400).json({ error: "Label is mandatory" });
    return;
  }
  const nextItem = {
    id: "g" + (customGestures.length + 1),
    label,
    description: description || "Custom sign gesture sequence",
    landmarksCount: landmarksCount || 38,
    durationMs: durationMs || 1000
  };
  customGestures.push(nextItem);
  res.json({ success: true, gesture: nextItem });
});

app.get("/api/analytics", (req, res) => {
  res.json({
    metrics: {
      dailySessions: 14,
      accuracyRate: 98.4,
      xpProgress: 840,
      translationCount: 154,
    },
    weeklyTrend: [
      { name: "Mon", translations: 12, accuracy: 96.5, xp: 120 },
      { name: "Tue", translations: 18, accuracy: 95.8, xp: 180 },
      { name: "Wed", translations: 15, accuracy: 97.2, xp: 150 },
      { name: "Thu", translations: 22, accuracy: 98.1, xp: 220 },
      { name: "Fri", translations: 20, accuracy: 97.5, xp: 200 },
      { name: "Sat", translations: 28, accuracy: 98.4, xp: 300 },
      { name: "Sun", translations: 39, accuracy: 99.2, xp: 390 }
    ],
    distClasses: [
      { name: "Alphabet", value: 45 },
      { name: "Numbers", value: 20 },
      { name: "Words", value: 25 },
      { name: "Phrases", value: 10 }
    ]
  });
});

// Integrate Vite Middleware
async function serveServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SignSpeak AI] Express Server executing fully on port ${PORT}`);
  });
}

serveServer();
