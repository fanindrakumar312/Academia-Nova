import { pgTable, serial, text, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const studentsTable = pgTable("students", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  age: integer("age").notNull(),
  educationLevel: text("education_level").notNull(),
  subject: text("subject").notNull(),
  currentLevel: text("current_level").notNull(),
  goal: text("goal").notNull(),
  examDate: text("exam_date"),
  weakTopics: jsonb("weak_topics").notNull().$type<string[]>().default([]),
  previousScores: jsonb("previous_scores").notNull().$type<number[]>().default([]),
  preferredLearningStyle: text("preferred_learning_style").notNull(),
  availableStudyHoursPerWeek: integer("available_study_hours_per_week").notNull(),
  createdAt: timestamp("created_at", { mode: "string", withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "string", withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date().toISOString()),
});

export const insertStudentSchema = createInsertSchema(studentsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type Student = typeof studentsTable.$inferSelect;
