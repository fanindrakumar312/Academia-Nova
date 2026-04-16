import { Link, useLocation } from "wouter";
import { GraduationCap, LayoutDashboard, Users, BookOpen, Brain, Settings, Bell, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { group: "OVERVIEW", items: [
    { label: "Dashboard", icon: LayoutDashboard, href: "/" },
    { label: "Students", icon: Users, href: "/students" },
  ]},
  { group: "LEARNING", items: [
    { label: "Courses", icon: BookOpen, href: "/courses" },
    { label: "Concept Explorer", icon: Brain, href: "/concepts" },
  ]},
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const isActive = (href: string) => {
    if (href === "/") return location === "/";
    return location.startsWith(href);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <aside className="w-64 flex-shrink-0 bg-sidebar flex flex-col border-r border-sidebar-border">
        <div className="p-4 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-serif font-bold text-sidebar-foreground text-base leading-tight">Nova Academia</div>
              <div className="text-[10px] uppercase tracking-widest text-sidebar-foreground/50 font-medium">AI Education Platform</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-5 overflow-y-auto">
          {navItems.map((group) => (
            <div key={group.group}>
              <div className="text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/40 px-2 mb-1.5">
                {group.group}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <Link key={item.href} href={item.href}>
                    <div
                      data-testid={`nav-${item.label.toLowerCase().replace(" ", "-")}`}
                      className={cn(
                        "flex items-center gap-2.5 px-2 py-2 rounded-md text-sm font-medium cursor-pointer transition-all",
                        isActive(item.href)
                          ? "bg-sidebar-primary text-sidebar-primary-foreground"
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                      )}
                    >
                      <item.icon className="w-4 h-4 flex-shrink-0" />
                      <span className="flex-1">{item.label}</span>
                      {isActive(item.href) && <ChevronRight className="w-3.5 h-3.5 opacity-70" />}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="px-3 pb-3">
          <Link href="/concepts">
            <div className="rounded-lg bg-sidebar-accent border border-sidebar-border p-3 cursor-pointer hover:bg-sidebar-accent/80 transition-all">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-7 h-7 rounded-md bg-primary/20 flex items-center justify-center">
                  <Brain className="w-4 h-4 text-primary" />
                </div>
                <div className="text-xs font-semibold text-sidebar-foreground">Concept Explorer</div>
              </div>
              <div className="text-[11px] text-sidebar-foreground/50">AI-powered deep dives</div>
            </div>
          </Link>
        </div>

        <div className="px-3 pb-4 border-t border-sidebar-border pt-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-cyan-400 flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-bold text-white">DR</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-sidebar-foreground truncate">Dr. Rania Hassan</div>
              <div className="text-[11px] text-sidebar-foreground/50 truncate">Platform Administrator</div>
            </div>
            <button className="text-sidebar-foreground/40 hover:text-sidebar-foreground transition-colors" data-testid="btn-settings">
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-14 border-b border-border bg-card flex items-center px-6 gap-4 flex-shrink-0">
          <div className="flex-1">
            <span className="text-sm text-muted-foreground">AI Education Platform</span>
            <span className="text-sm text-muted-foreground mx-2">•</span>
            <span className="text-sm font-medium text-foreground">SDG 4 · Quality Education</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Live · All systems normal
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="relative p-2 text-muted-foreground hover:text-foreground transition-colors" data-testid="btn-notifications">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-accent" />
            </button>
            <button className="p-2 text-muted-foreground hover:text-foreground transition-colors" data-testid="btn-header-settings">
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
