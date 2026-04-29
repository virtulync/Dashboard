import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Priority = "low" | "medium" | "high" | "urgent";
export type Status = "pending" | "in-progress" | "completed";

export type Comment = {
  id: string;
  author: string;
  text: string;
  createdAt: string;
};

export type Task = {
  id: string;
  title: string;
  description: string;
  assigneeId: string | null;
  priority: Priority;
  status: Status;
  deadline: string | null;
  project: string;
  createdAt: string;
  updatedAt: string;
  comments: Comment[];
};

export type Member = {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarColor: string;
};

export type Activity = {
  id: string;
  type: "task_created" | "task_updated" | "task_completed" | "comment" | "member_added";
  message: string;
  createdAt: string;
};

export type Project = {
  id: string;
  name: string;
  color: string;
};

const colors = ["#34CAA9", "#7c5cff", "#ff7a59", "#ffb547", "#5cc6ff", "#ff6699"];

const seedMembers: Member[] = [
  { id: "m1", name: "Aiden Park", email: "aiden@virtulync.app", role: "Project Lead", avatarColor: colors[0] },
  { id: "m2", name: "Maya Chen", email: "maya@virtulync.app", role: "Designer", avatarColor: colors[1] },
  { id: "m3", name: "Leo Rivera", email: "leo@virtulync.app", role: "Engineer", avatarColor: colors[2] },
  { id: "m4", name: "Sofia Khan", email: "sofia@virtulync.app", role: "Operations", avatarColor: colors[3] },
];

function iso(daysFromNow = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString();
}

const seedTasks: Task[] = [
  {
    id: "t1", title: "Design onboarding flow", description: "New 3-step onboarding with progress.",
    assigneeId: "m2", priority: "high", status: "in-progress", deadline: iso(3),
    project: "Web App", createdAt: iso(-5), updatedAt: iso(-1), comments: [],
  },
  {
    id: "t2", title: "Set up CI/CD pipeline", description: "GitHub Actions + preview deploys.",
    assigneeId: "m3", priority: "urgent", status: "pending", deadline: iso(1),
    project: "Platform", createdAt: iso(-2), updatedAt: iso(-2), comments: [],
  },
  {
    id: "t3", title: "Q3 roadmap review", description: "Align team on Q3 deliverables.",
    assigneeId: "m1", priority: "medium", status: "completed", deadline: iso(-1),
    project: "Strategy", createdAt: iso(-10), updatedAt: iso(-1), comments: [],
  },
  {
    id: "t4", title: "Customer interview synthesis", description: "Compile findings from 8 interviews.",
    assigneeId: "m4", priority: "medium", status: "in-progress", deadline: iso(5),
    project: "Research", createdAt: iso(-3), updatedAt: iso(0), comments: [],
  },
  {
    id: "t5", title: "Launch newsletter", description: "Draft + schedule monthly newsletter.",
    assigneeId: "m2", priority: "low", status: "pending", deadline: iso(7),
    project: "Marketing", createdAt: iso(-1), updatedAt: iso(-1), comments: [],
  },
  {
    id: "t6", title: "API rate limiting", description: "Implement per-key throttling.",
    assigneeId: "m3", priority: "high", status: "completed", deadline: iso(-2),
    project: "Platform", createdAt: iso(-12), updatedAt: iso(-2), comments: [],
  },
];

const seedActivity: Activity[] = [
  { id: "a1", type: "task_completed", message: "Aiden completed 'Q3 roadmap review'", createdAt: iso(-1) },
  { id: "a2", type: "task_created", message: "Maya created 'Launch newsletter'", createdAt: iso(-1) },
  { id: "a3", type: "member_added", message: "Sofia joined Operations", createdAt: iso(-2) },
];

const seedProjects: Project[] = [
  { id: "p1", name: "Web App Refactor", color: "var(--primary)" },
  { id: "p2", name: "Platform Scaling", color: "var(--info)" },
  { id: "p3", name: "Q4 Marketing", color: "var(--warning)" },
];

type DataState = {
  tasks: Task[];
  members: Member[];
  activity: Activity[];
  projects: Project[];
  notificationsEnabled: boolean;
  setNotifications: (v: boolean) => void;
  addTask: (t: Omit<Task, "id" | "createdAt" | "updatedAt" | "comments">) => Task;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  setStatus: (id: string, status: Status) => void;
  addComment: (taskId: string, author: string, text: string) => void;
  addMember: (m: Omit<Member, "id" | "avatarColor">) => Member;
  removeMember: (id: string) => void;
  pushActivity: (a: Omit<Activity, "id" | "createdAt">) => void;
  addProject: (name: string, color: string) => Project;
  removeProject: (id: string) => void;
};

export const useData = create<DataState>()(
  persist(
    (set, get) => ({
      tasks: seedTasks,
      members: seedMembers,
      activity: seedActivity,
      projects: seedProjects,
      notificationsEnabled: true,
      setNotifications: (v) => set({ notificationsEnabled: v }),
      addTask: (t) => {
        const task: Task = {
          ...t,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          comments: [],
        };
        set({ tasks: [task, ...get().tasks] });
        get().pushActivity({ type: "task_created", message: `New task: '${task.title}'` });
        return task;
      },
      updateTask: (id, patch) => {
        set({
          tasks: get().tasks.map((t) =>
            t.id === id ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t
          ),
        });
        get().pushActivity({ type: "task_updated", message: `Task updated` });
      },
      deleteTask: (id) => set({ tasks: get().tasks.filter((t) => t.id !== id) }),
      setStatus: (id, status) => {
        const t = get().tasks.find((x) => x.id === id);
        set({
          tasks: get().tasks.map((x) =>
            x.id === id ? { ...x, status, updatedAt: new Date().toISOString() } : x
          ),
        });
        if (t && status === "completed") {
          get().pushActivity({ type: "task_completed", message: `Completed '${t.title}'` });
        }
      },
      addComment: (taskId, author, text) => {
        set({
          tasks: get().tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  comments: [
                    ...t.comments,
                    { id: crypto.randomUUID(), author, text, createdAt: new Date().toISOString() },
                  ],
                  updatedAt: new Date().toISOString(),
                }
              : t
          ),
        });
        get().pushActivity({ type: "comment", message: `${author} commented on a task` });
      },
      addMember: (m) => {
        const member: Member = {
          ...m,
          id: crypto.randomUUID(),
          avatarColor: colors[Math.floor(Math.random() * colors.length)],
        };
        set({ members: [...get().members, member] });
        get().pushActivity({ type: "member_added", message: `${member.name} joined the team` });
        return member;
      },
      removeMember: (id) =>
        set({
          members: get().members.filter((m) => m.id !== id),
          tasks: get().tasks.map((t) =>
            t.assigneeId === id ? { ...t, assigneeId: null } : t
          ),
        }),
      pushActivity: (a) =>
        set({
          activity: [
            { ...a, id: crypto.randomUUID(), createdAt: new Date().toISOString() },
            ...get().activity,
          ].slice(0, 50),
        }),
      addProject: (name, color) => {
        const project: Project = { id: crypto.randomUUID(), name, color };
        set({ projects: [...get().projects, project] });
        return project;
      },
      removeProject: (id) => set({ projects: get().projects.filter((p) => p.id !== id) }),
    }),
    { name: "virtulync.data" }
  )
);
