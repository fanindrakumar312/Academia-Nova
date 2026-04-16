import { useParams, Link } from "wouter";
import { useGetCourse } from "@workspace/api-client-react";
import { ArrowLeft, BookOpen, Clock, ChevronRight } from "lucide-react";

const SUBJECT_COLORS: Record<string, string> = {
  "Machine Learning": "from-blue-500 to-blue-700",
  "Deep Learning": "from-purple-500 to-purple-700",
  "Natural Language Processing": "from-teal-500 to-teal-700",
  "Computer Vision": "from-indigo-500 to-indigo-700",
  "Data Science": "from-emerald-500 to-emerald-700",
};

const LEVEL_COLORS: Record<string, string> = {
  Beginner: "bg-orange-50 text-orange-700 border border-orange-200",
  Intermediate: "bg-blue-50 text-blue-700 border border-blue-200",
  Advanced: "bg-purple-50 text-purple-700 border border-purple-200",
};

export default function CourseDetail() {
  const params = useParams<{ id: string }>();
  const courseId = parseInt(params.id, 10);

  const { data: course, isLoading } = useGetCourse(courseId, {
    query: { queryKey: ["getCourse", courseId] }
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <div className="h-32 bg-card border rounded-xl animate-pulse" />
        <div className="h-64 bg-card border rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="p-6">
        <p className="text-muted-foreground">Course not found.</p>
        <Link href="/courses"><button className="mt-4 text-sm text-primary">Back to Courses</button></Link>
      </div>
    );
  }

  const allTopics = course.modules.flatMap(m => m.topics);

  return (
    <div className="p-6 max-w-3xl space-y-6">
      <Link href="/courses">
        <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Course Catalog
        </button>
      </Link>

      <div className="bg-card border rounded-xl overflow-hidden">
        <div className={`h-3 bg-gradient-to-r ${SUBJECT_COLORS[course.subject] || "from-muted to-muted-foreground"}`} />
        <div className="p-6">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h1 className="font-serif text-2xl font-bold text-foreground">{course.title}</h1>
              <p className="text-sm text-muted-foreground mt-0.5">{course.subject}</p>
            </div>
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${LEVEL_COLORS[course.level] || ""}`}>
              {course.level}
            </span>
          </div>

          <p className="text-sm text-foreground/80 leading-relaxed mb-4">{course.description}</p>

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {course.totalHours} hours
            </span>
            <span className="flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" />
              {course.topicCount} topics
            </span>
            {course.tags.length > 0 && (
              <div className="flex gap-1.5">
                {course.tags.map(tag => (
                  <span key={tag} className="text-xs bg-muted px-2 py-0.5 rounded">{tag}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modules */}
      {course.modules.length > 0 && (
        <div className="space-y-4">
          {course.modules.map((module, mi) => (
            <div key={module.id} className="bg-card border rounded-xl p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-bold text-primary font-mono">{mi + 1}</span>
                </div>
                <h2 className="font-serif font-semibold text-foreground">{module.title}</h2>
              </div>
              <div className="space-y-2 ml-10">
                {module.topics.map((topic, ti) => (
                  <div key={topic.key} className="flex items-center gap-3 py-2 border-b last:border-0">
                    <span className="text-xs text-muted-foreground font-mono w-6">{ti + 1}.</span>
                    <span className="text-sm text-foreground flex-1">{topic.title}</span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
