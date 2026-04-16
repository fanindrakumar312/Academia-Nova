import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, studentProgressTable } from "@workspace/db";
import {
  GetStudentProgressParams,
  UpdateTopicProgressParams,
  UpdateTopicProgressBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/students/:id/progress", async (req, res): Promise<void> => {
  const params = GetStudentProgressParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const progress = await db.select().from(studentProgressTable)
    .where(eq(studentProgressTable.studentId, params.data.id));

  res.json(progress);
});

router.put("/students/:id/progress/:topicKey", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const topicKey = Array.isArray(req.params.topicKey) ? req.params.topicKey[0] : req.params.topicKey;
  const studentId = parseInt(rawId, 10);

  if (isNaN(studentId)) {
    res.status(400).json({ error: "Invalid student id" });
    return;
  }

  const parsed = UpdateTopicProgressBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db.select().from(studentProgressTable)
    .where(and(
      eq(studentProgressTable.studentId, studentId),
      eq(studentProgressTable.topicKey, topicKey)
    ));

  let record;
  if (existing.length > 0) {
    const [updated] = await db.update(studentProgressTable)
      .set({
        status: parsed.data.status,
        masteryScore: parsed.data.masteryScore != null ? String(parsed.data.masteryScore) : null,
        updatedAt: new Date().toISOString(),
      })
      .where(and(
        eq(studentProgressTable.studentId, studentId),
        eq(studentProgressTable.topicKey, topicKey)
      ))
      .returning();
    record = updated;
  } else {
    const [created] = await db.insert(studentProgressTable).values({
      studentId,
      courseId: parsed.data.courseId,
      topicKey,
      status: parsed.data.status,
      masteryScore: parsed.data.masteryScore != null ? String(parsed.data.masteryScore) : null,
    }).returning();
    record = created;
  }

  if (!record) {
    res.status(404).json({ error: "Progress record not found" });
    return;
  }

  res.json(record);
});

export default router;
