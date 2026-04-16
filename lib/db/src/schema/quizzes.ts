import { pgTable, serial, integer, text, numeric, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { studentsTable } from "./students";

export const quizzesTable = pgTable("quizzes", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => studentsTable.id),
  topic: text("topic").notNull(),
  subject: text("subject").notNull(),
  difficulty: text("difficulty").notNull(),
  questionCount: integer("question_count").notNull(),
  score: numeric("score"),
  completedAt: timestamp("completed_at", { mode: "string", withTimezone: true }),
  createdAt: timestamp("created_at", { mode: "string", withTimezone: true }).notNull().defaultNow(),
});

export const quizQuestionsTable = pgTable("quiz_questions", {
  id: serial("id").primaryKey(),
  quizId: integer("quiz_id").notNull().references(() => quizzesTable.id),
  questionNumber: integer("question_number").notNull(),
  section: text("section").notNull(),
  question: text("question").notNull(),
  options: jsonb("options").$type<string[] | null>(),
  marks: integer("marks").notNull(),
  correctAnswer: text("correct_answer"),
  userAnswer: text("user_answer"),
  isCorrect: text("is_correct"),
});

export const insertQuizSchema = createInsertSchema(quizzesTable).omit({ id: true, score: true, completedAt: true, createdAt: true });
export type InsertQuiz = z.infer<typeof insertQuizSchema>;
export type Quiz = typeof quizzesTable.$inferSelect;

export const insertQuizQuestionSchema = createInsertSchema(quizQuestionsTable).omit({ id: true });
export type InsertQuizQuestion = z.infer<typeof insertQuizQuestionSchema>;
export type QuizQuestion = typeof quizQuestionsTable.$inferSelect;
