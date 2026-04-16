import { useState } from "react";
import { Link, useParams, useLocation } from "wouter";
import {
  useGetStudent,
  useGetStudentLearningPath,
  useGenerateLearningPath,
  useListStudentSessions,
  useListStudentQuizzes,
  useGetStudentAnalytics,
  getGetStudentLearningPathQueryKey,
  getListStudentSessionsQueryKey,
  getGetStudentAnalyticsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Brain, MessageSquare, FileQuestion, BarChart2, Plus, Sparkles, Clock, BookOpen, ChevronRight, TrendingUp } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { formatDistanceToNow } from "date-fns";
import { useToast } from "@/hooks/use-toast";

const SUBJECT_COLORS: Record<string, string> = {
  "Machine Learning": "bg-blue-100 text-blue-700",
  "Deep Learning": "bg-purple-100 text-purple-700",
  "Natural Language Processing": "bg-teal-100 text-teal-700",
};

const LEVEL_COLORS: Record<string, string> = {
  Beginner: "bg-orange-50 text-orange-700 border border-orange-200",
  Intermediate: "bg-blue-50 text-blue-700 border border-blue-200",
  Advanced: "bg-purple-50 text-purple-700 border border-purple-200",
};

const RISK_COLORS: Record<string, string> = {
  Low: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  Moderate: "bg-amber-50 text-amber-700 border border-amber-200",
  High: "bg-red-50 text-red-700 border border-red-200",
};

const DIFFICULTY_COLORS: Record<string, string> = {
  Beginner: "bg-orange-50 text-orange-700",
  Intermediate: "bg-blue-50 text-blue-700",
  Advanced: "bg-purple-50 text-purple-700",
};

function getInitials(name: string) {
  return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
}

