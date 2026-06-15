import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { analyzeNumerology } from "./src/lib/numerology.js";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client lazily/safely if API key exists
let aiClient: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    try {
      aiClient = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    } catch (e) {
      console.error("Failed to initialize GoogleGenAI client:", e);
    }
  }
  return aiClient;
}

// 1. Direct Web API router matching prompt example: GET /analyze?name=Elon Musk&date=1971-06-28
app.get("/analyze", async (req, res) => {
  try {
    const { name, date, eventTitle, eventType, eventParticipants, ai } = req.query;

    const targetName = (name as string) || "Anonymous";
    const targetDate = (date as string) || new Date().toISOString().split("T")[0];

    // Optional event query parsing
    let eventInput = undefined;
    if (eventTitle) {
      let participants: string[] = [];
      if (typeof eventParticipants === "string") {
        participants = eventParticipants.split(",").map((p) => p.trim());
      } else if (Array.isArray(eventParticipants)) {
        participants = eventParticipants.map(String);
      }
      eventInput = {
        title: String(eventTitle),
        type: String(eventType || "custom"),
        participants: participants,
      };
    }

    // Run underlying deterministic logic
    const analysis = analyzeNumerology(targetName, targetDate, eventInput);

    // Run AI enhancement if explicitly requested OR fallback when key exists and ai !== 'false'
    const client = getAIClient();
    if (client && ai !== "false") {
      try {
        const prompt = `You are a professional master numerologist. Provide a high-quality, elegant, and deeply personalized analysis of these calculated numbers:
Entity Name: ${analysis.name.value} (Core Energy: ${analysis.name.energy} - "${analysis.name.meaning}")
Reference Date: ${targetDate}
Date Energies:
- Day/Full Date: ${analysis.date.dayEnergy} ("${analysis.date.dayMeaning}")
- Month: ${analysis.date.monthEnergy} ("${analysis.date.monthMeaning}")
- Year: ${analysis.date.yearEnergy} ("${analysis.date.yearMeaning}")
- Week Number: ${analysis.date.weekEnergy} ("${analysis.date.weekMeaning}")

Calculated Life Chart:
- Life Path: ${analysis.lifeChart.lifePath} ("${analysis.lifeChart.lifePathMeaning}")
- Destiny: ${analysis.lifeChart.destiny} ("${analysis.lifeChart.destinyMeaning}")
- Soul Urge: ${analysis.lifeChart.soulUrge} ("${analysis.lifeChart.soulUrgeMeaning}")
- Personality: ${analysis.lifeChart.personality} ("${analysis.lifeChart.personalityMeaning}")
- Maturity: ${analysis.lifeChart.maturity} ("${analysis.lifeChart.maturityMeaning}")

Event Context:
- Event: ${analysis.event?.title || "N/A"} (Energy: ${analysis.event?.totalEnergy || "N/A"}, Meaning: ${analysis.event?.meaning || "N/A"})
- Participants: ${analysis.event?.participants?.join(", ") || "N/A"}

Please deliver a sophisticated, wise, and supportive reading (strictly around 200-250 words total) divided into three short, beautiful paragraphs:
1. **The Cosmic Alignment**: Explain the synergy between their main Life Path and Destiny, outlining key strengths and traits.
2. **Inner vs. Outer Forces**: Analyze the harmony between the Soul Urge and Personality, demonstrating how these guide them towards their Maturity peak.
3. **Strategic Clues for Today & Events**: If an event or a date is specified, offer symbolic strategic counsel for dealing with the current date's energetic vibe, noting the Pros and Cons.

Write directly in polished Markdown (use **bold headers** for sections, no introduction text, pure reading). Avoid crystal-ball gimmicks or fortune-teller cliches. Keep it professional, and focus on therapeutic or psychological archetypes.`;

        const response = await client.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
        });

        if (response.text) {
          analysis.aiInsights = response.text;
        }
      } catch (aiErr) {
        console.error("Gemini AI analysis error:", aiErr);
        analysis.aiInsights = "AI insights could not be compiled at this time.";
      }
    } else if (!client && ai === "true") {
      analysis.aiInsights = "AI insights require a valid GEMINI_API_KEY to be set in the platform secrets.";
    }

    res.json(analysis);
  } catch (error: any) {
    res.status(500).json({
      error: "Internal Server Error during analysis",
      details: error.message,
    });
  }
});

