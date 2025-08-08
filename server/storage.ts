import {
  users,
  translations,
  favorites,
  type User,
  type UpsertUser,
  type Translation,
  type InsertTranslation,
  type Favorite,
  type InsertFavorite,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, count, sql, and, gte } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Admin operations
  getAllUsers(): Promise<User[]>;
  getUserStats(): Promise<{
    totalUsers: number;
    activeToday: number;
    totalTranslations: number;
    totalFavorites: number;
  }>;
  
  // Translation operations
  createTranslation(translation: InsertTranslation): Promise<Translation>;
  getTranslationsByUser(userId: string): Promise<Translation[]>;
  getAllTranslations(): Promise<Translation[]>;
  getTranslationStats(): Promise<{
    daily: { date: string; count: number }[];
    weekly: { week: string; count: number }[];
    monthly: { month: string; count: number }[];
  }>;
  
  // Favorite operations
  createFavorite(favorite: InsertFavorite): Promise<Favorite>;
  getFavoritesByUser(userId: string): Promise<(Favorite & { translation: Translation })[]>;
  removeFavorite(id: string): Promise<void>;
  clearUserFavorites(userId: string): Promise<void>;
  
  // History operations
  deleteTranslation(userId: string, translationId: string): Promise<void>;
  clearUserHistory(userId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async getUserStats(): Promise<{
    totalUsers: number;
    activeToday: number;
    totalTranslations: number;
    totalFavorites: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalUsersResult] = await db.select({ count: count() }).from(users);
    const [totalTranslationsResult] = await db.select({ count: count() }).from(translations);
    const [totalFavoritesResult] = await db.select({ count: count() }).from(favorites);
    
    // For activeToday, we'll count users who made translations today
    const [activeTodayResult] = await db
      .select({ count: count() })
      .from(translations)
      .where(gte(translations.createdAt, today));

    return {
      totalUsers: totalUsersResult.count,
      activeToday: activeTodayResult.count,
      totalTranslations: totalTranslationsResult.count,
      totalFavorites: totalFavoritesResult.count,
    };
  }

  // Translation operations
  async createTranslation(translation: InsertTranslation): Promise<Translation> {
    const [newTranslation] = await db
      .insert(translations)
      .values(translation)
      .returning();
    return newTranslation;
  }

  async getTranslationsByUser(userId: string): Promise<Translation[]> {
    return await db
      .select()
      .from(translations)
      .where(eq(translations.userId, userId))
      .orderBy(desc(translations.createdAt));
  }

  async getAllTranslations(): Promise<Translation[]> {
    return await db.select().from(translations).orderBy(desc(translations.createdAt));
  }

  async getTranslationStats(): Promise<{
    daily: { date: string; count: number }[];
    weekly: { week: string; count: number }[];
    monthly: { month: string; count: number }[];
  }> {
    // Get daily stats for last 7 days
    const dailyStats = await db
      .select({
        date: sql<string>`DATE(created_at)`,
        count: count(),
      })
      .from(translations)
      .where(gte(translations.createdAt, sql`NOW() - INTERVAL '7 days'`))
      .groupBy(sql`DATE(created_at)`)
      .orderBy(sql`DATE(created_at)`);

    // Get weekly stats for last 4 weeks
    const weeklyStats = await db
      .select({
        week: sql<string>`DATE_TRUNC('week', created_at)`,
        count: count(),
      })
      .from(translations)
      .where(gte(translations.createdAt, sql`NOW() - INTERVAL '4 weeks'`))
      .groupBy(sql`DATE_TRUNC('week', created_at)`)
      .orderBy(sql`DATE_TRUNC('week', created_at)`);

    // Get monthly stats for last 6 months
    const monthlyStats = await db
      .select({
        month: sql<string>`DATE_TRUNC('month', created_at)`,
        count: count(),
      })
      .from(translations)
      .where(gte(translations.createdAt, sql`NOW() - INTERVAL '6 months'`))
      .groupBy(sql`DATE_TRUNC('month', created_at)`)
      .orderBy(sql`DATE_TRUNC('month', created_at)`);

    return {
      daily: dailyStats,
      weekly: weeklyStats,
      monthly: monthlyStats,
    };
  }

  // Favorite operations
  async createFavorite(favorite: InsertFavorite): Promise<Favorite> {
    const [newFavorite] = await db
      .insert(favorites)
      .values(favorite)
      .returning();
    return newFavorite;
  }

  async getFavoritesByUser(userId: string): Promise<(Favorite & { translation: Translation })[]> {
    return await db
      .select({
        id: favorites.id,
        userId: favorites.userId,
        translationId: favorites.translationId,
        createdAt: favorites.createdAt,
        translation: translations,
      })
      .from(favorites)
      .innerJoin(translations, eq(favorites.translationId, translations.id))
      .where(eq(favorites.userId, userId))
      .orderBy(desc(favorites.createdAt));
  }

  async removeFavorite(id: string): Promise<void> {
    await db.delete(favorites).where(eq(favorites.id, id));
  }

  async clearUserFavorites(userId: string): Promise<void> {
    await db.delete(favorites).where(eq(favorites.userId, userId));
  }
  
  // History operations
  async deleteTranslation(userId: string, translationId: string): Promise<void> {
    await db.delete(translations).where(and(eq(translations.id, translationId), eq(translations.userId, userId)));
  }

  async clearUserHistory(userId: string): Promise<void> {
    await db.delete(translations).where(eq(translations.userId, userId));
  }
}

export const storage = new DatabaseStorage();
