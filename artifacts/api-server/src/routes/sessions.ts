import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, studentsTable, sessionsTable, messagesTable } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import {
  ListStudentSessionsParams,
  CreateSessionParams,
  CreateSessionBody,
  GetSessionParams,
  SendMessageParams,
  SendMessageBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/students/:id/sessions", async (req, res): Promise<void> => {
  const params = ListStudentSessionsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const sessions = await db.select({
    id: sessionsTable.id,
    studentId: sessionsTable.studentId,
    topic: sessionsTable.topic,
    subject: sessionsTable.subject,
    messageCount: sql<number>`cast(count(${messagesTable.id}) as int)`,
    createdAt: sessionsTable.createdAt,
    updatedAt: sessionsTable.updatedAt,
  })
    .from(sessionsTable)
    .leftJoin(messagesTable, eq(messagesTable.sessionId, sessionsTable.id))
    .where(eq(sessionsTable.studentId, params.data.id))
    .groupBy(sessionsTable.id)
    .orderBy(sessionsTable.createdAt);

  res.json(sessions);
});

router.post("/students/:id/sessions", async (req, res): Promise<void> => {
  const params = CreateSessionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = CreateSessionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, params.data.id));
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  const [session] = await db.insert(sessionsTable).values({
    studentId: params.data.id,
    topic: parsed.data.topic,
    subject: parsed.data.subject,
  }).returning();

  res.status(201).json(session);
});

router.get("/sessions/:id", async (req, res): Promise<void> => {
  const params = GetSessionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, params.data.id));
  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  const messages = await db.select().from(messagesTable)
    .where(eq(messagesTable.sessionId, params.data.id))
    .orderBy(messagesTable.createdAt);

  res.json({ ...session, messages });
});

router.post("/sessions/:id/messages", async (req, res): Promise<void> => {
  const params = SendMessageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, params.data.id));
  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, session.studentId));

  await db.insert(messagesTable).values({
    sessionId: params.data.id,
    role: "user",
    content: parsed.data.content,
  });

  const history = await db.select().from(messagesTable)
    .where(eq(messagesTable.sessionId, params.data.id))
    .orderBy(messagesTable.createdAt);

  const systemPrompt = `You are an expert AI tutor aligned with SDG 4: Quality Education. 
Student: ${student?.name || "Student"}, Level: ${student?.currentLevel || "Unknown"}, Subject: ${session.subject}
Current Topic: ${session.topic}
Weak Topics: ${student?.weakTopics?.join(", ") || "None identified"}
Learning Style: ${student?.preferredLearningStyle || "Mixed"}

Instructions:
- Give clear explanations with analogies and worked examples
- Ask follow-up questions to check understanding
- Correct misconceptions gently but clearly
- Adapt complexity to the student's current level
- Never give direct answers without explanation
- Promote academic integrity and deep understanding
- Maintain a supportive, encouraging academic tone`;

  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: [
      { role: "system", content: systemPrompt },
      ...history.map(m => ({ role: m.role as "user" | "assistant", content: m.content }))
    ]
  });

  const aiContent = completion.choices[0].message.content ?? "I apologize, I could not generate a response. Please try again.";

  const [aiMessage] = await db.insert(messagesTable).values({
    sessionId: params.data.id,
    role: "assistant",
    content: aiContent,
  }).returning();

  res.status(201).json(aiMessage);
});

export default router;
