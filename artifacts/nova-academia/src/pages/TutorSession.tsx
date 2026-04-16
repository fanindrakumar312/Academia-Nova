import { useState, useEffect, useRef } from "react";
import { useParams, useLocation } from "wouter";
import {
  useGetStudent,
  useListStudentSessions,
  useCreateSession,
  useGetSession,
  useSendMessage,
  getListStudentSessionsQueryKey,
  getGetSessionQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Send, Plus, Bot, User, MessageSquare } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

const SUBJECT_SUGGESTIONS: Record<string, string[]> = {
  "Machine Learning": ["Linear Regression", "Decision Trees", "Neural Networks", "SVMs", "Overfitting & Regularization"],
  "Deep Learning": ["Backpropagation", "CNNs", "RNNs & LSTMs", "Transformers", "Transfer Learning"],
  "Natural Language Processing": ["Tokenization", "Word Embeddings", "Attention Mechanism", "BERT", "Language Models"],
};

export default function TutorSession() {
  const params = useParams<{ id: string }>();
  const studentId = parseInt(params.id, 10);
  const [searchParams] = useState(() => new URLSearchParams(window.location.search));
  const initialSessionId = searchParams.get("session");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [activeSessionId, setActiveSessionId] = useState<number | null>(
    initialSessionId ? parseInt(initialSessionId) : null
  );
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: student } = useGetStudent(studentId, {
    query: { enabled: !!studentId, queryKey: ["getStudent", studentId] }
  });
  const { data: sessions } = useListStudentSessions(studentId, {
    query: { enabled: !!studentId, queryKey: getListStudentSessionsQueryKey(studentId) }
  });
  const { data: activeSession, isLoading: sessionLoading } = useGetSession(
    activeSessionId!,
    { query: { enabled: !!activeSessionId, queryKey: getGetSessionQueryKey(activeSessionId!) } }
  );

  const createSession = useCreateSession();
  const sendMessage = useSendMessage();

  useEffect(() => {
    if (student && !subject) {
      setSubject(student.subject);
    }
  }, [student]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeSession?.messages]);

  const handleCreateSession = () => {
    if (!topic.trim() || !subject.trim()) {
      toast({ title: "Required", description: "Please enter a topic and subject.", variant: "destructive" });
      return;
    }
    createSession.mutate({ id: studentId, data: { topic, subject } }, {
      onSuccess: (session) => {
        queryClient.invalidateQueries({ queryKey: getListStudentSessionsQueryKey(studentId) });
        setActiveSessionId(session.id);
        setTopic("");
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to create session.", variant: "destructive" });
      },
    });
  };

  const handleSend = async () => {
    if (!message.trim() || !activeSessionId || isSending) return;
    const msg = message.trim();
    setMessage("");
    setIsSending(true);

    sendMessage.mutate({ id: activeSessionId, data: { content: msg } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetSessionQueryKey(activeSessionId) });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to send message.", variant: "destructive" });
        setMessage(msg);
      },
      onSettled: () => {
        setIsSending(false);
      },
    });
  };

  const suggestions = subject ? (SUBJECT_SUGGESTIONS[subject] || []) : [];

  return (
    <div className="flex flex-col h-full">
      <div className="border-b px-6 py-3 flex items-center gap-3 bg-card flex-shrink-0">
        <Link href={`/students/${studentId}`}>
          <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" />
            {student?.name}
          </button>
        </Link>
        {activeSession && (
          <>
            <span className="text-muted-foreground">/</span>
            <span className="text-sm font-medium text-foreground">{activeSession.topic}</span>
          </>
        )}
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Session Sidebar */}
        <div className="w-64 flex-shrink-0 border-r flex flex-col bg-muted/20">
          <div className="p-3 border-b">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">Sessions</div>
            <div className="space-y-1 max-h-64 overflow-y-auto mb-3">
              {(sessions ?? []).map(s => (
                <div
                  key={s.id}
                  data-testid={`session-item-${s.id}`}
                  onClick={() => setActiveSessionId(s.id)}
                  className={cn(
                    "flex items-start gap-2 p-2 rounded-lg cursor-pointer transition-colors",
                    activeSessionId === s.id
                      ? "bg-primary text-white"
                      : "hover:bg-muted/50 text-foreground"
                  )}
                >
                  <MessageSquare className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-medium truncate">{s.topic}</div>
                    <div className={cn("text-[10px]", activeSessionId === s.id ? "text-white/70" : "text-muted-foreground")}>
                      {s.messageCount} msgs
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* New Session Form */}
          <div className="p-3 space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">New Session</div>
            <Select value={subject} onValueChange={setSubject}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="Subject" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Machine Learning">Machine Learning</SelectItem>
                <SelectItem value="Deep Learning">Deep Learning</SelectItem>
                <SelectItem value="Natural Language Processing">NLP</SelectItem>
                <SelectItem value="Computer Vision">Computer Vision</SelectItem>
                <SelectItem value="Data Science">Data Science</SelectItem>
              </SelectContent>
            </Select>
            <Input
              value={topic}
              onChange={e => setTopic(e.target.value)}
              placeholder="Topic..."
              className="h-8 text-xs"
              onKeyDown={e => { if (e.key === "Enter") handleCreateSession(); }}
              data-testid="input-session-topic"
            />
            {suggestions.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {suggestions.map(s => (
                  <button
                    key={s}
                    onClick={() => setTopic(s)}
                    className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded hover:bg-primary/20 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <Button
              size="sm"
              className="w-full h-8"
              onClick={handleCreateSession}
              disabled={createSession.isPending}
              data-testid="btn-create-session"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              {createSession.isPending ? "Creating..." : "Start"}
            </Button>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {!activeSessionId ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <Bot className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-serif text-lg font-semibold text-foreground mb-2">AI Tutor</h3>
                <p className="text-sm text-muted-foreground max-w-xs">Select an existing session or create a new one to start learning with your AI tutor.</p>
              </div>
            </div>
          ) : sessionLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-muted-foreground text-sm">Loading session...</div>
            </div>
          ) : (
            <>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {activeSession?.messages.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-sm text-muted-foreground">Send a message to start your session on <strong>{activeSession?.topic}</strong></p>
                  </div>
                )}
                {(activeSession?.messages ?? []).map((msg, i) => (
                  <div
                    key={msg.id}
                    data-testid={`message-${msg.id}`}
                    className={cn("flex items-start gap-3", msg.role === "user" && "flex-row-reverse")}
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                      msg.role === "assistant" ? "bg-primary text-white" : "bg-muted text-muted-foreground"
                    )}>
                      {msg.role === "assistant" ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                    </div>
                    <div className={cn(
                      "max-w-[70%] rounded-2xl px-4 py-2.5 text-sm",
                      msg.role === "assistant"
                        ? "bg-card border text-foreground rounded-tl-sm"
                        : "bg-primary text-white rounded-tr-sm"
                    )}>
                      <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                      <div className={cn("text-[10px] mt-1", msg.role === "assistant" ? "text-muted-foreground" : "text-white/60")}>
                        {formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true })}
                      </div>
                    </div>
                  </div>
                ))}
                {isSending && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                    <div className="bg-card border rounded-2xl rounded-tl-sm px-4 py-3">
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: "0ms" }} />
                        <div className="w-2 h-2 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: "150ms" }} />
                        <div className="w-2 h-2 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: "300ms" }} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="border-t p-4 flex items-center gap-3">
                <Input
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Ask your AI tutor anything..."
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                  disabled={isSending}
                  className="flex-1"
                  data-testid="input-message"
                />
                <Button
                  onClick={handleSend}
                  disabled={!message.trim() || isSending}
                  data-testid="btn-send-message"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
