import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertTranslationSchema, insertFavoriteSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Admin middleware - check if user is admin
  const isAdmin = async (req: any, res: any, next: any) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !user.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      next();
    } catch (error) {
      res.status(500).json({ message: "Error checking admin status" });
    }
  };

  // Admin routes
  app.get('/api/admin/users', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get('/api/admin/stats', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const stats = await storage.getUserStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.get('/api/admin/translation-stats', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const stats = await storage.getTranslationStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching translation stats:", error);
      res.status(500).json({ message: "Failed to fetch translation stats" });
    }
  });

  // Translation routes
  app.post('/api/translate', isAuthenticated, async (req: any, res) => {
    try {
      const { text } = req.body;
      
      if (!text) {
        return res.status(400).json({ message: "Text is required" });
      }

      // Simulate translation (replace with actual translation service)
      const translatedText = `Translated: ${text}`;
      
      const userId = req.user.claims.sub;
      const translation = await storage.createTranslation({
        userId,
        originalText: text,
        translatedText,
      });

      res.json({
        id: translation.id,
        translated_text: translatedText,
      });
    } catch (error) {
      console.error("Translation error:", error);
      res.status(500).json({ message: "Translation failed" });
    }
  });

  app.get('/api/history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const translations = await storage.getTranslationsByUser(userId);
      
      const history = translations.map(t => ({
        _id: t.id,
        original_text: t.originalText,
        translated_text: t.translatedText,
        timestamp: t.createdAt,
      }));
      
      res.json(history);
    } catch (error) {
      console.error("Error fetching history:", error);
      res.status(500).json({ message: "Failed to fetch history" });
    }
  });

  app.delete('/api/history/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      await storage.deleteTranslation(userId, id);
      res.json({ message: "History item deleted" });
    } catch (error) {
      console.error("Error deleting history item:", error);
      res.status(500).json({ message: "Failed to delete history item" });
    }
  });

  app.delete('/api/history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.clearUserHistory(userId);
      res.json({ message: "All history cleared" });
    } catch (error) {
      console.error("Error clearing history:", error);
      res.status(500).json({ message: "Failed to clear history" });
    }
  });

  // Favorites routes
  app.get('/api/favorites', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const favorites = await storage.getFavoritesByUser(userId);
      
      const formattedFavorites = favorites.map(f => ({
        _id: f.id,
        original_text: f.translation.originalText,
        translated_text: f.translation.translatedText,
        timestamp: f.createdAt,
      }));
      
      res.json(formattedFavorites);
    } catch (error) {
      console.error("Error fetching favorites:", error);
      res.status(500).json({ message: "Failed to fetch favorites" });
    }
  });

  app.post('/api/favorite', isAuthenticated, async (req: any, res) => {
    try {
      const { id: translationId } = req.body;
      const userId = req.user.claims.sub;
      
      if (!translationId) {
        return res.status(400).json({ message: "Translation ID is required" });
      }

      await storage.createFavorite({ userId, translationId });
      res.json({ message: "Added to favorites" });
    } catch (error) {
      console.error("Error adding favorite:", error);
      res.status(500).json({ message: "Failed to add favorite" });
    }
  });

  // Alternative favorites endpoint that creates translation and favorite in one go
  app.post('/api/favorites', isAuthenticated, async (req: any, res) => {
    try {
      const { original, translated, sourceLanguage, targetLanguage } = req.body;
      const userId = req.user.claims.sub;
      
      // First create the translation
      const translation = await storage.createTranslation({
        userId,
        originalText: original,
        translatedText: translated,
        sourceLanguage: sourceLanguage || 'so',
        targetLanguage: targetLanguage || 'en'
      });

      // Add to favorites
      const favorite = await storage.createFavorite({ userId, translationId: translation.id });
      res.json({ 
        message: "Added to favorites",
        favorite: {
          _id: favorite.id,
          original_text: translation.originalText,
          translated_text: translation.translatedText,
          timestamp: favorite.createdAt
        }
      });
    } catch (error) {
      console.error("Error adding to favorites:", error);
      res.status(500).json({ message: "Failed to add to favorites" });
    }
  });

  app.delete('/api/favorites/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.removeFavorite(id);
      res.json({ message: "Favorite removed" });
    } catch (error) {
      console.error("Error removing favorite:", error);
      res.status(500).json({ message: "Failed to remove favorite" });
    }
  });

  app.delete('/api/favorites', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.clearUserFavorites(userId);
      res.json({ message: "All favorites cleared" });
    } catch (error) {
      console.error("Error clearing favorites:", error);
      res.status(500).json({ message: "Failed to clear favorites" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
