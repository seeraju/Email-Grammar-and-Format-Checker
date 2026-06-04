import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Resolve paths for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize GoogleGenAI client (safe server-side implementation)
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("GEMINI_API_KEY is missing from environment variables.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key || "",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

/**
 * Check and correct email spelling, grammar, tone, and formatting
 */
app.post("/api/check-email", async (req, res) => {
  try {
    const { emailText, targetTone, customInstructions } = req.body;

    if (!emailText || typeof emailText !== "string" || emailText.trim() === "") {
      return res.status(400).json({ error: "Email text is required." });
    }

    const ai = getGeminiClient();
    
    // Construct prompt
    let prompt = `Analyze and correct the following email text:
---
${emailText}
---

Goal: Perform grammar checking, spell-checking, format refinement, and tone adaptation.
`;

    if (targetTone && targetTone !== "original") {
      prompt += `\nAdjust the style and tone to be: **${targetTone}**. Make structural, greeting, body, and sign-off adjustments appropriate for this target tone.`;
    }

    if (customInstructions) {
      prompt += `\nApply these additional user instructions: ${customInstructions}`;
    }

    prompt += `\n\nProvide the analysis in structured JSON matching the requested response schema. Match all misspelled phrases, bad phrasing, or incorrect grammar in the corrections list.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `You are an expert executive email copywriter, grammar coach, and formatting assistant.
Your job is to read user drafts and return three key components:
1. A perfected, completely written email ('correctedText') honoring the requested tone and format. Maintain clear paragraph breaks with dual newlines.
2. A detailed log of specific changes ('corrections'). Each correction has the exact original substring, the corrected alternative, the type ('grammar', 'spelling', 'formatting', 'tone'), and a clear, objective human explanation.
3. Ratings of tone traits (from 0 to 100) representing the corrected result: professional, friendly, clarity, persuasiveness.
4. Summary feedback and suggestions for formatting or content updates.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            correctedText: {
              type: Type.STRING,
              description: "The fully corrected, updated, and formatted email ready to be copied.",
            },
            corrections: {
              type: Type.ARRAY,
              description: "Specific grammar, spelling, punctuation, or formatting edits made.",
              items: {
                type: Type.OBJECT,
                properties: {
                  original: {
                    type: Type.STRING,
                    description: "The specific word, phrase, or sentence in the original text that was corrected.",
                  },
                  corrected: {
                    type: Type.STRING,
                    description: "The recommended correction or phrasing.",
                  },
                  type: {
                    type: Type.STRING,
                    description: "The type of correction: 'grammar', 'spelling', 'punctuation', 'formatting', or 'tone'.",
                  },
                  explanation: {
                    type: Type.STRING,
                    description: "A short, actionable explanation of why this was changed.",
                  },
                },
                required: ["original", "corrected", "type", "explanation"],
              },
            },
            toneAnalysis: {
              type: Type.OBJECT,
              description: "Numeric analysis from 0 to 100 of academic/writing characteristics.",
              properties: {
                professional: { type: Type.INTEGER },
                friendly: { type: Type.INTEGER },
                clarity: { type: Type.INTEGER },
                persuasiveness: { type: Type.INTEGER },
              },
              required: ["professional", "friendly", "clarity", "persuasiveness"],
            },
            overallSuggestions: {
              type: Type.STRING,
              description: "High-level visual formatting advice, structural assessment, or tips.",
            },
          },
          required: [
            "correctedText",
            "corrections",
            "toneAnalysis",
            "overallSuggestions",
          ],
        },
      },
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("Empty response received from the Gemini model.");
    }

    const parsedData = JSON.parse(jsonText.trim());
    return res.json(parsedData);

  } catch (error: any) {
    console.error("Gemini Grammar & Format checking error:", error);
    return res.status(500).json({
      error: "Failed to proofread email. Check your Gemini API key or request parameters.",
      details: error.message || String(error),
    });
  }
});

// Provide a health status endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", keyConfigured: !!process.env.GEMINI_API_KEY });
});

// ----------------------------------------------------
// VITE CLIENT INTEGRATION
// ----------------------------------------------------
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    // Dynamically import Vite server dependencies for development environment
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    // Mount Vite middleware
    app.use(vite.middlewares);
  } else {
    // Serve static files in production mode
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
}

setupVite().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Email Grammar Backend Dev Server launched on http://0.0.0.0:${PORT}`);
  });
});
