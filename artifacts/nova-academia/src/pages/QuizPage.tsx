import { useState } from "react";
import { useParams, Link } from "wouter";
import { useGetQuiz, useSubmitQuiz, getGetQuizQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CheckCircle2, XCircle, AlertCircle, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const SECTION_COLORS: Record<string, string> = {
  "Conceptual Understanding": "bg-blue-50 text-blue-700 border-blue-200",
  "Applied Knowledge": "bg-teal-50 text-teal-700 border-teal-200",
  "Analytical Reasoning": "bg-purple-50 text-purple-700 border-purple-200",
  "Real-world Applications": "bg-amber-50 text-amber-700 border-amber-200",
  "Challenge Problems": "bg-red-50 text-red-700 border-red-200",
};

export default function QuizPage() {
  const params = useParams<{ id: string }>();
  const quizId = parseInt(params.id, 10);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: quiz, isLoading } = useGetQuiz(quizId, {
    query: { queryKey: getGetQuizQueryKey(quizId) }
  });
  const submitQuiz = useSubmitQuiz();

  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<{
    quiz: typeof quiz;
    feedback: string;
    knowledgeGaps: string[];
    suggestions: string[];
  } | null>(null);

  const isCompleted = quiz?.completedAt != null;

  const handleSelect = (questionId: number, option: string) => {
    if (submitted || isCompleted) return;
    setAnswers(prev => ({ ...prev, [questionId]: option }));
  };

  const handleSubmit = () => {
    if (!quiz) return;
    const unanswered = (quiz.questions ?? []).filter(q => q.options && !answers[q.id]);
    if (unanswered.length > 0) {
      toast({
        title: "Incomplete",
        description: `Please answer all ${unanswered.length} remaining multiple choice question(s).`,
        variant: "destructive"
      });
      return;
    }

    const answersPayload = (quiz.questions ?? []).map(q => ({
      questionId: q.id,
      answer: answers[q.id] || "",
    }));

    submitQuiz.mutate({ id: quizId, data: { answers: answersPayload } }, {
      onSuccess: (data) => {
        setResult(data as { quiz: typeof quiz; feedback: string; knowledgeGaps: string[]; suggestions: string[] });
        setSubmitted(true);
        queryClient.invalidateQueries({ queryKey: getGetQuizQueryKey(quizId) });
        toast({ title: "Quiz submitted!", description: `Score: ${parseFloat(String(data.quiz?.score ?? 0)).toFixed(0)}%` });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to submit quiz.", variant: "destructive" });
      },
    });
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <div className="h-24 bg-card border rounded-xl animate-pulse" />
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="h-32 bg-card border rounded-xl animate-pulse" />)}
        </div>
      </div>
    );
  }

  if (!quiz) {
    return <div className="p-6 text-muted-foreground">Quiz not found.</div>;
  }

  const showResults = submitted || isCompleted;
  const score = result ? parseFloat(String(result.quiz?.score ?? 0)) : (quiz.score != null ? parseFloat(String(quiz.score)) : null);

  return (
    <div className="p-6 max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href={`/students/${quiz.studentId}`}>
          <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Profile
          </button>
        </Link>
      </div>

      <div className="bg-card border rounded-xl p-5">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-serif text-2xl font-bold text-foreground">{quiz.topic}</h1>
            <p className="text-sm text-muted-foreground mt-0.5">{quiz.subject} · {quiz.difficulty} · {quiz.questionCount} questions</p>
          </div>
          {score != null && (
            <div className={cn(
              "text-2xl font-mono font-bold px-4 py-2 rounded-lg",
              score >= 75 ? "bg-emerald-50 text-emerald-700" : score >= 50 ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700"
            )}>
              {score.toFixed(0)}%
            </div>
          )}
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-4">
        {(quiz.questions ?? []).map((q, i) => {
          const isCorrect = q.isCorrect === "true";
          const isWrong = q.isCorrect === "false";
          const sectionColor = SECTION_COLORS[q.section] || "bg-muted text-muted-foreground border-muted";

          return (
            <div
              key={q.id}
              data-testid={`question-${q.id}`}
              className={cn(
                "bg-card border rounded-xl p-5",
                showResults && isCorrect && "border-emerald-300",
                showResults && isWrong && "border-red-300"
              )}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start gap-3 flex-1">
                  <span className="font-mono text-xs font-bold text-muted-foreground mt-1 w-6 flex-shrink-0">
                    {i + 1}.
                  </span>
                  <div>
                    <div className="text-sm font-medium text-foreground leading-relaxed">{q.question}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-3 flex-shrink-0">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${sectionColor}`}>
                    {q.section}
                  </span>
                  <span className="text-xs font-mono text-muted-foreground">{q.marks}m</span>
                  {showResults && (
                    isCorrect ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> :
                    isWrong ? <XCircle className="w-4 h-4 text-red-500" /> :
                    <AlertCircle className="w-4 h-4 text-amber-500" />
                  )}
                </div>
              </div>

              {/* Options */}
              {q.options ? (
                <div className="ml-9 space-y-1.5">
                  {q.options.map((opt) => {
                    const isSelected = answers[q.id] === opt || q.userAnswer === opt;
                    const isCorrectOpt = q.correctAnswer === opt;

                    let optClass = "border-border text-foreground hover:bg-muted/50 cursor-pointer";
                    if (showResults) {
                      if (isCorrectOpt) optClass = "border-emerald-300 bg-emerald-50 text-emerald-800";
                      else if (isSelected && !isCorrectOpt) optClass = "border-red-300 bg-red-50 text-red-800";
                      else optClass = "border-border text-muted-foreground";
                    } else if (isSelected) {
                      optClass = "border-primary bg-primary/10 text-primary cursor-pointer";
                    }

                    return (
                      <div
                        key={opt}
                        data-testid={`option-${q.id}-${opt.slice(0, 1)}`}
                        onClick={() => handleSelect(q.id, opt)}
                        className={cn("border rounded-lg px-3 py-2 text-xs transition-all", optClass)}
                      >
                        {opt}
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* Open-ended */
                <div className="ml-9">
                  {showResults ? (
                    <div className="space-y-2">
                      {q.userAnswer && (
                        <div className="text-xs bg-muted/30 rounded-lg p-3">
                          <span className="font-medium text-foreground">Your answer:</span> {q.userAnswer}
                        </div>
                      )}
                      {q.correctAnswer && (
                        <div className="text-xs bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                          <span className="font-medium text-emerald-700">Model answer:</span> {q.correctAnswer}
                        </div>
                      )}
                    </div>
                  ) : (
                    <textarea
                      className="w-full text-xs border border-border rounded-lg px-3 py-2 min-h-[80px] focus:outline-none focus:ring-2 focus:ring-ring resize-none bg-background text-foreground"
                      placeholder="Type your answer here..."
                      value={answers[q.id] || ""}
                      onChange={e => setAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                    />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Submit / Results */}
      {!showResults ? (
        <Button
          className="w-full"
          onClick={handleSubmit}
          disabled={submitQuiz.isPending}
          data-testid="btn-submit-quiz"
        >
          {submitQuiz.isPending ? "Submitting..." : "Submit Quiz"}
        </Button>
      ) : (
        result && (
          <div className="bg-card border rounded-xl p-5 space-y-4">
            <h2 className="font-serif font-semibold text-foreground">AI Feedback</h2>
            <p className="text-sm text-foreground/80 leading-relaxed">{result.feedback}</p>

            {result.knowledgeGaps.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Knowledge Gaps</div>
                <div className="flex flex-wrap gap-1.5">
                  {result.knowledgeGaps.map(g => (
                    <span key={g} className="text-xs bg-red-50 text-red-700 border border-red-200 px-2 py-0.5 rounded">{g}</span>
                  ))}
                </div>
              </div>
            )}

            {result.suggestions.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Suggestions</div>
                <div className="space-y-1.5">
                  {result.suggestions.map((s, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <ChevronRight className="w-3 h-3 mt-0.5 flex-shrink-0 text-primary" />
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
}
