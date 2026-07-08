import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware for parsing JSON and URL-encoded data
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// History database filepath
const HISTORY_FILE = path.join(process.cwd(), "history.json");

// Local DB Helper
function getHistory() {
  try {
    if (fs.existsSync(HISTORY_FILE)) {
      const content = fs.readFileSync(HISTORY_FILE, "utf-8");
      return JSON.parse(content);
    }
  } catch (error) {
    console.error("Error reading history.json:", error);
  }
  return [];
}

function saveHistory(history: any[]) {
  try {
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing to history.json:", error);
  }
}

// Lazy-loaded Gemini Client Helper
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not defined. Please add it via Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Ensure history file exists on startup
if (!fs.existsSync(HISTORY_FILE)) {
  saveHistory([]);
}

// --- API ENDPOINTS ---

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Retrieve history lists (summaries and names)
app.get("/api/history", (req, res) => {
  const history = getHistory();
  // Return meta summary rather than full payloads to keep payload light
  const summaries = history.map((item: any) => ({
    id: item.id,
    name: item.name,
    createdAt: item.createdAt,
    reviewCount: item.reviews?.length || 0,
    overallSentiment: item.overallSentiment,
    overallSummary: item.overallSummary,
  }));
  res.json(summaries);
});

// Get a specific report by ID
app.get("/api/history/:id", (req, res) => {
  const history = getHistory();
  const report = history.find((item: any) => item.id === req.params.id);
  if (!report) {
    res.status(404).json({ error: "Analysis report not found." });
    return;
  }
  res.json(report);
});

// Delete a specific report by ID
app.delete("/api/history/:id", (req, res) => {
  const history = getHistory();
  const index = history.findIndex((item: any) => item.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: "Analysis report not found." });
    return;
  }
  history.splice(index, 1);
  saveHistory(history);
  res.json({ success: true, message: "Report deleted successfully." });
});

