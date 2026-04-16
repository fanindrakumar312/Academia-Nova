import { Router, type IRouter } from "express";
import { eq, desc, count } from "drizzle-orm";
import { db, studentsTable, sessionsTable, quizzesTable, messagesTable } from "@workspace/db";
import { GetStudentAnalyticsParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/students/:id/analytics", async (req, res): Promise<void> => {
  const params = GetStudentAnalyticsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, params.data.id));
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  const completedQuizzes = await db.select().from(quizzesTable)
    .where(eq(quizzesTable.studentId, params.data.id))
    .orderBy(quizzesTable.createdAt);

  const scoreHistory = [
    ...student.previousScores,
    ...completedQuizzes
      .filter(q => q.score != null)
      .map(q => parseFloat(String(q.score ?? "0")))
  ];

  const examReadiness = scoreHistory.length > 0
    ? scoreHistory.slice(-3).reduce((a, b) => a + b, 0) / Math.min(scoreHistory.length, 3)
    : 50;

  const improvementRate = scoreHistory.length >= 2
    ? scoreHistory[scoreHistory.length - 1] - scoreHistory[scoreHistory.length - 2]
    : 0;

  const weakTopicsCount = student.weakTopics.length;

  let riskLevel: string;
  if (examReadiness >= 75 && weakTopicsCount <= 2) {
    riskLevel = "Low";
  } else if (examReadiness >= 50 || (improvementRate > 0 && weakTopicsCount <= 4)) {
    riskLevel = "Moderate";
  } else {
    riskLevel = "High";
  }

  const allTopics = [student.subject + " Fundamentals", "Problem Solving", "Applied Theory", "Practice Problems"];
  const strengths = allTopics.filter((_, i) => i < Math.max(1, Math.ceil((examReadiness / 100) * allTopics.length)));
  const weakAreas = student.weakTopics.slice(0, 4);

  const weeklyStudyStrategy = `Focus ${Math.ceil(student.availableStudyHoursPerWeek * 0.4)}h/week on weak topics (${student.weakTopics.slice(0, 2).join(", ")}), ${Math.ceil(student.availableStudyHoursPerWeek * 0.35)}h on practice problems, and ${Math.floor(student.availableStudyHoursPerWeek * 0.25)}h on review.`;

  res.json({
    studentId: params.data.id,
    examReadiness: Math.min(100, Math.max(0, Math.round(examReadiness))),
    improvementRate: Math.round(improvementRate * 10) / 10,
    riskLevel,
    scoreHistory,
    strengths,
    weakAreas,
    weeklyStudyStrategy,
  });
});

router.get("/analytics/summary", async (req, res): Promise<void> => {
  const [students, sessionsRows, quizzesRows] = await Promise.all([
    db.select().from(studentsTable),
    db.select().from(sessionsTable),
    db.select().from(quizzesTable),
  ]);

  const totalStudents = students.length;
  const totalSessions = sessionsRows.length;
  const totalQuizzes = quizzesRows.length;

  const scoredQuizzes = quizzesRows.filter(q => q.score != null);
  const avgScore = scoredQuizzes.length > 0
    ? scoredQuizzes.reduce((sum, q) => sum + parseFloat(String(q.score ?? "0")), 0) / scoredQuizzes.length
    : 0;

  const subjectMap: Record<string, number> = {};
  for (const s of students) {
    subjectMap[s.subject] = (subjectMap[s.subject] || 0) + 1;
  }
  const subjectDistribution = Object.entries(subjectMap).map(([subject, count]) => ({ subject, count }));

  const riskCounts = { low: 0, moderate: 0, high: 0 };
  for (const student of students) {
    const scores = student.previousScores as number[];
    const examReadiness = scores.length > 0
      ? scores.slice(-3).reduce((a, b) => a + b, 0) / Math.min(scores.length, 3)
      : 50;
    const weakTopicsCount = (student.weakTopics as string[]).length;

    if (examReadiness >= 75 && weakTopicsCount <= 2) {
      riskCounts.low++;
    } else if (examReadiness >= 50 || weakTopicsCount <= 4) {
      riskCounts.moderate++;
    } else {
      riskCounts.high++;
    }
  }

  const recentSessions = sessionsRows.slice(-5).reverse().map(s => {
    const student = students.find(st => st.id === s.studentId);
    return {
      type: "session" as const,
      description: `Started tutor session on "${s.topic}"`,
      timestamp: typeof s.createdAt === "string" ? s.createdAt : new Date(s.createdAt).toISOString(),
      studentName: student?.name || "Unknown Student",
    };
  });

  const recentQuizzes = quizzesRows.slice(-5).reverse().map(q => {
    const student = students.find(st => st.id === q.studentId);
    return {
      type: "quiz" as const,
      description: `Completed quiz on "${q.topic}" with score ${q.score != null ? parseFloat(String(q.score)).toFixed(0) + "%" : "N/A"}`,
      timestamp: typeof q.createdAt === "string" ? q.createdAt : new Date(q.createdAt).toISOString(),
      studentName: student?.name || "Unknown Student",
    };
  });

  const recentActivity = [...recentSessions, ...recentQuizzes]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 10);

  res.json({
    totalStudents,
    totalSessions,
    totalQuizzes,
    avgScore: Math.round(avgScore * 10) / 10,
    subjectDistribution,
    riskDistribution: riskCounts,
    recentActivity,
  });
});

export default router;
