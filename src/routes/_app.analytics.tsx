import { createFileRoute } from "@tanstack/react-router";
import { useData } from "@/store/data";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, Legend, LineChart, Line,
} from "recharts";

export const Route = createFileRoute("/_app/analytics")({
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const tasks = useData((s) => s.tasks);
  const members = useData((s) => s.members);

  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === "completed").length;
  const completionRate = total ? Math.round((completed / total) * 100) : 0;

  const byPriority = ["urgent", "high", "medium", "low"].map((p) => ({
    name: p[0].toUpperCase() + p.slice(1),
    value: tasks.filter((t) => t.priority === p).length,
  }));

  const byStatusColors = ["var(--warning)", "var(--info)", "var(--success)"];
  const byStatus = [
    { name: "Pending", value: tasks.filter((t) => t.status === "pending").length },
    { name: "In Progress", value: tasks.filter((t) => t.status === "in-progress").length },
    { name: "Completed", value: completed },
  ];

  const productivity = members.map((m) => {
    const t = tasks.filter((x) => x.assigneeId === m.id);
    return {
      name: m.name.split(" ")[0],
      completed: t.filter((x) => x.status === "completed").length,
      active: t.filter((x) => x.status !== "completed").length,
    };
  });

  const trend = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    const k = d.toISOString().slice(0, 10);
    return {
      day: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      created: tasks.filter((t) => t.createdAt.slice(0, 10) === k).length,
      completed: tasks.filter((t) => t.updatedAt.slice(0, 10) === k && t.status === "completed").length,
    };
  });

  return (
    <div className="space-y-4 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
        <p className="text-sm text-muted-foreground">Insights into your team's performance.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <Kpi label="Completion rate" value={`${completionRate}%`} />
        <Kpi label="Total tasks" value={total} />
        <Kpi label="Completed" value={completed} />
        <Kpi label="Active members" value={members.length} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="Created vs Completed (14d)">
          <div className="h-56 sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="created" stroke="var(--info)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="completed" stroke="var(--primary)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Status distribution">
          <div className="h-56 sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byStatus} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} stroke="var(--background)" strokeWidth={2}>
                  {byStatus.map((_, i) => <Cell key={i} fill={byStatusColors[i]} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Team productivity">
          <div className="h-56 sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productivity}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="completed" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="active" fill="var(--info)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Tasks by priority">
          <div className="h-56 sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byPriority} layout="vertical">
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="value" fill="var(--primary)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}

const tooltipStyle = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  fontSize: 12,
  color: "var(--foreground)",
};

function Kpi({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="glass rounded-xl p-3 sm:p-4 shadow-card">
      <p className="text-xs text-muted-foreground truncate">{label}</p>
      <p className="mt-1 sm:mt-2 text-2xl sm:text-3xl font-semibold tracking-tight gradient-text">{value}</p>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="glass rounded-xl p-5 shadow-card">
      <h3 className="font-semibold mb-4">{title}</h3>
      {children}
    </div>
  );
}