// Create and perform a new Sentiment Analysis
app.post("/api/analyze", async (req, res) => {
  try {
    const { texts, name } = req.body;

    if (!texts || !Array.isArray(texts) || texts.length === 0) {
      res.status(400).json({ error: "Please provide an array of texts to analyze." });
      return;
    }

    const reportName = name || `Analysis - ${new Date().toLocaleDateString()}`;
    const ai = getGeminiClient();

    // Setup structured Schema for sentiment analysis
    const analysisSchema = {
      type: Type.OBJECT,
      properties: {
        reviews: {
          type: Type.ARRAY,
          description: "Detailed analysis of each individual text review provided.",
          items: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING, description: "The original text of the review analyzed." },
              sentiment: { type: Type.STRING, description: "Must be exactly one of: positive, negative, neutral" },
              score: { type: Type.NUMBER, description: "Sentiment intensity score from 0.0 to 1.0." },
              emotions: {
                type: Type.OBJECT,
                description: "Intensity scores from 0.0 to 1.0 for each core emotion.",
                properties: {
                  joy: { type: Type.NUMBER },
                  anger: { type: Type.NUMBER },
                  sadness: { type: Type.NUMBER },
                  fear: { type: Type.NUMBER },
                  surprise: { type: Type.NUMBER },
                  trust: { type: Type.NUMBER },
                  anticipation: { type: Type.NUMBER }
                },
                required: ["joy", "anger", "sadness", "fear", "surprise", "trust", "anticipation"]
              },
              keyPhrases: {
                type: Type.ARRAY,
                description: "Important keywords or short phrases indicating sentiment triggers.",
                items: { type: Type.STRING }
              },
              summary: { type: Type.STRING, description: "A very brief one-sentence explanation of this review's core stance." },
              category: { type: Type.STRING, description: "Best matching category. Must be one of: Battery, Design, Software, Hardware, Customer Service, Value, General" },
              actionItem: { type: Type.STRING, description: "Suggested business action based on this review." }
            },
            required: ["text", "sentiment", "score", "emotions", "keyPhrases", "summary", "category", "actionItem"]
          }
        },
        overallSummary: { type: Type.STRING, description: "A highly cohesive, standard, and deep executive summary of the entire dataset." },
        keyStrengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Top 2 to 3 common strengths reported across reviews." },
        keyWeaknesses: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Top 2 to 3 common pain points reported across reviews." },
        actionableInsights: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Highly specific, professional, and actionable suggestions for improvement." }
      },
      required: ["reviews", "overallSummary", "keyStrengths", "keyWeaknesses", "actionableInsights"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Perform a detailed sentiment analysis on the following product reviews / social media posts. Make sure your emotional scoring is realistic and represents the precise nuances of the texts.
      
      Reviews list:
      ${JSON.stringify(texts, null, 2)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        systemInstruction: "You are an expert market analyst and natural language processing specialist. Your job is to extract highly accurate, clean, objective sentiment analytics, emotional nuances, and strategic insights from customer texts. Categorize the categories precisely.",
      }
    });

    const parsedData = JSON.parse(response.text || "{}");

    // Calculate aggregated stats to return and save
    const totalReviews = parsedData.reviews?.length || 0;
    let posCount = 0;
    let neuCount = 0;
    let negCount = 0;
    let totalScore = 0;

    parsedData.reviews?.forEach((rev: any) => {
      if (rev.sentiment === "positive") {
        posCount++;
        totalScore += rev.score;
      } else if (rev.sentiment === "negative") {
        negCount++;
        totalScore -= rev.score;
      } else {
        neuCount++;
      }
    });

    const averageSentimentScore = totalReviews > 0 ? totalScore / totalReviews : 0;
    let overallSentiment: "positive" | "negative" | "neutral" = "neutral";
    if (averageSentimentScore > 0.15) {
      overallSentiment = "positive";
    } else if (averageSentimentScore < -0.15) {
      overallSentiment = "negative";
    }

    const newReport = {
      id: "report_" + Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
      name: reportName,
      createdAt: new Date().toISOString(),
      overallSentiment,
      averageSentimentScore, // value from -1.0 to 1.0
      sentimentDistribution: {
        positive: totalReviews > 0 ? Math.round((posCount / totalReviews) * 100) : 0,
        neutral: totalReviews > 0 ? Math.round((neuCount / totalReviews) * 100) : 0,
        negative: totalReviews > 0 ? Math.round((negCount / totalReviews) * 100) : 0,
      },
      ...parsedData
    };

    // Save to history
    const history = getHistory();
    history.unshift(newReport);
    saveHistory(history);

    res.json(newReport);
  } catch (error: any) {
    console.error("Analysis API failed:", error);
    res.status(500).json({ error: error.message || "An unexpected error occurred during analysis." });
  }
});

// Synthesize synthetic sample product reviews / social media reviews for testing
app.post("/api/generate-samples", async (req, res) => {
  try {
    const { category, brand } = req.body;
    if (!category) {
      res.status(400).json({ error: "Please provide a product category (e.g. 'smartwatch', 'running shoes')." });
      return;
    }

    const ai = getGeminiClient();

    const sampleSchema = {
      type: Type.OBJECT,
      properties: {
        reviews: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "10 extremely realistic and diverse social media posts or product reviews. Include a mix of lengths (short tweets, medium posts, long detailed reviews) and realistic sentiment distribution (e.g., 5 positive, 3 negative, 2 neutral) tailored to the category."
        }
      },
      required: ["reviews"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Generate 10 highly realistic, conversational, and diverse product reviews or social media comments about a ${category}${brand ? ` branded as '${brand}'` : ""}. 
      
      Requirements:
      - Include realistic spelling minor errors, emoji, and slang to mimic real customer feedback.
      - Make some reviews very positive, some quite negative (with specific complaints like battery, price, or service), and some neutral or mixed.
      - Include individual feature mentions (e.g., design, comfort, durability).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: sampleSchema,
        systemInstruction: "You are a professional simulation bot that generates hyper-realistic feedback strings representing user reviews, tweets, and social feedback.",
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Sample generation failed:", error);
    res.status(500).json({ error: error.message || "An unexpected error occurred generating samples." });
  }
});

// --- VITE MIDDLEWARE AND STATIC SERVING ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Serve SPA index.html for non-API routes
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api")) {
        return next();
      }
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
