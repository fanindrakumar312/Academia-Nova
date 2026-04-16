import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, studentsTable, learningPathsTable } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import { GetStudentLearningPathParams, GenerateLearningPathParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/students/:id/learning-path", async (req, res): Promise<void> => {
  const params = GetStudentLearningPathParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [path] = await db.select().from(learningPathsTable)
    .where(eq(learningPathsTable.studentId, params.data.id))
    .orderBy(desc(learningPathsTable.generatedAt))
    .limit(1);

  if (!path) {
    res.status(404).json({ error: "Learning path not found" });
    return;
  }

  res.json(path);
});

router.post("/students/:id/learning-path", async (req, res): Promise<void> => {
  const params = GenerateLearningPathParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, params.data.id));
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  const systemPrompt = `You are an Advanced Educational Intelligence System using Bloom's Taxonomy to create personalized learning paths.
Generate a structured learning path with 4-6 phases that progresses from foundational to advanced concepts.
Prioritize weak topics first. Each phase should build on the previous one using Bloom's Taxonomy levels.
Return ONLY valid JSON in this exact format:
{
  "phases": [
    {
      "phaseNumber": 1,
      "title": "Phase title",
      "topics": ["topic1", "topic2"],
      "learningObjectives": ["objective1", "objective2"],
      "studyHours": 10,
      "practiceType": "Practice method description",
      "masteryCheckpoint": "How to verify mastery",
      "bloomsLevel": "Remember|Understand|Apply|Analyze|Evaluate|Create"
    }
  ],
  "revisionStrategy": "Overall revision strategy for the student"
}`;

  const userMessage = `Create a personalized learning path for ${student.name}:
- Subject: ${student.subject}
- Current Level: ${student.currentLevel}
- Goal: ${student.goal}
- Weak Topics: ${student.weakTopics.join(", ")}
- Available Study Hours/Week: ${student.availableStudyHoursPerWeek}
- Learning Style: ${student.preferredLearningStyle}
- Exam Date: ${student.examDate || "Not specified"}`;

  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage }
    ]
  });

  let parsed;
  try {
    const content = completion.choices[0].message.content ?? "{}";
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    parsed = JSON.parse(jsonMatch ? jsonMatch[0] : content);
  } catch {
    res.status(500).json({ error: "Failed to parse AI response" });
    return;
  }

  const [path] = await db.insert(learningPathsTable).values({
    studentId: student.id,
    phases: parsed.phases,
    revisionStrategy: parsed.revisionStrategy,
  }).returning();

  res.status(201).json(path);
});

export default router;
