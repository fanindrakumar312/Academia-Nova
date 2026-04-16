import { pgTable, serial, text, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export type CourseTopic = {
  key: string;
  title: string;
};

export type CourseModule = {
  id: string;
  title: string;
  topics: CourseTopic[];
};

export const coursesTable = pgTable("courses", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  subject: text("subject").notNull(),
  description: text("description").notNull(),
  level: text("level").notNull(),
  totalHours: integer("total_hours").notNull(),
  topicCount: integer("topic_count").notNull(),
  tags: jsonb("tags").notNull().$type<string[]>().default([]),
  modules: jsonb("modules").notNull().$type<CourseModule[]>().default([]),
  createdAt: timestamp("created_at", { mode: "string", withTimezone: true }).notNull().defaultNow(),
});

export const insertCourseSchema = createInsertSchema(coursesTable).omit({ id: true, createdAt: true });
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type Course = typeof coursesTable.$inferSelect;
