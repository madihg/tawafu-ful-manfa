import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const poemLines = pgTable("poem_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  text: text("text").notNull(),
  lineNumber: integer("line_number").notNull(),
});

export const translations = pgTable("translations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  originalText: text("original_text").notNull(),
  literalTranslation: text("literal_translation").notNull(),
  poeticTranslation: text("poetic_translation").notNull(),
  modernTranslation: text("modern_translation").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertPoemLineSchema = createInsertSchema(poemLines).pick({
  text: true,
  lineNumber: true,
});

export const insertTranslationSchema = createInsertSchema(translations).pick({
  originalText: true,
  literalTranslation: true,
  poeticTranslation: true,
  modernTranslation: true,
});

export const translateRequestSchema = z.object({
  text: z.string().min(1, "Text is required"),
  targetLanguage: z.string().min(1, "Target language is required"),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertPoemLine = z.infer<typeof insertPoemLineSchema>;
export type PoemLine = typeof poemLines.$inferSelect;
export type InsertTranslation = z.infer<typeof insertTranslationSchema>;
export type Translation = typeof translations.$inferSelect;
export type TranslateRequest = z.infer<typeof translateRequestSchema>;
