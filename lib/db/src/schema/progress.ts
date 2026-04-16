import { pgTable, serial, integer, text, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { studentsTable } from "./students";
import { coursesTable } from "./courses";

export const studentProgressTable = pgTable("student_progress", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => studentsTable.id),
  courseId: integer("course_id").notNull().references(() => coursesTable.id),
  topicKey: text("topic_key").notNull(),
  status: text("status", { enum: ["not_started", "in_progress", "completed"] }).notNull().default("not_started"),
  masteryScore: numeric("mastery_score"),
  updatedAt: timestamp("updated_at", { mode: "string", withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date().toISOString()),
});

export const insertProgressSchema = createInsertSchema(studentProgressTable).omit({ id: true, updatedAt: true });
export type InsertProgress = z.infer<typeof insertProgressSchema>;
export type Progress = typeof studentProgressTable.$inferSelect;
