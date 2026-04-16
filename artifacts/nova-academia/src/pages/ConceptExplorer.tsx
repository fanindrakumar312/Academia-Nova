import { useState } from "react";
import { useExplainConcept, useConceptQuiz } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Brain, Search, BookOpen, Lightbulb, Zap, ChevronRight, CheckCircle2, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function ConceptExplorer() {
  const { toast } = useToast();
  const [concept, setConcept] = useState("");
  const [subject, setSubject] = useState("Machine Learning");
  const [explored, setExplored] = useState<{ concept: string; subject: string } | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const explainConcept = useExplainConcept();
  const getQuiz = useConceptQuiz();

  const POPULAR_CONCEPTS: Record<string, string[]> = {
    "Machine Learning": ["Gradient Descent", "Bias-Variance Tradeoff", "Regularization", "Cross-Validation", "Ensemble Methods"],
    "Deep Learning": ["Backpropagation", "Attention Mechanism", "Batch Normalization", "Dropout", "Skip Connections"],
    "Natural Language Processing": ["Transformer Architecture", "Word Embeddings", "Named Entity Recognition", "Text Generation", "Semantic Similarity"],
  };

  const handleExplore = () => {
    if (!concept.trim()) return;
    explainConcept.mutate({ data: { concept, subject } }, {
      onSuccess: () => {
        setExplored({ concept, subject });
        setShowQuiz(false);
        setQuizAnswers({});
        setQuizSubmitted(false);
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to explain concept. Try again.", variant: "destructive" });
      },
    });
  };

  const handleGenerateQuiz = () => {
    getQuiz.mutate({ data: { concept } }, {
      onSuccess: () => {
        setShowQuiz(true);
        setQuizAnswers({});
        setQuizSubmitted(false);
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to generate quiz.", variant: "destructive" });
      },
    });
  };

  const conceptData = explainConcept.data;
  const quizData = getQuiz.data;

  const handleQuizAnswer = (i: number, opt: string) => {
    if (quizSubmitted) return;
    setQuizAnswers(prev => ({ ...prev, [i]: opt }));
  };

  const handleSubmitQuiz = () => {
    if (Object.keys(quizAnswers).length < (quizData?.questions.length || 0)) {
      toast({ title: "Incomplete", description: "Answer all questions first.", variant: "destructive" });
      return;
    }
    setQuizSubmitted(true);
  };

  const quizScore = quizData
    ? quizData.questions.filter((q, i) => quizAnswers[i] === q.correctAnswer).length
    : 0;

  const popularConcepts = POPULAR_CONCEPTS[subject] || [];

  return (
    <div className="p-6 max-w-4xl space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-foreground">Concept Explorer</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Deep-dive into any concept with AI-powered explanations</p>
      </div>

      {/* Search Bar */}
      <div className="bg-card border rounded-xl p-5">
        <div className="flex gap-3 mb-3">
          <Select value={subject} onValueChange={setSubject}>
            <SelectTrigger className="w-56" data-testid="select-subject">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Machine Learning">Machine Learning</SelectItem>
              <SelectItem value="Deep Learning">Deep Learning</SelectItem>
              <SelectItem value="Natural Language Processing">NLP</SelectItem>
              <SelectItem value="Computer Vision">Computer Vision</SelectItem>
              <SelectItem value="Data Science">Data Science</SelectItem>
            </SelectContent>
          </Select>
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={concept}
              onChange={e => setConcept(e.target.value)}
              placeholder="Enter any concept (e.g. Gradient Descent, Attention Mechanism...)"
              className="pl-9"
              onKeyDown={e => { if (e.key === "Enter") handleExplore(); }}
              data-testid="input-concept"
            />
          </div>
          <Button
            onClick={handleExplore}
            disabled={explainConcept.isPending || !concept.trim()}
            data-testid="btn-explore-concept"
          >
            {explainConcept.isPending ? (
              <Brain className="w-4 h-4 animate-pulse" />
            ) : (
              <Brain className="w-4 h-4 mr-2" />
            )}
            {explainConcept.isPending ? "Analyzing..." : "Explore"}
          </Button>
        </div>

        {/* Popular concepts */}
        <div>
          <div className="text-xs text-muted-foreground mb-1.5">Popular in {subject}:</div>
          <div className="flex flex-wrap gap-1.5">
            {popularConcepts.map(c => (
              <button
                key={c}
                onClick={() => { setConcept(c); }}
                className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full hover:bg-primary/20 transition-colors"
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results */}
      {conceptData && (
        <div className="space-y-4">
          {/* Definition & Intuition */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-card border rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                  <BookOpen className="w-4 h-4 text-primary" />
                </div>
                <h2 className="font-serif font-semibold text-foreground">Definition</h2>
              </div>
              <p className="text-sm text-foreground/80 leading-relaxed">{conceptData.definition}</p>
            </div>
            <div className="bg-card border rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg bg-amber-500/10 flex items-center justify-center">
                  <Lightbulb className="w-4 h-4 text-amber-600" />
                </div>
                <h2 className="font-serif font-semibold text-foreground">Intuition</h2>
              </div>
              <p className="text-sm text-foreground/80 leading-relaxed">{conceptData.intuition}</p>
            </div>
          </div>

          {/* Analogy */}
          {conceptData.analogy && (
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-4 h-4 text-primary" />
                <h2 className="font-serif font-semibold text-foreground">Real-world Analogy</h2>
              </div>
              <p className="text-sm text-foreground/80 leading-relaxed">{conceptData.analogy}</p>
            </div>
          )}

          {/* Worked Example */}
          {conceptData.workedExample && (
            <div className="bg-card border rounded-xl p-5">
              <h2 className="font-serif font-semibold text-foreground mb-3">Worked Example</h2>
              <div className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap font-mono bg-muted/30 rounded-lg p-4 text-xs">
                {conceptData.workedExample}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            {/* Formulas */}
            {conceptData.formulas && conceptData.formulas.length > 0 && (
              <div className="bg-card border rounded-xl p-5">
                <h2 className="font-serif font-semibold text-foreground mb-3">Key Formulas</h2>
                <div className="space-y-2">
                  {conceptData.formulas.map((f, i) => (
                    <div key={i} className="text-xs font-mono bg-muted/40 px-3 py-2 rounded-lg text-foreground">
                      {f}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Related Concepts */}
            {conceptData.relatedConcepts && conceptData.relatedConcepts.length > 0 && (
              <div className="bg-card border rounded-xl p-5">
                <h2 className="font-serif font-semibold text-foreground mb-3">Related Concepts</h2>
                <div className="flex flex-wrap gap-1.5">
                  {conceptData.relatedConcepts.map(rc => (
                    <button
                      key={rc}
                      onClick={() => { setConcept(rc); handleExplore(); }}
                      className="text-xs bg-muted/50 text-foreground px-2.5 py-1 rounded-full hover:bg-primary/10 hover:text-primary transition-colors flex items-center gap-1"
                    >
                      {rc}
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Misconceptions */}
          {conceptData.misconceptions && conceptData.misconceptions.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-5">
              <h2 className="font-serif font-semibold text-red-800 mb-3">Common Misconceptions</h2>
              <div className="space-y-2">
                {conceptData.misconceptions.map((m, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-red-700">
                    <XCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    {m}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Micro Quiz */}
          <div className="border-t pt-4">
            <Button
              variant="outline"
              onClick={handleGenerateQuiz}
              disabled={getQuiz.isPending}
              data-testid="btn-micro-quiz"
            >
              {getQuiz.isPending ? "Generating Quiz..." : "Test Your Understanding (Micro Quiz)"}
            </Button>
          </div>

          {showQuiz && quizData && (
            <div className="bg-card border rounded-xl p-5 space-y-4">
              <h2 className="font-serif font-semibold text-foreground">Micro Quiz: {quizData.concept}</h2>
              {quizSubmitted && (
                <div className={cn(
                  "text-sm px-3 py-2 rounded-lg font-medium",
                  quizScore >= 3 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                )}>
                  Score: {quizScore}/{quizData.questions.length}
                </div>
              )}
              {quizData.questions.map((q, i) => (
                <div key={i} className="space-y-2">
                  <div className="text-sm font-medium text-foreground">{i + 1}. {q.question}</div>
                  <div className="space-y-1.5">
                    {q.options.map((opt) => {
                      const isSelected = quizAnswers[i] === opt;
                      const isCorrectOpt = q.correctAnswer === opt;
                      let optClass = "border-border text-foreground hover:bg-muted/50 cursor-pointer";
                      if (quizSubmitted) {
                        if (isCorrectOpt) optClass = "border-emerald-300 bg-emerald-50 text-emerald-800";
                        else if (isSelected) optClass = "border-red-300 bg-red-50 text-red-800";
                        else optClass = "border-border text-muted-foreground";
                      } else if (isSelected) {
                        optClass = "border-primary bg-primary/10 text-primary";
                      }
                      return (
                        <div
                          key={opt}
                          onClick={() => handleQuizAnswer(i, opt)}
                          className={cn("border rounded-lg px-3 py-2 text-xs transition-all", optClass)}
                        >
                          {opt}
                        </div>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <div className="text-xs text-muted-foreground bg-muted/30 px-3 py-2 rounded">
                      <span className="font-medium">Explanation:</span> {q.explanation}
                    </div>
                  )}
                </div>
              ))}
              {!quizSubmitted && (
                <Button size="sm" onClick={handleSubmitQuiz}>Submit Quiz</Button>
              )}
            </div>
          )}
        </div>
      )}

      {!conceptData && !explainConcept.isPending && (
        <div className="bg-card border rounded-xl p-16 text-center">
          <Brain className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-serif text-lg font-semibold text-foreground mb-2">Explore Any Concept</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Enter any machine learning, deep learning, or AI concept above and get an expert-level explanation with analogies, worked examples, and formulas.
          </p>
        </div>
      )}
    </div>
  );
}
