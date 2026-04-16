import { useListCourses } from "@workspace/api-client-react";
import { Link } from "wouter";
import { BookOpen, Clock, ChevronRight } from "lucide-react";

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

export default function Courses() {
  const { data: courses, isLoading } = useListCourses();

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <div className="h-8 w-32 bg-muted animate-pulse rounded" />
        <div className="grid grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-48 bg-card border rounded-xl animate-pulse" />)}
        </div>
      </div>
    );
  }

  const bySubject: Record<string, typeof courses> = {};
  (courses ?? []).forEach(c => {
    if (!bySubject[c.subject]) bySubject[c.subject] = [];
    bySubject[c.subject]!.push(c);
  });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-foreground">Course Catalog</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {courses?.length ?? 0} courses available across {Object.keys(bySubject).length} subjects
        </p>
      </div>

      {Object.entries(bySubject).map(([subject, subjectCourses]) => (
        <div key={subject}>
          <div className="flex items-center gap-2 mb-3">
            <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${SUBJECT_COLORS[subject] || "from-muted to-muted-foreground"}`} />
            <h2 className="font-serif font-semibold text-foreground">{subject}</h2>
            <span className="text-xs text-muted-foreground">({subjectCourses?.length} courses)</span>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {(subjectCourses ?? []).map(course => (
              <Link key={course.id} href={`/courses/${course.id}`}>
                <div
                  data-testid={`course-${course.id}`}
                  className="bg-card border rounded-xl overflow-hidden hover:shadow-md transition-all cursor-pointer group"
                >
                  <div className={`h-2 bg-gradient-to-r ${SUBJECT_COLORS[course.subject] || "from-muted to-muted-foreground"}`} />
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${LEVEL_COLORS[course.level] || ""}`}>
                        {course.level}
                      </span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                    </div>
                    <h3 className="font-serif font-semibold text-foreground text-sm mb-1 leading-tight group-hover:text-primary transition-colors">
                      {course.title}
                    </h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{course.description}</p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {course.totalHours}h
                      </span>
                      <span className="flex items-center gap-1">
                        <BookOpen className="w-3 h-3" />
                        {course.topicCount} topics
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      ))}

      {(courses ?? []).length === 0 && (
        <div className="bg-card border rounded-xl p-12 text-center">
          <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No courses available yet.</p>
        </div>
      )}
    </div>
  );
}
