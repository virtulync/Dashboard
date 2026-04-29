import { createFileRoute, Link } from "@tanstack/react-router";
import { useAuth } from "@/store/auth";
import { useData } from "@/store/data";
import { CheckSquare, Clock, Users, FolderKanban, ArrowUpRight, TrendingUp, Sparkles, Plus } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, LineChart, Line } from "recharts";
import { formatDistanceToNow } from "date-fns";
import { CountUp } from "@/components/CountUp";
import { GlowOrbs } from "@/components/GlowOrbs";
import { NewTaskDialog } from "@/components/NewTaskDialog";

export const Route = createFileRoute("/_app/dashboard")({

  component: DashboardPage,
});

function DashboardPage() {
  const user = useAuth((s) => s.user);
  const tasks = useData((s) => s.tasks);
  const members = useData((s) => s.members);
  const activity = useData((s) => s.activity);

  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === "completed").length;
  const inProgress = tasks.filter((t) => t.status === "in-progress").length;
  const projects = new Set(tasks.map((t) => t.project)).size;
  const completionRate = total ? Math.round((completed / total) * 100) : 0;

  // Last 7 days completion trend
  const trend = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    const count = tasks.filter((t) => t.updatedAt.slice(0, 10) === key && t.status === "completed").length;
    return { day: d.toLocaleDateString(undefined, { weekday: "short" }), completed: count };
  });

  const recent = tasks.slice(0, 5);

  const stats = [
    { label: "Total Tasks", value: total, icon: CheckSquare, accent: "var(--primary)", delta: "+12%" },
    { label: "Completed", value: completed, icon: TrendingUp, accent: "var(--success)", delta: `${completionRate}%` },
    { label: "Active Projects", value: projects, icon: FolderKanban, accent: "var(--info)", delta: "live" },
    { label: "Team Members", value: members.length, icon: Users, accent: "var(--warning)", delta: "+1 wk" },
  ];

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  })();

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 stagger">
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              style={{ ["--i" as string]: i }}
              className="glass rounded-xl p-4 shadow-card relative overflow-hidden hover-lift group"
            >
              <div
                className="absolute -top-10 -right-10 size-28 rounded-full blur-2xl opacity-0 group-hover:opacity-60 transition-opacity"
                style={{ background: `color-mix(in oklch, ${s.accent} 50%, transparent)` }}
              />
              <div className="relative flex items-center justify-between">
                <span className="text-xs text-muted-foreground font-medium leading-tight">{s.label}</span>
                <div
                  className="size-8 rounded-lg grid place-items-center"
                  style={{ background: `color-mix(in oklch, ${s.accent} 14%, transparent)`, color: s.accent }}
                >
                  <Icon className="size-4" />
                </div>
              </div>
              <p className="relative mt-2 text-2xl sm:text-3xl font-semibold tracking-tight">
                <CountUp value={s.value} />
              </p>
              <p className="relative text-[11px] text-muted-foreground mt-1">
                <span style={{ color: s.accent }}>●</span> {s.delta}
              </p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions & Insight */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
        <div className="md:col-span-2 glass rounded-xl p-4 flex flex-col justify-center">
          <div className="flex items-center gap-2 mb-3 px-1">
            <div className="size-1.5 rounded-full bg-primary animate-pulse-glow" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Quick Commands</h3>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[
              { label: "New Task", icon: Plus, color: "var(--primary)", to: "/tasks" },
              { label: "Invite", icon: Users, color: "var(--info)", to: "/team" },
              { label: "Analytics", icon: TrendingUp, color: "var(--success)", to: "/analytics" },
              { label: "Settings", icon: Sparkles, color: "var(--warning)", to: "/settings" },
            ].map((action) => (
              <Link
                key={action.label}
                to={action.to}
                className="flex flex-col items-center justify-center p-2 sm:p-3 rounded-xl border border-border bg-accent/5 hover:bg-accent/10 hover:border-primary/30 transition-all group"
              >
                <div className="size-8 sm:size-9 rounded-lg bg-background grid place-items-center mb-1 sm:mb-2 group-hover:scale-110 transition-transform">
                  <action.icon className="size-4" style={{ color: action.color }} />
                </div>
                <span className="text-[10px] sm:text-xs font-medium text-center">{action.label}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="glass rounded-xl p-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Sparkles className="size-12 text-primary" />
          </div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">System Insight</h3>
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
              <p className="text-xs leading-relaxed text-foreground/90">
                <span className="font-bold text-primary italic">AI Peak:</span> Your team is most productive between <span className="font-bold">10 AM — 1 PM</span>. Scheduling deep-work tasks then could boost velocity by <span className="text-primary font-bold">12%</span>.
              </p>
            </div>
            <button className="w-full py-2 rounded-lg bg-secondary text-[11px] font-medium hover:bg-secondary/80 transition-colors">
              Generate Weekly Report
            </button>
          </div>
        </div>
      </div>


      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Chart */}
        <div className="lg:col-span-2 glass rounded-xl p-4 md:p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold">Completion trend</h3>
              <p className="text-xs text-muted-foreground">Last 7 days</p>
            </div>
            <span className="text-xs px-2 py-1 rounded-md bg-primary/10 text-primary font-medium">{completionRate}% rate</span>
          </div>
          <div className="h-48 sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} strokeOpacity={0.5} />
                <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} dx={-5} />
                <Tooltip
                  contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12, boxShadow: "var(--shadow-card)" }}
                  itemStyle={{ color: "var(--primary)" }}
                  cursor={{ stroke: "var(--primary)", strokeWidth: 1, strokeDasharray: "4 4" }}
                />
                <Area type="monotone" dataKey="completed" stroke="var(--primary)" strokeWidth={3} fill="url(#g1)" animationDuration={1500} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Team Presence */}
        <div className="glass rounded-xl p-4 md:p-5 shadow-card flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Team Presence</h3>
            <span className="text-[10px] text-primary animate-pulse font-mono font-bold tracking-tighter">LIVE</span>
          </div>
          <div className="space-y-4 flex-1">
            {members.slice(0, 4).map((m, i) => (
              <div key={m.id} className="flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="size-9 rounded-full grid place-items-center text-xs font-bold text-white shadow-sm transition-transform group-hover:scale-105" style={{ background: m.avatarColor }}>
                      {m.name.split(" ").map(n => n[0]).join("")}
                    </div>
                    <div className={`absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-background ${i === 0 ? 'bg-success' : i === 2 ? 'bg-warning' : 'bg-muted'}`} />
                  </div>
                  <div>
                    <p className="text-xs font-medium">{m.name}</p>
                    <p className="text-[10px] text-muted-foreground">{m.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button className="mt-4 w-full py-2 border border-dashed border-border rounded-lg text-[10px] text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors">
            Manage Permissions
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Workflow */}
        <div className="glass rounded-xl p-4 md:p-5 shadow-card">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-semibold">Workflow pipeline</h3>
            <div className="flex -space-x-2">
              {members.slice(0, 3).map(m => (
                <div key={m.id} className="size-6 rounded-full border-2 border-background grid place-items-center text-[8px] font-bold text-white" style={{ background: m.avatarColor }}>
                  {m.name[0]}
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            {([
              { label: "Pending", count: tasks.filter((t) => t.status === "pending").length, color: "var(--warning)", icon: Clock },
              { label: "In Progress", count: inProgress, color: "var(--info)", icon: Clock },
              { label: "Completed", count: completed, color: "var(--success)", icon: CheckSquare },
            ] as const).map((s, i) => {

              const pct = total ? (s.count / total) * 100 : 0;
              const Icon = s.icon;
              return (
                <div key={s.label} className="group">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <div className="flex items-center gap-2">
                      <Icon className="size-3" style={{ color: s.color }} />
                      <span className="text-muted-foreground font-medium">{s.label}</span>
                    </div>
                    <span className="font-bold">{s.count}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden relative">
                    <div
                      className="h-full rounded-full transition-all duration-1000 ease-out"
                      style={{ width: `${pct}%`, background: s.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Priority Distribution */}
        <div className="glass rounded-xl p-4 md:p-5 shadow-card">
          <h3 className="font-semibold mb-4">Priority distribution</h3>
          <div className="grid grid-cols-2 gap-4 items-center">
            <div className="h-28 sm:h-32">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend.map(d => ({ ...d, val: Math.floor(Math.random() * 20) + 10 }))}>
                  <Area type="step" dataKey="val" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.1} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              {[
                { label: "Urgent", count: tasks.filter(t => t.priority === "urgent").length, color: "var(--destructive)" },
                { label: "High", count: tasks.filter(t => t.priority === "high").length, color: "var(--warning)" },
                { label: "Medium", count: tasks.filter(t => t.priority === "medium").length, color: "var(--info)" },
                { label: "Low", count: tasks.filter(t => t.priority === "low").length, color: "var(--success)" },
              ].map(p => (
                <div key={p.label} className="flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="size-1.5 rounded-full" style={{ background: p.color }} />
                    <span className="text-muted-foreground">{p.label}</span>
                  </div>
                  <span className="font-mono font-bold">{p.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Activity */}
        <div className="lg:col-span-1 glass rounded-xl p-4 md:p-5 shadow-card flex flex-col">
          <h3 className="font-semibold mb-4">Activity log</h3>
          <div className="space-y-4 flex-1 max-h-80 overflow-auto scrollbar-thin pr-2">
            {activity.length === 0 ? (
              <p className="text-sm text-muted-foreground italic">No recent activity.</p>
            ) : (
              activity.slice(0, 8).map((a) => (
                <div key={a.id} className="relative pl-4 border-l border-border pb-1">
                  <div className="absolute -left-[4.5px] top-1 size-2 rounded-full bg-primary" />
                  <p className="text-xs font-medium leading-tight">{a.message}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {formatDistanceToNow(new Date(a.createdAt), { addSuffix: true })}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent tasks expanded */}
        <div className="lg:col-span-2 glass rounded-xl shadow-card overflow-hidden min-w-0">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h3 className="font-semibold">Ongoing deliverables</h3>
            <Link to="/tasks" className="text-xs text-primary hover:underline font-medium">Full list →</Link>
          </div>
          <div className="divide-y divide-border">
            {recent.length === 0 ? (
              <p className="p-10 text-sm text-muted-foreground text-center italic">No tasks assigned.</p>
            ) : recent.map((t) => {
              const a = members.find((m) => m.id === t.assigneeId);
              return (
                <div key={t.id} className="px-4 py-3 flex items-center gap-3 hover:bg-accent/10 transition-colors group">
                  <div className={`size-1.5 rounded-full shrink-0 ${
                    t.status === "completed" ? "bg-success"
                    : t.status === "in-progress" ? "bg-info"
                    : "bg-warning"
                  }`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold truncate group-hover:text-primary transition-colors">{t.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">{t.project}</span>
                      <span className="size-1 rounded-full bg-border" />
                      <span className={`text-[10px] font-bold uppercase ${
                        t.priority === "urgent" ? "text-destructive" : "text-muted-foreground"
                      }`}>{t.priority}</span>
                    </div>
                  </div>
                  {a && (
                    <div className="flex items-center gap-2">
                      <div className="hidden sm:block text-right">
                        <p className="text-[10px] font-medium leading-none">{a.name.split(" ")[0]}</p>
                        <p className="text-[9px] text-muted-foreground mt-0.5">{a.role.split(" ")[0]}</p>
                      </div>
                      <div className="size-8 rounded-lg grid place-items-center text-xs font-bold text-white shadow-sm"
                        style={{ background: a.avatarColor }}>
                        {a.name[0]}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>

  );
}
