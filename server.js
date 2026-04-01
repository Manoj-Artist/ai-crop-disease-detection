import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
//require("dotenv").config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
// Load environment variables from .env file
dotenv.config();

let genAIInstance = null;
function getGenAI() {
  if (!genAIInstance) {
    const apiKey = process.env.GEMINI_API_KEY;

    // Check if the key is a placeholder or missing
    const isInvalid = !apiKey ||
      apiKey === 'MY_GEMINI_API_KEY' ||
      apiKey.includes('TODO') ||
      apiKey.length < 10;

    if (isInvalid) {
      return null;
    }

    genAIInstance = new GoogleGenAI({ apiKey });
  }
  return genAIInstance;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "AI Farmer Assistant API is running" });
  });

  // Live Weather API using Gemini's googleSearch tool
  app.get("/api/weather", async (req, res) => {
    const { lat, lon } = req.query;

    try {
      if (lat && lon) {
        const genAI = getGenAI();

        if (genAI) {
          const prompt = `Get the current weather and 3-day forecast for coordinates ${lat}, ${lon}. 
          Return ONLY a JSON object with these keys: 
          "city" (nearest city name), 
          "temp" (current temperature in Celsius as a number), 
          "condition" (current weather condition like Sunny, Rain, etc.), 
          "humidity" (current humidity as a string like "65%"), 
          "forecast" (an array of 3 objects with "day", "temp", and "condition").`;

          const result = await genAI.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: [{ parts: [{ text: prompt }] }],
            config: {
              tools: [{ googleSearch: {} }],
              responseMimeType: "application/json"
            }
          });

          const weatherData = JSON.parse(result.text);
          return res.json(weatherData);
        } else {
          console.log("Weather: Skipping Gemini fetch (API key not configured)");
        }
      }
    } catch (error) {
      console.warn("Weather: Gemini fetch failed, using fallback", error.message);
    }

    // Fallback Mock Data
    res.json({
      city: "Your Farm",
      temp: 28,
      condition: "Sunny",
      humidity: "65%",
      forecast: [
        { day: "Tomorrow", temp: 29, condition: "Partly Cloudy" },
        { day: "Friday", temp: 27, condition: "Rain Showers" },
        { day: "Saturday", temp: 30, condition: "Sunny" }
      ]
    });
  });

  // Vite middleware for development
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

