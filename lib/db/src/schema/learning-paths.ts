import { pgTable, serial, integer, jsonb, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { studentsTable } from "./students";

export type LearningPhase = {
  phaseNumber: number;
  title: string;
  topics: string[];
  learningObjectives: string[];
  studyHours: number;
  practiceType: string;
  masteryCheckpoint: string;
  bloomsLevel: string;
};

export const learningPathsTable = pgTable("learning_paths", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => studentsTable.id),
  phases: jsonb("phases").notNull().$type<LearningPhase[]>().default([]),
  revisionStrategy: text("revision_strategy").notNull(),
  generatedAt: timestamp("generated_at", { mode: "string", withTimezone: true }).notNull().defaultNow(),
});

export const insertLearningPathSchema = createInsertSchema(learningPathsTable).omit({ id: true, generatedAt: true });
export type InsertLearningPath = z.infer<typeof insertLearningPathSchema>;
export type LearningPath = typeof learningPathsTable.$inferSelect;