// 2. High-level POST route for complex structured interactions from dashboard
app.post("/api/analyze", async (req, res) => {
  try {
    const { name, date, event, enrichWithAI } = req.body;

    const targetName = name || "Anonymous";
    const targetDate = date || new Date().toISOString().split("T")[0];

    const analysis = analyzeNumerology(targetName, targetDate, event);

    const client = getAIClient();
    if (client && enrichWithAI !== false) {
      try {
        const prompt = `You are a professional master numerologist. Provide a high-quality, elegant, and deeply personalized analysis of these calculated numbers:
Entity Name: ${analysis.name.value} (Core Energy: ${analysis.name.energy} - "${analysis.name.meaning}")
Reference Date: ${targetDate}
Date Energies:
- Day/Full Date: ${analysis.date.dayEnergy} ("${analysis.date.dayMeaning}")
- Month: ${analysis.date.monthEnergy} ("${analysis.date.monthMeaning}")
- Year: ${analysis.date.yearEnergy} ("${analysis.date.yearMeaning}")
- Week Number: ${analysis.date.weekEnergy} ("${analysis.date.weekMeaning}")

Calculated Life Chart:
- Life Path: ${analysis.lifeChart.lifePath} ("${analysis.lifeChart.lifePathMeaning}")
- Destiny: ${analysis.lifeChart.destiny} ("${analysis.lifeChart.destinyMeaning}")
- Soul Urge: ${analysis.lifeChart.soulUrge} ("${analysis.lifeChart.soulUrgeMeaning}")
- Personality: ${analysis.lifeChart.personality} ("${analysis.lifeChart.personalityMeaning}")
- Maturity: ${analysis.lifeChart.maturity} ("${analysis.lifeChart.maturityMeaning}")

Event Context:
- Event: ${analysis.event?.title || "N/A"} (Energy: ${analysis.event?.totalEnergy || "N/A"}, Meaning: ${analysis.event?.meaning || "N/A"})
- Participants: ${analysis.event?.participants?.join(", ") || "N/A"}

Please deliver a sophisticated, wise, and supportive reading (strictly around 200-250 words total) divided into three short, beautiful paragraphs:
1. **The Cosmic Alignment**: Explain the synergy between their main Life Path and Destiny, outlining key strengths and traits.
2. **Inner vs. Outer Forces**: Analyze the harmony between the Soul Urge and Personality, demonstrating how these guide them towards their Maturity peak.
3. **Strategic Clues for Today & Events**: If an event or a date is specified, offer symbolic strategic counsel for dealing with the current date's energetic vibe, noting the Pros and Cons.

Write directly in polished Markdown (use **bold headers** for sections, no introduction text, pure reading). Avoid crystal-ball gimmicks or fortune-teller cliches. Keep it professional, and focus on therapeutic or psychological archetypes.`;

        const response = await client.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
        });

        if (response.text) {
          analysis.aiInsights = response.text;
        }
      } catch (aiErr) {
        console.error("Gemini AI analysis error:", aiErr);
        analysis.aiInsights = "AI insights could not be compiled at this time.";
      }
    } else if (enrichWithAI && !client) {
      analysis.aiInsights = "AI insights require a valid GEMINI_API_KEY in server secrets.";
    }

    res.json(analysis);
  } catch (error: any) {
    res.status(500).json({
      error: "Internal Server Error",
      details: error.message,
    });
  }
});

// Setup Vite middleware or static serving depending on environment
async function initServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Universal Numerology Server booted on http://localhost:${PORT}`);
  });
}

initServer().catch((err) => {
  console.error("Failed to start server:", err);
});