export default function StudentProfile() {
  const params = useParams<{ id: string }>();
  const studentId = parseInt(params.id, 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: student, isLoading: studentLoading } = useGetStudent(studentId, {
    query: { enabled: !!studentId, queryKey: ["getStudent", studentId] }
  });
  const { data: learningPath, isLoading: pathLoading } = useGetStudentLearningPath(studentId, {
    query: { enabled: !!studentId, queryKey: getGetStudentLearningPathQueryKey(studentId), retry: false }
  });
  const { data: sessions, isLoading: sessionsLoading } = useListStudentSessions(studentId, {
    query: { enabled: !!studentId, queryKey: getListStudentSessionsQueryKey(studentId) }
  });
  const { data: quizzes, isLoading: quizzesLoading } = useListStudentQuizzes(studentId, {
    query: { enabled: !!studentId, queryKey: ["listStudentQuizzes", studentId] }
  });
  const { data: analytics, isLoading: analyticsLoading } = useGetStudentAnalytics(studentId, {
    query: { enabled: !!studentId, queryKey: getGetStudentAnalyticsQueryKey(studentId) }
  });
  const generatePath = useGenerateLearningPath();

  const handleGeneratePath = () => {
    generatePath.mutate({ id: studentId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetStudentLearningPathQueryKey(studentId) });
        toast({ title: "Learning path generated", description: "AI has created a personalized learning path." });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to generate learning path.", variant: "destructive" });
      },
    });
  };

  if (studentLoading) {
    return (
      <div className="p-6 space-y-4">
        <div className="h-32 bg-card border rounded-xl animate-pulse" />
        <div className="h-64 bg-card border rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!student) {
    return (
      <div className="p-6">
        <p className="text-muted-foreground">Student not found.</p>
        <Link href="/students"><Button className="mt-4">Back to Students</Button></Link>
      </div>
    );
  }

  const riskLevel = analytics?.riskLevel || "Moderate";

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/students">
          <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Students
          </button>
        </Link>
      </div>

      {/* Profile Header */}
      <div className="bg-card border rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-white font-bold text-xl font-mono flex-shrink-0">
            {getInitials(student.name)}
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="font-serif text-2xl font-bold text-foreground">{student.name}</h1>
                <p className="text-sm text-muted-foreground mt-0.5">{student.educationLevel} · {student.subject}</p>
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${RISK_COLORS[riskLevel]}`}>
                {riskLevel} Risk
              </span>
            </div>
            <div className="flex items-center gap-3 mt-3 flex-wrap">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${SUBJECT_COLORS[student.subject] || "bg-muted text-muted-foreground"}`}>
                {student.subject}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${LEVEL_COLORS[student.currentLevel] || ""}`}>
                {student.currentLevel}
              </span>
              <span className="text-xs text-muted-foreground">
                <Clock className="w-3 h-3 inline mr-1" />
                {student.availableStudyHoursPerWeek}h/week
              </span>
            </div>
            <div className="mt-3 text-sm text-foreground/80 line-clamp-2">{student.goal}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="learning-path">
        <TabsList className="w-full justify-start">
          <TabsTrigger value="learning-path" className="gap-2"><Brain className="w-4 h-4" />Learning Path</TabsTrigger>
          <TabsTrigger value="sessions" className="gap-2"><MessageSquare className="w-4 h-4" />Sessions</TabsTrigger>
          <TabsTrigger value="quizzes" className="gap-2"><FileQuestion className="w-4 h-4" />Quizzes</TabsTrigger>
          <TabsTrigger value="analytics" className="gap-2"><BarChart2 className="w-4 h-4" />Analytics</TabsTrigger>
        </TabsList>

        {/* Learning Path Tab */}
        <TabsContent value="learning-path" className="mt-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif font-semibold text-foreground">Personalized Learning Path</h2>
            <Button
              size="sm"
              onClick={handleGeneratePath}
              disabled={generatePath.isPending}
              data-testid="btn-generate-path"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              {generatePath.isPending ? "Generating..." : "Generate New Path"}
            </Button>
          </div>

          {pathLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <div key={i} className="h-32 bg-card border rounded-xl animate-pulse" />)}
            </div>
          ) : learningPath ? (
            <div className="space-y-4">
              {learningPath.phases.map((phase, i) => (
                <div key={phase.phaseNumber} data-testid={`phase-${phase.phaseNumber}`} className="bg-card border rounded-xl p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary text-white text-sm font-bold flex items-center justify-center">
                        {phase.phaseNumber}
                      </div>
                      <div>
                        <h3 className="font-serif font-semibold text-foreground">{phase.title}</h3>
                        <span className="text-xs text-muted-foreground">{phase.bloomsLevel}</span>
                      </div>
                    </div>
                    <span className="text-xs bg-muted px-2 py-1 rounded font-mono">{phase.studyHours}h</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {phase.topics.map(t => (
                      <span key={t} className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">{t}</span>
                    ))}
                  </div>
                  <div className="space-y-1 mb-3">
                    {phase.learningObjectives.map((obj, j) => (
                      <div key={j} className="flex items-start gap-2 text-xs text-muted-foreground">
                        <ChevronRight className="w-3 h-3 mt-0.5 flex-shrink-0 text-primary" />
                        {obj}
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground border-t pt-3">
                    <span><span className="font-medium text-foreground">Practice:</span> {phase.practiceType}</span>
                    <span><span className="font-medium text-foreground">Checkpoint:</span> {phase.masteryCheckpoint}</span>
                  </div>
                </div>
              ))}
              {learningPath.revisionStrategy && (
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                  <div className="text-xs font-semibold text-primary mb-1 uppercase tracking-wide">Revision Strategy</div>
                  <p className="text-sm text-foreground/80">{learningPath.revisionStrategy}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-card border rounded-xl p-12 text-center">
              <Brain className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">No learning path yet. Generate one using AI.</p>
            </div>
          )}
        </TabsContent>

        {/* Sessions Tab */}
        <TabsContent value="sessions" className="mt-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif font-semibold text-foreground">Tutor Sessions</h2>
            <Link href={`/students/${studentId}/tutor`}>
              <Button size="sm" data-testid="btn-new-session">
                <Plus className="w-4 h-4 mr-2" />
                Start New Session
              </Button>
            </Link>
          </div>

          {sessionsLoading ? (
            <div className="grid grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => <div key={i} className="h-32 bg-card border rounded-xl animate-pulse" />)}
            </div>
          ) : (sessions ?? []).length === 0 ? (
            <div className="bg-card border rounded-xl p-12 text-center">
              <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">No sessions yet. Start a new tutoring session.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {(sessions ?? []).map(session => (
                <div key={session.id} data-testid={`session-${session.id}`} className="bg-card border rounded-xl p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="font-medium text-sm text-foreground">{session.topic}</div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${SUBJECT_COLORS[session.subject] || "bg-muted text-muted-foreground"}`}>
                      {session.subject.split(" ")[0]}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground mb-3">
                    <MessageSquare className="w-3 h-3 inline mr-1" />
                    {session.messageCount} messages · {formatDistanceToNow(new Date(session.createdAt), { addSuffix: true })}
                  </div>
                  <Link href={`/students/${studentId}/tutor?session=${session.id}`}>
                    <Button size="sm" variant="outline" className="w-full" data-testid={`btn-view-session-${session.id}`}>
                      Continue Session
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Quizzes Tab */}
        <TabsContent value="quizzes" className="mt-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif font-semibold text-foreground">Quizzes</h2>
            <Link href={`/students/${studentId}/quiz/new`}>
              <Button size="sm" data-testid="btn-new-quiz">
                <Plus className="w-4 h-4 mr-2" />
                New Quiz
              </Button>
            </Link>
          </div>

          {quizzesLoading ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, i) => <div key={i} className="h-20 bg-card border rounded-xl animate-pulse" />)}
            </div>
          ) : (quizzes ?? []).length === 0 ? (
            <div className="bg-card border rounded-xl p-12 text-center">
              <FileQuestion className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">No quizzes yet. Generate your first AI quiz.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {(quizzes ?? []).map(quiz => (
                <div key={quiz.id} data-testid={`quiz-${quiz.id}`} className="bg-card border rounded-xl p-4 flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm text-foreground">{quiz.topic}</span>
                      <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${DIFFICULTY_COLORS[quiz.difficulty] || ""}`}>
                        {quiz.difficulty}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground">{quiz.questionCount} questions · {quiz.subject}</div>
                  </div>
                  {quiz.score != null ? (
                    <div className="font-mono text-2xl font-bold text-foreground">
                      {parseFloat(String(quiz.score)).toFixed(0)}%
                    </div>
                  ) : (
                    <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2 py-1 rounded">Pending</span>
                  )}
                  <Link href={`/quiz/${quiz.id}`}>
                    <Button size="sm" variant="outline" data-testid={`btn-view-quiz-${quiz.id}`}>
                      {quiz.score != null ? "View" : "Take Quiz"}
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="mt-4 space-y-4">
          <h2 className="font-serif font-semibold text-foreground">Performance Analytics</h2>

          {analyticsLoading ? (
            <div className="grid grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-card border rounded-xl animate-pulse" />)}
            </div>
          ) : analytics ? (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-card border rounded-xl p-4">
                  <div className="text-xs text-muted-foreground mb-1">Exam Readiness</div>
                  <div className="font-mono text-3xl font-bold text-foreground">{analytics.examReadiness}%</div>
                  <div className="w-full bg-muted rounded-full h-1.5 mt-2">
                    <div
                      className="h-1.5 rounded-full bg-primary"
                      style={{ width: `${analytics.examReadiness}%` }}
                    />
                  </div>
                </div>
                <div className="bg-card border rounded-xl p-4">
                  <div className="text-xs text-muted-foreground mb-1">Improvement Rate</div>
                  <div className={`font-mono text-3xl font-bold ${analytics.improvementRate >= 0 ? "text-emerald-600" : "text-destructive"}`}>
                    {analytics.improvementRate >= 0 ? "+" : ""}{analytics.improvementRate}%
                  </div>
                  <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                    <TrendingUp className={`w-3 h-3 ${analytics.improvementRate >= 0 ? "text-emerald-500" : "text-destructive rotate-180"}`} />
                    vs previous quiz
                  </div>
                </div>
                <div className="bg-card border rounded-xl p-4">
                  <div className="text-xs text-muted-foreground mb-1">Risk Level</div>
                  <span className={`inline-block text-sm px-3 py-1 rounded-full font-semibold mt-1 border ${RISK_COLORS[analytics.riskLevel] || ""}`}>
                    {analytics.riskLevel}
                  </span>
                  <div className="text-xs text-muted-foreground mt-2">{analytics.weeklyStudyStrategy.slice(0, 60)}...</div>
                </div>
              </div>

              {/* Score History Chart */}
              {analytics.scoreHistory.length > 1 && (
                <div className="bg-card border rounded-xl p-5">
                  <h3 className="font-serif font-semibold text-foreground mb-4">Score History</h3>
                  <ResponsiveContainer width="100%" height={180}>
                    <LineChart data={analytics.scoreHistory.map((s, i) => ({ quiz: `Q${i + 1}`, score: s }))}>
                      <XAxis dataKey="quiz" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }}
                        formatter={(v: number) => [`${v}%`, "Score"]}
                      />
                      <Line type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4, fill: "hsl(var(--primary))" }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-card border rounded-xl p-4">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Strengths</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {analytics.strengths.map(s => (
                      <span key={s} className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded">{s}</span>
                    ))}
                  </div>
                </div>
                <div className="bg-card border rounded-xl p-4">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Weak Areas</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {analytics.weakAreas.map(w => (
                      <span key={w} className="text-xs bg-red-50 text-red-700 border border-red-200 px-2 py-0.5 rounded">{w}</span>
                    ))}
                    {analytics.weakAreas.length === 0 && <span className="text-xs text-muted-foreground">No identified weak areas</span>}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-card border rounded-xl p-12 text-center">
              <BarChart2 className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">Analytics not available yet.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
