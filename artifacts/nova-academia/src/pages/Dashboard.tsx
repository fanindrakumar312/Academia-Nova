import { useGetPlatformSummary } from "@workspace/api-client-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { Users, MessageSquare, Brain, TrendingUp, TrendingDown, Activity, BookOpen, FileQuestion } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const SUBJECT_COLORS = ["hsl(222,47%,35%)", "hsl(180,100%,30%)", "hsl(38,92%,50%)", "hsl(262,52%,55%)"];
const RISK_COLORS: Record<string, string> = {
  Low: "hsl(142,71%,45%)",
  Moderate: "hsl(38,92%,50%)",
  High: "hsl(0,72%,51%)",
};

const ACTIVITY_ICONS: Record<string, React.ElementType> = {
  session: MessageSquare,
  quiz: FileQuestion,
  path: Brain,
};

export default function Dashboard() {
  const { data: summary, isLoading } = useGetPlatformSummary();

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="h-8 w-48 bg-muted animate-pulse rounded" />
        <div className="grid grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-card border rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!summary) return null;

  const kpiCards = [
    {
      label: "Total Students",
      value: summary.totalStudents,
      icon: Users,
      borderColor: "border-l-primary",
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      trend: "+2 this month",
      up: true,
    },
    {
      label: "Tutor Sessions",
      value: summary.totalSessions,
      icon: MessageSquare,
      borderColor: "border-l-emerald-500",
      iconBg: "bg-emerald-500/10",
      iconColor: "text-emerald-600",
      trend: "+8 this week",
      up: true,
    },
    {
      label: "Quizzes Taken",
      value: summary.totalQuizzes,
      icon: FileQuestion,
      borderColor: "border-l-accent",
      iconBg: "bg-accent/10",
      iconColor: "text-amber-600",
      trend: "+15 this week",
      up: true,
    },
    {
      label: "Platform Avg",
      value: `${summary.avgScore.toFixed(1)}%`,
      icon: Activity,
      borderColor: "border-l-purple-500",
      iconBg: "bg-purple-500/10",
      iconColor: "text-purple-600",
      trend: summary.avgScore >= 70 ? "Above target" : "Below target",
      up: summary.avgScore >= 70,
    },
  ];

  const riskData = [
    { name: "Low Risk", value: summary.riskDistribution.low, color: RISK_COLORS.Low },
    { name: "Moderate Risk", value: summary.riskDistribution.moderate, color: RISK_COLORS.Moderate },
    { name: "High Risk", value: summary.riskDistribution.high, color: RISK_COLORS.High },
  ].filter(d => d.value > 0);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Platform overview and learning analytics</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => (
          <div
            key={card.label}
            data-testid={`kpi-${card.label.toLowerCase().replace(/\s+/g, "-")}`}
            className={`bg-card border rounded-xl p-4 border-l-4 ${card.borderColor}`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`w-9 h-9 rounded-lg ${card.iconBg} flex items-center justify-center`}>
                <card.icon className={`w-5 h-5 ${card.iconColor}`} />
              </div>
              <div className={`flex items-center gap-1 text-xs font-medium ${card.up ? "text-emerald-600" : "text-destructive"}`}>
                {card.up ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                {card.trend}
              </div>
            </div>
            <div className="font-mono text-2xl font-bold text-foreground">{card.value}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Subject Distribution */}
        <div className="bg-card border rounded-xl p-5">
          <div className="mb-4">
            <h2 className="font-serif font-semibold text-foreground">Subject Distribution</h2>
            <p className="text-xs text-muted-foreground">Students enrolled per subject</p>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={summary.subjectDistribution} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="subject" tick={{ fontSize: 11 }} tickFormatter={(v) => v.split(" ")[0]} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {summary.subjectDistribution.map((_, i) => (
                  <Cell key={i} fill={SUBJECT_COLORS[i % SUBJECT_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Risk Distribution */}
        <div className="bg-card border rounded-xl p-5">
          <div className="mb-4">
            <h2 className="font-serif font-semibold text-foreground">Academic Risk</h2>
            <p className="text-xs text-muted-foreground">Student risk level distribution</p>
          </div>
          {riskData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={riskData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  dataKey="value"
                  paddingAngle={2}
                >
                  {riskData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(value, entry: { payload?: { value?: number } }) => (
                    <span className="text-xs text-foreground">
                      {value} ({entry?.payload?.value ?? 0})
                    </span>
                  )}
                />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[200px] text-muted-foreground text-sm">No risk data available</div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-card border rounded-xl p-5">
        <div className="mb-4">
          <h2 className="font-serif font-semibold text-foreground">Recent Activity</h2>
          <p className="text-xs text-muted-foreground">Latest platform interactions</p>
        </div>
        <div className="space-y-3">
          {summary.recentActivity.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">No recent activity</div>
          ) : (
            summary.recentActivity.map((item, i) => {
              const Icon = ACTIVITY_ICONS[item.type] || Activity;
              const colorMap: Record<string, string> = {
                session: "bg-emerald-100 text-emerald-700",
                quiz: "bg-amber-100 text-amber-700",
                path: "bg-primary/10 text-primary",
              };
              const badgeMap: Record<string, string> = {
                session: "bg-emerald-50 text-emerald-700 border-emerald-200",
                quiz: "bg-amber-50 text-amber-700 border-amber-200",
                path: "bg-blue-50 text-blue-700 border-blue-200",
              };
              return (
                <div key={i} className="flex items-start gap-3 py-2 border-b border-border last:border-0">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${colorMap[item.type]}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-foreground font-medium truncate">{item.description}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{item.studentName}</div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                    </span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium capitalize ${badgeMap[item.type]}`}>
                      {item.type}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
