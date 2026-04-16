import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { useCreateStudent, getListStudentsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, UserPlus } from "lucide-react";
import { Link } from "wouter";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  age: z.coerce.number().int().min(16).max(80),
  educationLevel: z.string().min(1, "Required"),
  subject: z.string().min(1, "Required"),
  currentLevel: z.string().min(1, "Required"),
  goal: z.string().min(10, "Please describe your goal"),
  examDate: z.string().optional(),
  weakTopicsRaw: z.string().optional(),
  previousScoresRaw: z.string().optional(),
  preferredLearningStyle: z.string().min(1, "Required"),
  availableStudyHoursPerWeek: z.coerce.number().int().min(1).max(168),
});

type FormData = z.infer<typeof schema>;

export default function NewStudent() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createStudent = useCreateStudent();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      age: 22,
      educationLevel: "",
      subject: "",
      currentLevel: "",
      goal: "",
      examDate: "",
      weakTopicsRaw: "",
      previousScoresRaw: "",
      preferredLearningStyle: "",
      availableStudyHoursPerWeek: 10,
    },
  });

  const onSubmit = (data: FormData) => {
    const weakTopics = data.weakTopicsRaw
      ? data.weakTopicsRaw.split(",").map(t => t.trim()).filter(Boolean)
      : [];
    const previousScores = data.previousScoresRaw
      ? data.previousScoresRaw.split(",").map(s => parseFloat(s.trim())).filter(n => !isNaN(n))
      : [];

    createStudent.mutate({
      data: {
        name: data.name,
        age: data.age,
        educationLevel: data.educationLevel,
        subject: data.subject,
        currentLevel: data.currentLevel,
        goal: data.goal,
        examDate: data.examDate || null,
        weakTopics,
        previousScores,
        preferredLearningStyle: data.preferredLearningStyle,
        availableStudyHoursPerWeek: data.availableStudyHoursPerWeek,
      },
    }, {
      onSuccess: (student) => {
        queryClient.invalidateQueries({ queryKey: getListStudentsQueryKey() });
        toast({ title: "Student enrolled", description: `${student.name} has been added to the platform.` });
        setLocation(`/students/${student.id}`);
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to enroll student. Please try again.", variant: "destructive" });
      },
    });
  };

  return (
    <div className="p-6 max-w-2xl">
      <div className="mb-6">
        <Link href="/students">
          <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Students
          </button>
        </Link>
        <h1 className="font-serif text-2xl font-bold text-foreground">Enroll New Student</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Add a new student to the Nova Academia platform</p>
      </div>

      <div className="bg-card border rounded-xl p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="e.g. Aisha Rahman" data-testid="input-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="age"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Age</FormLabel>
                    <FormControl>
                      <Input {...field} type="number" placeholder="22" data-testid="input-age" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="educationLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Education Level</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-education-level">
                          <SelectValue placeholder="Select level" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="High School">High School</SelectItem>
                        <SelectItem value="Undergraduate">Undergraduate</SelectItem>
                        <SelectItem value="Graduate">Graduate</SelectItem>
                        <SelectItem value="Postgraduate">Postgraduate</SelectItem>
                        <SelectItem value="Professional">Professional</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Primary Subject</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-subject">
                          <SelectValue placeholder="Select subject" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Machine Learning">Machine Learning</SelectItem>
                        <SelectItem value="Deep Learning">Deep Learning</SelectItem>
                        <SelectItem value="Natural Language Processing">Natural Language Processing</SelectItem>
                        <SelectItem value="Computer Vision">Computer Vision</SelectItem>
                        <SelectItem value="Data Science">Data Science</SelectItem>
                        <SelectItem value="Reinforcement Learning">Reinforcement Learning</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="currentLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current Proficiency</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-proficiency">
                          <SelectValue placeholder="Select level" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Beginner">Beginner</SelectItem>
                        <SelectItem value="Intermediate">Intermediate</SelectItem>
                        <SelectItem value="Advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="examDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Exam Date (optional)</FormLabel>
                    <FormControl>
                      <Input {...field} type="date" data-testid="input-exam-date" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="goal"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Academic Goal</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Describe your learning goal..."
                      rows={3}
                      data-testid="textarea-goal"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="weakTopicsRaw"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Weak Topics (comma-separated)</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="e.g. Overfitting, Regularization, Cross-validation" data-testid="input-weak-topics" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="previousScoresRaw"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Previous Scores % (comma-separated)</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="e.g. 72, 68, 75, 80" data-testid="input-scores" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="preferredLearningStyle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Learning Style</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-learning-style">
                          <SelectValue placeholder="Select style" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Visual">Visual</SelectItem>
                        <SelectItem value="Auditory">Auditory</SelectItem>
                        <SelectItem value="Reading-Writing">Reading-Writing</SelectItem>
                        <SelectItem value="Kinesthetic">Kinesthetic</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="availableStudyHoursPerWeek"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Weekly Study Hours</FormLabel>
                    <FormControl>
                      <Input {...field} type="number" placeholder="10" data-testid="input-study-hours" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button type="submit" disabled={createStudent.isPending} data-testid="btn-submit-student">
                <UserPlus className="w-4 h-4 mr-2" />
                {createStudent.isPending ? "Enrolling..." : "Enroll Student"}
              </Button>
              <Link href="/students">
                <Button variant="outline" type="button">Cancel</Button>
              </Link>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
