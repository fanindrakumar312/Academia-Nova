import { useState } from "react";
import { Link } from "wouter";
import { useListStudents } from "@workspace/api-client-react";
import { Search, Plus, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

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

function getInitials(name: string) {
  return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
}

function getSubjectBg(subject: string) {
  if (subject.includes("Machine")) return "bg-blue-500";
  if (subject.includes("Deep")) return "bg-purple-500";
  if (subject.includes("NLP") || subject.includes("Natural")) return "bg-teal-500";
  return "bg-primary";
}

export default function Students() {
  const { data: students, isLoading } = useListStudents();
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");

  const filtered = (students ?? []).filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.subject.toLowerCase().includes(search.toLowerCase());
    const matchSubject = subjectFilter === "all" || s.subject === subjectFilter;
    const matchLevel = levelFilter === "all" || s.currentLevel === levelFilter;
    return matchSearch && matchSubject && matchLevel;
  });

  const subjects = [...new Set((students ?? []).map(s => s.subject))];
  const subjectCounts: Record<string, number> = {};
  (students ?? []).forEach(s => { subjectCounts[s.subject] = (subjectCounts[s.subject] || 0) + 1; });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground">Students</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {students?.length ?? 0} enrolled students across {subjects.length} subjects
          </p>
        </div>
        <Link href="/students/new">
          <Button data-testid="btn-enroll-student">
            <Plus className="w-4 h-4 mr-2" />
            Enroll Student
          </Button>
        </Link>
      </div>

      {/* Subject pills */}
      <div className="flex items-center gap-2 flex-wrap">
        {subjects.map(subject => (
          <span key={subject} className={`text-xs px-2.5 py-1 rounded-full font-medium ${SUBJECT_COLORS[subject] || "bg-muted text-muted-foreground"}`}>
            {subject} · {subjectCounts[subject]}
          </span>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            data-testid="input-search"
            placeholder="Search students..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={subjectFilter} onValueChange={setSubjectFilter}>
          <SelectTrigger className="w-48" data-testid="select-subject">
            <SelectValue placeholder="All Subjects" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Subjects</SelectItem>
            {subjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={levelFilter} onValueChange={setLevelFilter}>
          <SelectTrigger className="w-40" data-testid="select-level">
            <SelectValue placeholder="All Levels" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Levels</SelectItem>
            <SelectItem value="Beginner">Beginner</SelectItem>
            <SelectItem value="Intermediate">Intermediate</SelectItem>
            <SelectItem value="Advanced">Advanced</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-card border rounded-lg animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="bg-card border rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Student</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Subject</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Level</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Education</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Weak Topics</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Hrs/wk</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((student, i) => (
                <tr
                  key={student.id}
                  data-testid={`row-student-${student.id}`}
                  className={`border-b last:border-0 hover:bg-muted/20 transition-colors group ${i % 2 === 0 ? "" : "bg-muted/5"}`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-white text-xs font-bold ${getSubjectBg(student.subject)}`}>
                        {getInitials(student.name)}
                      </div>
                      <div>
                        <div className="font-medium text-sm text-foreground">{student.name}</div>
                        <div className="text-xs text-muted-foreground">{student.age}y · {student.goal.slice(0, 35)}{student.goal.length > 35 ? "..." : ""}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${SUBJECT_COLORS[student.subject] || "bg-muted text-muted-foreground"}`}>
                      {student.subject.split(" ")[0]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${LEVEL_COLORS[student.currentLevel] || ""}`}>
                      {student.currentLevel}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{student.educationLevel}</td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-mono font-semibold text-foreground">{student.weakTopics.length}</span>
                    <span className="text-xs text-muted-foreground ml-1">topics</span>
                  </td>
                  <td className="px-4 py-3 text-sm font-mono text-foreground">{student.availableStudyHoursPerWeek}h</td>
                  <td className="px-4 py-3">
                    <Link href={`/students/${student.id}`}>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        data-testid={`btn-view-student-${student.id}`}
                      >
                        View Profile
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground text-sm">
                    No students found matching your filters
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
