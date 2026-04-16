import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, studentsTable, quizzesTable, quizQuestionsTable } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import {
  ListStudentQuizzesParams,
  GenerateQuizParams,
  GenerateQuizBody,
  GetQuizParams,
  SubmitQuizParams,
  SubmitQuizBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/students/:id/quizzes", async (req, res): Promise<void> => {
  const params = ListStudentQuizzesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const quizzes = await db.select().from(quizzesTable)
    .where(eq(quizzesTable.studentId, params.data.id))
    .orderBy(quizzesTable.createdAt);

  res.json(quizzes);
});

router.post("/students/:id/quizzes", async (req, res): Promise<void> => {
  const params = GenerateQuizParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = GenerateQuizBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, params.data.id));
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  const systemPrompt = `You are an expert quiz generator for university-level education. 
Generate a comprehensive quiz with exactly ${parsed.data.questionCount} questions distributed across these 5 sections:
1. Conceptual Understanding (20% of questions)
2. Applied Knowledge (30% of questions)
3. Analytical Reasoning (25% of questions)
4. Real-world Applications (15% of questions)
5. Challenge Problems (10% of questions)

Marks per question: 1-5 based on complexity (simple=1, moderate=2-3, complex=4-5).
For multiple choice questions, provide 4 options. For open-ended, set options to null.

Return ONLY valid JSON:
{
  "questions": [
    {
      "questionNumber": 1,
      "section": "Conceptual Understanding",
      "question": "Question text",
      "options": ["A) option1", "B) option2", "C) option3", "D) option4"],
      "marks": 2,
      "correctAnswer": "A) option1"
    }
  ]
}`;

  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Generate a ${parsed.data.difficulty} level quiz on "${parsed.data.topic}" in ${parsed.data.subject} for a ${student.currentLevel} student.` }
    ]
  });

  let aiQuestions;
  try {
    const content = completion.choices[0].message.content ?? "{}";
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    aiQuestions = JSON.parse(jsonMatch ? jsonMatch[0] : content);
  } catch {
    res.status(500).json({ error: "Failed to parse AI response" });
    return;
  }

  const [quiz] = await db.insert(quizzesTable).values({
    studentId: params.data.id,
    topic: parsed.data.topic,
    subject: parsed.data.subject,
    difficulty: parsed.data.difficulty,
    questionCount: parsed.data.questionCount,
  }).returning();

  const questionsToInsert = aiQuestions.questions.map((q: {
    questionNumber: number;
    section: string;
    question: string;
    options?: string[] | null;
    marks: number;
    correctAnswer?: string | null;
  }) => ({
    quizId: quiz.id,
    questionNumber: q.questionNumber,
    section: q.section,
    question: q.question,
    options: q.options ?? null,
    marks: q.marks,
    correctAnswer: q.correctAnswer ?? null,
  }));

  const questions = await db.insert(quizQuestionsTable).values(questionsToInsert).returning();

  res.status(201).json({ ...quiz, questions });
});

router.get("/quizzes/:id", async (req, res): Promise<void> => {
  const params = GetQuizParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [quiz] = await db.select().from(quizzesTable).where(eq(quizzesTable.id, params.data.id));
  if (!quiz) {
    res.status(404).json({ error: "Quiz not found" });
    return;
  }

  const questions = await db.select().from(quizQuestionsTable)
    .where(eq(quizQuestionsTable.quizId, params.data.id))
    .orderBy(quizQuestionsTable.questionNumber);

  res.json({ ...quiz, questions });
});

router.post("/quizzes/:id/submit", async (req, res): Promise<void> => {
  const params = SubmitQuizParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = SubmitQuizBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [quiz] = await db.select().from(quizzesTable).where(eq(quizzesTable.id, params.data.id));
  if (!quiz) {
    res.status(404).json({ error: "Quiz not found" });
    return;
  }

  const questions = await db.select().from(quizQuestionsTable)
    .where(eq(quizQuestionsTable.quizId, params.data.id))
    .orderBy(quizQuestionsTable.questionNumber);

  let totalMarks = 0;
  let earnedMarks = 0;

  for (const answer of parsed.data.answers) {
    const question = questions.find(q => q.id === answer.questionId);
    if (!question) continue;

    const isCorrect = question.correctAnswer != null &&
      answer.answer.trim().toLowerCase() === question.correctAnswer.trim().toLowerCase();

    await db.update(quizQuestionsTable)
      .set({
        userAnswer: answer.answer,
        isCorrect: isCorrect ? "true" : "false",
      })
      .where(eq(quizQuestionsTable.id, answer.questionId));

    totalMarks += question.marks;
    if (isCorrect) earnedMarks += question.marks;
  }

  const score = totalMarks > 0 ? (earnedMarks / totalMarks) * 100 : 0;

  await db.update(quizzesTable)
    .set({ score: score.toFixed(2), completedAt: new Date().toISOString() })
    .where(eq(quizzesTable.id, params.data.id));

  const updatedQuestions = await db.select().from(quizQuestionsTable)
    .where(eq(quizQuestionsTable.quizId, params.data.id))
    .orderBy(quizQuestionsTable.questionNumber);

  const wrongTopics = updatedQuestions
    .filter(q => q.isCorrect === "false")
    .map(q => q.section);
  const uniqueWrongTopics = [...new Set(wrongTopics)];

  const feedbackCompletion = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: [
      {
        role: "system",
        content: "You are an educational feedback expert. Provide concise, constructive feedback on quiz performance. Return valid JSON only: { \"feedback\": \"string\", \"knowledgeGaps\": [\"string\"], \"suggestions\": [\"string\"] }"
      },
      {
        role: "user",
        content: `Student scored ${score.toFixed(1)}% on a quiz about "${quiz.topic}" in ${quiz.subject}. Sections with wrong answers: ${uniqueWrongTopics.join(", ") || "None"}. Total questions: ${questions.length}, Correct: ${questions.filter(q => q.isCorrect === "true").length}`
      }
    ]
  });

  let feedback = { feedback: "Quiz submitted successfully.", knowledgeGaps: [] as string[], suggestions: [] as string[] };
  try {
    const content = feedbackCompletion.choices[0].message.content ?? "{}";
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    feedback = JSON.parse(jsonMatch ? jsonMatch[0] : content);
  } catch {
    // use default feedback
  }

  const [updatedQuiz] = await db.select().from(quizzesTable).where(eq(quizzesTable.id, params.data.id));

  res.json({
    quiz: { ...updatedQuiz, questions: updatedQuestions },
    feedback: feedback.feedback,
    knowledgeGaps: feedback.knowledgeGaps,
    suggestions: feedback.suggestions,
  });
});

export default router;
