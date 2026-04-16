import { useState } from "react";
import { useParams, useLocation, Link } from "wouter";
import { useGetStudent, useGenerateQuiz } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Sparkles, FileQuestion } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const TOPIC_SUGGESTIONS: Record<string, string[]> = {
  "Machine Learning": ["Linear Regression & Gradient Descent", "Decision Trees & Random Forests", "SVMs & Kernel Methods", "Neural Networks Fundamentals", "Model Evaluation & Cross-Validation"],
  "Deep Learning": ["Convolutional Neural Networks", "Recurrent Neural Networks", "Transformers & Attention", "GANs & Autoencoders", "Transfer Learning"],
  "Natural Language Processing": ["Text Preprocessing & Tokenization", "Word Embeddings (Word2Vec, GloVe)", "Sequence Models", "BERT & Contextual Embeddings", "Text Classification"],
};

export default function NewQuiz() {
  const params = useParams<{ id: string }>();
  const studentId = parseInt(params.id, 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: student } = useGetStudent(studentId, {
    query: { enabled: !!studentId, queryKey: ["getStudent", studentId] }
  });
  const generateQuiz = useGenerateQuiz();

  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState(student?.subject || "");
  const [difficulty, setDifficulty] = useState("Intermediate");
  const [questionCount, setQuestionCount] = useState(10);

  const suggestions = subject ? (TOPIC_SUGGESTIONS[subject] || []) : [];

  const handleGenerate = () => {
    if (!topic.trim() || !subject) {
      toast({ title: "Required", description: "Please enter a topic and select a subject.", variant: "destructive" });
      return;
    }
    generateQuiz.mutate({ id: studentId, data: { topic, subject, difficulty, questionCount } }, {
      onSuccess: (quiz) => {
        toast({ title: "Quiz generated!", description: `${quiz.questions?.length || questionCount} questions ready.` });
        setLocation(`/quiz/${quiz.id}`);
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to generate quiz. Please try again.", variant: "destructive" });
      },
    });
  };

  return (
    <div className="p-6 max-w-xl">
      <div className="mb-6">
        <Link href={`/students/${studentId}`}>
          <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to {student?.name || "Student"}
          </button>
        </Link>
        <h1 className="font-serif text-2xl font-bold text-foreground">Generate Quiz</h1>
        <p className="text-sm text-muted-foreground mt-0.5">AI will generate a structured quiz with multiple sections</p>
      </div>

      <div className="bg-card border rounded-xl p-6 space-y-5">
        <div>
          <label className="text-sm font-medium text-foreground block mb-1.5">Subject</label>
          <Select value={subject} onValueChange={setSubject}>
            <SelectTrigger data-testid="select-subject">
              <SelectValue placeholder="Select subject" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Machine Learning">Machine Learning</SelectItem>
              <SelectItem value="Deep Learning">Deep Learning</SelectItem>
              <SelectItem value="Natural Language Processing">Natural Language Processing</SelectItem>
              <SelectItem value="Computer Vision">Computer Vision</SelectItem>
              <SelectItem value="Data Science">Data Science</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="text-sm font-medium text-foreground block mb-1.5">Quiz Topic</label>
          <Input
            value={topic}
            onChange={e => setTopic(e.target.value)}
            placeholder="e.g. Gradient Descent and Optimization"
            data-testid="input-quiz-topic"
          />
          {suggestions.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {suggestions.map(s => (
                <button
                  key={s}
                  onClick={() => setTopic(s)}
                  className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded hover:bg-primary/20 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">Difficulty</label>
            <Select value={difficulty} onValueChange={setDifficulty}>
              <SelectTrigger data-testid="select-difficulty">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Beginner">Beginner</SelectItem>
                <SelectItem value="Intermediate">Intermediate</SelectItem>
                <SelectItem value="Advanced">Advanced</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">Question Count</label>
            <Select value={String(questionCount)} onValueChange={v => setQuestionCount(parseInt(v))}>
              <SelectTrigger data-testid="select-question-count">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 questions</SelectItem>
                <SelectItem value="10">10 questions</SelectItem>
                <SelectItem value="15">15 questions</SelectItem>
                <SelectItem value="20">20 questions</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Quiz sections info */}
        <div className="bg-muted/30 rounded-lg p-3">
          <div className="text-xs font-semibold text-foreground mb-2">Quiz Structure</div>
          <div className="grid grid-cols-2 gap-1">
            {[
              ["Conceptual Understanding", "20%"],
              ["Applied Knowledge", "30%"],
              ["Analytical Reasoning", "25%"],
              ["Real-world Applications", "15%"],
              ["Challenge Problems", "10%"],
            ].map(([name, pct]) => (
              <div key={name} className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{name}</span>
                <span className="font-mono font-medium text-foreground">{pct}</span>
              </div>
            ))}
          </div>
        </div>

        <Button
          className="w-full"
          onClick={handleGenerate}
          disabled={generateQuiz.isPending || !topic.trim() || !subject}
          data-testid="btn-generate-quiz"
        >
          {generateQuiz.isPending ? (
            <>
              <Sparkles className="w-4 h-4 mr-2 animate-spin" />
              Generating Quiz...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Generate AI Quiz
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
