import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { translateRequestSchema } from "@shared/schema";
import { translateWithMultipleModels } from "./services/multimodel-translator";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all poem lines
  app.get("/api/poem-lines", async (req, res) => {
    try {
      const poemLines = await storage.getPoemLines();
      res.json(poemLines);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch poem lines" });
    }
  });

  // Translate a poem line
  app.post("/api/translate", async (req, res) => {
    try {
      const validatedData = translateRequestSchema.parse(req.body);
      
      // Check if translation already exists
      const existingTranslation = await storage.getTranslation(validatedData.text);
      if (existingTranslation) {
        return res.json({
          literal: existingTranslation.literalTranslation,
          poetic: existingTranslation.poeticTranslation,
          modern: existingTranslation.modernTranslation,
        });
      }

      // Get new translations from multiple AI models
      const translations = await translateWithMultipleModels(validatedData.text, validatedData.targetLanguage);
      
      // Store translation
      await storage.createTranslation({
        originalText: validatedData.text,
        literalTranslation: translations.literal,
        poeticTranslation: translations.poetic,
        modernTranslation: translations.modern,
      });

      res.json(translations);
    } catch (error) {
      console.error("Translation error:", error);
      if (error instanceof Error && error.message === "Failed to translate poetry line") {
        res.status(503).json({ message: "Translation service unavailable. Please try again later." });
      } else {
        res.status(400).json({ message: "Invalid request" });
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
