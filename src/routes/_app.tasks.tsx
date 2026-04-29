import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useData, type Task, type Status, type Priority } from "@/store/data";
import {
  DndContext, DragOverlay, PointerSensor, useSensor, useSensors,
  closestCorners, type DragEndEvent, type DragStartEvent, useDroppable, useDraggable,
} from "@dnd-kit/core";
import { Plus, LayoutGrid, Table as TableIcon, X, MessageSquare, Trash2, Calendar, Filter } from "lucide-react";
import { toast } from "sonner";
import { format, formatDistanceToNow } from "date-fns";
import { useAuth } from "@/store/auth";

export const Route = createFileRoute("/_app/tasks")({
  component: TasksPage,
});

const COLUMNS: { id: Status; label: string; color: string }[] = [
  { id: "pending", label: "Pending", color: "var(--warning)" },
  { id: "in-progress", label: "In Progress", color: "var(--info)" },
  { id: "completed", label: "Completed", color: "var(--success)" },
];

const PRIORITIES: { id: Priority; label: string; color: string }[] = [
  { id: "low", label: "Low", color: "color-mix(in oklch, var(--muted-foreground) 50%, transparent)" },
  { id: "medium", label: "Medium", color: "var(--info)" },
  { id: "high", label: "High", color: "var(--warning)" },
  { id: "urgent", label: "Urgent", color: "var(--destructive)" },
];

function TasksPage() {
  const tasks = useData((s) => s.tasks);
  const members = useData((s) => s.members);
  const addTask = useData((s) => s.addTask);
  const updateTask = useData((s) => s.updateTask);
  const deleteTask = useData((s) => s.deleteTask);
  const setStatus = useData((s) => s.setStatus);

  const [view, setView] = useState<"kanban" | "table">("kanban");
  const [search, setSearch] = useState("");
  const [filterPriority, setFilterPriority] = useState<Priority | "all">("all");
  const [filterAssignee, setFilterAssignee] = useState<string | "all">("all");
  const [filterProject, setFilterProject] = useState<string>("all");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [openTask, setOpenTask] = useState<Task | null>(null);
  const [creating, setCreating] = useState(false);

  // global search bridge
  useEffect(() => {
    const h = (e: Event) => setSearch((e as CustomEvent).detail || "");
    window.addEventListener("global-search", h as EventListener);
    return () => window.removeEventListener("global-search", h as EventListener);
  }, []);

  // project filter bridge from sidebar
  useEffect(() => {
    const h = (e: Event) => setFilterProject((e as CustomEvent<string>).detail || "all");
    window.addEventListener("project-filter", h as EventListener);
    return () => window.removeEventListener("project-filter", h as EventListener);
  }, []);

  const allProjects = useMemo(() => Array.from(new Set(tasks.map((t) => t.project))), [tasks]);

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (search && !`${t.title} ${t.description} ${t.project}`.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterPriority !== "all" && t.priority !== filterPriority) return false;
      if (filterAssignee !== "all" && t.assigneeId !== filterAssignee) return false;
      if (filterProject !== "all" && t.project !== filterProject) return false;
      return true;
    });
  }, [tasks, search, filterPriority, filterAssignee, filterProject]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const onDragStart = (e: DragStartEvent) => setActiveId(String(e.active.id));
  const onDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    const id = String(e.active.id);
    const overId = e.over?.id ? String(e.over.id) : null;
    if (!overId) return;
    const target = COLUMNS.find((c) => c.id === overId)?.id;
    if (target) {
      const t = tasks.find((x) => x.id === id);
      if (t && t.status !== target) {
        setStatus(id, target);
        toast.success(`Moved to ${COLUMNS.find((c) => c.id === target)!.label}`);
      }
    }
  };

  const activeTask = activeId ? tasks.find((t) => t.id === activeId) : null;

  return (
    <div className="space-y-4 animate-fade-in-up">
      <div className="flex items-start sm:items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tasks</h1>
          <p className="text-sm text-muted-foreground">Plan, assign and track work.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-border p-0.5 bg-card">
            <button
              onClick={() => setView("kanban")}
              className={`px-2.5 py-1.5 text-sm rounded-md flex items-center gap-1.5 transition-colors ${view === "kanban" ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              <LayoutGrid className="size-3.5" /> Kanban
            </button>
            <button
              onClick={() => setView("table")}
              className={`px-2.5 py-1.5 text-sm rounded-md flex items-center gap-1.5 transition-colors ${view === "table" ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              <TableIcon className="size-3.5" /> Table
            </button>
          </div>
          <button
            onClick={() => setCreating(true)}
            className="h-9 px-3 rounded-lg gradient-primary text-primary-foreground text-sm font-medium inline-flex items-center gap-1.5 shadow-glow hover:opacity-95"
          >
            <Plus className="size-4" /> New task
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Filter className="size-3.5" /> Filters:
        </div>
        <div className="flex flex-wrap gap-2">
        <select
          value={filterPriority} onChange={(e) => setFilterPriority(e.target.value as Priority | "all")}
          className="h-8 px-2 rounded-md bg-card border border-border text-sm"
        >
          <option value="all">All priorities</option>
          {PRIORITIES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
        <select
          value={filterAssignee} onChange={(e) => setFilterAssignee(e.target.value)}
          className="h-8 px-2 rounded-md bg-card border border-border text-sm"
        >
          <option value="all">All assignees</option>
          {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
        <select
          value={filterProject} onChange={(e) => setFilterProject(e.target.value)}
          className="h-8 px-2 rounded-md bg-card border border-border text-sm"
        >
          <option value="all">All projects</option>
          {allProjects.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        {(filterPriority !== "all" || filterAssignee !== "all" || filterProject !== "all" || search) && (
          <button
            onClick={() => { setFilterPriority("all"); setFilterAssignee("all"); setFilterProject("all"); setSearch(""); }}
            className="text-xs text-primary hover:underline"
          >Clear</button>
        )}
        </div>
        <span className="ml-auto text-xs text-muted-foreground">{filtered.length} of {tasks.length}</span>
      </div>

      {view === "kanban" ? (
        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={onDragStart} onDragEnd={onDragEnd}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {COLUMNS.map((col) => (
              <Column key={col.id} col={col} tasks={filtered.filter((t) => t.status === col.id)} onOpen={setOpenTask} />
            ))}
          </div>
          <DragOverlay>
            {activeTask && <TaskCard task={activeTask} dragging members={members} />}
          </DragOverlay>
        </DndContext>
      ) : (
        <TaskTable tasks={filtered} onOpen={setOpenTask} onDelete={(id) => { deleteTask(id); toast.success("Task deleted"); }} />
      )}

      {filtered.length === 0 && (
        <div className="glass rounded-xl p-10 text-center">
          <p className="text-sm text-muted-foreground">No tasks match your filters.</p>
        </div>
      )}

      {creating && (
        <TaskDialog
          onClose={() => setCreating(false)}
          onSave={(data) => { addTask(data); setCreating(false); toast.success("Task created"); }}
          members={members}
        />
      )}
      {openTask && (
        <TaskDetail
          task={openTask}
          onClose={() => setOpenTask(null)}
          onUpdate={(patch) => updateTask(openTask.id, patch)}
          onDelete={() => { deleteTask(openTask.id); setOpenTask(null); toast.success("Task deleted"); }}
        />
      )}
    </div>
  );
}

function Column({ col, tasks, onOpen }: { col: typeof COLUMNS[number]; tasks: Task[]; onOpen: (t: Task) => void }) {
  const { setNodeRef, isOver } = useDroppable({ id: col.id });
  const members = useData((s) => s.members);
  return (
    <div
      ref={setNodeRef}
      className={`glass rounded-xl p-3 min-h-[400px] transition-colors ${isOver ? "ring-2 ring-primary/60" : ""}`}
    >
      <div className="flex items-center justify-between px-2 py-1.5 mb-2">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full" style={{ background: col.color }} />
          <h3 className="font-medium text-sm">{col.label}</h3>
          <span className="text-xs text-muted-foreground">{tasks.length}</span>
        </div>
      </div>
      <div className="space-y-2">
        {tasks.map((t) => <DraggableCard key={t.id} task={t} members={members} onOpen={onOpen} />)}
        {tasks.length === 0 && (
          <div className="text-xs text-muted-foreground text-center py-6 border border-dashed border-border rounded-lg">
            Drop here
          </div>
        )}
      </div>
    </div>
  );
}

function DraggableCard({ task, members, onOpen }: { task: Task; members: ReturnType<typeof useData.getState>["members"]; onOpen: (t: Task) => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: task.id });
  return (
    <div
      ref={setNodeRef} {...listeners} {...attributes}
      onClick={() => !isDragging && onOpen(task)}
      style={{ opacity: isDragging ? 0.4 : 1 }}
      className="cursor-grab active:cursor-grabbing"
    >
      <TaskCard task={task} members={members} />
    </div>
  );
}

function TaskCard({ task, members, dragging }: { task: Task; members: ReturnType<typeof useData.getState>["members"]; dragging?: boolean }) {
  const a = members.find((m) => m.id === task.assigneeId);
  const p = PRIORITIES.find((x) => x.id === task.priority)!;
  const overdue = task.deadline && new Date(task.deadline) < new Date() && task.status !== "completed";
  return (
    <div className={`rounded-lg bg-card border border-border p-3 hover:border-primary/40 transition-all ${dragging ? "shadow-glow" : "shadow-card"}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="font-medium text-sm leading-snug">{task.title}</p>
        <span className="text-[10px] px-1.5 py-0.5 rounded-md font-medium shrink-0"
          style={{ background: `color-mix(in oklch, ${p.color} 18%, transparent)`, color: p.color }}>
          {p.label}
        </span>
      </div>
      {task.description && (
        <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">{task.description}</p>
      )}
      <div className="flex items-center justify-between mt-3 text-xs">
        <span className="text-muted-foreground">{task.project}</span>
        <div className="flex items-center gap-2">
          {task.deadline && (
            <span className={overdue ? "text-destructive" : "text-muted-foreground"}>
              {format(new Date(task.deadline), "MMM d")}
            </span>
          )}
          {a ? (
            <div className="size-6 rounded-full grid place-items-center text-[10px] font-semibold text-white"
              style={{ background: a.avatarColor }} title={a.name}>
              {a.name.split(" ").map((s) => s[0]).slice(0, 2).join("")}
            </div>
          ) : (
            <div className="size-6 rounded-full bg-muted border border-dashed border-border" />
          )}
        </div>
      </div>
      {task.comments.length > 0 && (
        <div className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground">
          <MessageSquare className="size-3" /> {task.comments.length}
        </div>
      )}
    </div>
  );
}

function TaskTable({ tasks, onOpen, onDelete }: { tasks: Task[]; onOpen: (t: Task) => void; onDelete: (id: string) => void }) {
  const members = useData((s) => s.members);
  return (
    <div className="glass rounded-xl overflow-hidden shadow-card">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs text-muted-foreground">
            <tr>
              <th className="text-left font-medium px-4 py-2.5">Task</th>
              <th className="text-left font-medium px-4 py-2.5">Project</th>
              <th className="text-left font-medium px-4 py-2.5">Status</th>
              <th className="text-left font-medium px-4 py-2.5">Priority</th>
              <th className="text-left font-medium px-4 py-2.5">Assignee</th>
              <th className="text-left font-medium px-4 py-2.5">Deadline</th>
              <th className="px-2"></th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((t) => {
              const a = members.find((m) => m.id === t.assigneeId);
              const p = PRIORITIES.find((x) => x.id === t.priority)!;
              const c = COLUMNS.find((x) => x.id === t.status)!;
              return (
                <tr key={t.id} className="border-t border-border hover:bg-accent/30 cursor-pointer" onClick={() => onOpen(t)}>
                  <td className="px-4 py-3 font-medium">{t.title}</td>
                  <td className="px-4 py-3 text-muted-foreground">{t.project}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 text-xs">
                      <span className="size-1.5 rounded-full" style={{ background: c.color }} />
                      {c.label}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-[11px] px-2 py-0.5 rounded-md font-medium"
                      style={{ background: `color-mix(in oklch, ${p.color} 18%, transparent)`, color: p.color }}>
                      {p.label}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {a ? (
                      <div className="flex items-center gap-2">
                        <div className="size-6 rounded-full grid place-items-center text-[10px] font-semibold text-white"
                          style={{ background: a.avatarColor }}>
                          {a.name.split(" ").map((s) => s[0]).slice(0, 2).join("")}
                        </div>
                        <span className="text-xs">{a.name}</span>
                      </div>
                    ) : <span className="text-xs text-muted-foreground">Unassigned</span>}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">
                    {t.deadline ? format(new Date(t.deadline), "MMM d, yyyy") : "—"}
                  </td>
                  <td className="px-2 py-3">
                    <button onClick={(e) => { e.stopPropagation(); onDelete(t.id); }}
                      className="p-1.5 rounded hover:bg-destructive/10 hover:text-destructive transition-colors">
                      <Trash2 className="size-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TaskDialog({
  onClose, onSave, members, initial,
}: {
  onClose: () => void;
  onSave: (data: Omit<Task, "id" | "createdAt" | "updatedAt" | "comments">) => void;
  members: ReturnType<typeof useData.getState>["members"];
  initial?: Partial<Task>;
}) {
  const [title, setTitle] = useState(initial?.title || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [assigneeId, setAssigneeId] = useState<string | null>(initial?.assigneeId ?? null);
  const [priority, setPriority] = useState<Priority>(initial?.priority || "medium");
  const [status, setStatus] = useState<Status>(initial?.status || "pending");
  const [deadline, setDeadline] = useState(initial?.deadline ? initial.deadline.slice(0, 10) : "");
  const [project, setProject] = useState(initial?.project || "Web App");

  return (
    <Modal onClose={onClose} title="New task">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return toast.error("Title is required");
          onSave({
            title: title.trim(), description: description.trim(),
            assigneeId, priority, status,
            deadline: deadline ? new Date(deadline).toISOString() : null,
            project: project.trim() || "General",
          });
        }}
        className="space-y-3"
      >
        <Field label="Title">
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="modal-input" autoFocus />
        </Field>
        <Field label="Description">
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="modal-input resize-none" />
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Project">
            <input value={project} onChange={(e) => setProject(e.target.value)} className="modal-input" />
          </Field>
          <Field label="Deadline">
            <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="modal-input" />
          </Field>
          <Field label="Assignee">
            <select value={assigneeId ?? ""} onChange={(e) => setAssigneeId(e.target.value || null)} className="modal-input">
              <option value="">Unassigned</option>
              {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </Field>
          <Field label="Priority">
            <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)} className="modal-input">
              {PRIORITIES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>
          </Field>
          <Field label="Status">
            <select value={status} onChange={(e) => setStatus(e.target.value as Status)} className="modal-input">
              {COLUMNS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </Field>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="h-9 px-3 rounded-lg border border-border text-sm hover:bg-accent">Cancel</button>
          <button type="submit" className="h-9 px-4 rounded-lg gradient-primary text-primary-foreground text-sm font-medium shadow-glow">Create</button>
        </div>
      </form>
    </Modal>
  );
}

function TaskDetail({
  task, onClose, onUpdate, onDelete,
}: {
  task: Task;
  onClose: () => void;
  onUpdate: (patch: Partial<Task>) => void;
  onDelete: () => void;
}) {
  const members = useData((s) => s.members);
  const addComment = useData((s) => s.addComment);
  const user = useAuth((s) => s.user);
  const [comment, setComment] = useState("");
  const a = members.find((m) => m.id === task.assigneeId);
  const c = COLUMNS.find((x) => x.id === task.status)!;
  const p = PRIORITIES.find((x) => x.id === task.priority)!;

  return (
    <Modal onClose={onClose} title={task.title} wide>
      <div className="grid md:grid-cols-[1fr_220px] gap-6">
        <div className="space-y-4">
          <textarea
            defaultValue={task.description}
            placeholder="Add a description…"
            rows={4}
            onBlur={(e) => onUpdate({ description: e.target.value })}
            className="modal-input resize-none"
          />

          <div>
            <h4 className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Comments</h4>
            <div className="space-y-2 max-h-60 overflow-auto scrollbar-thin pr-1">
              {task.comments.length === 0 && (
                <p className="text-sm text-muted-foreground">No comments yet.</p>
              )}
              {task.comments.map((cm) => (
                <div key={cm.id} className="rounded-lg bg-muted/40 p-3 text-sm">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">{cm.author}</span>
                    <span className="text-muted-foreground">{formatDistanceToNow(new Date(cm.createdAt), { addSuffix: true })}</span>
                  </div>
                  <p className="mt-1">{cm.text}</p>
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!comment.trim()) return;
                addComment(task.id, user?.name || "You", comment.trim());
                setComment("");
              }}
              className="mt-2 flex gap-2"
            >
              <input
                value={comment} onChange={(e) => setComment(e.target.value)}
                placeholder="Write a comment…" className="modal-input flex-1"
              />
              <button className="h-9 px-3 rounded-lg gradient-primary text-primary-foreground text-sm font-medium">Send</button>
            </form>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <SidePick label="Status" value={task.status}
            options={COLUMNS.map((x) => ({ value: x.id, label: x.label }))}
            onChange={(v) => onUpdate({ status: v as Status })} />
          <SidePick label="Priority" value={task.priority}
            options={PRIORITIES.map((x) => ({ value: x.id, label: x.label }))}
            onChange={(v) => onUpdate({ priority: v as Priority })} />
          <SidePick label="Assignee" value={task.assigneeId ?? ""}
            options={[{ value: "", label: "Unassigned" }, ...members.map((m) => ({ value: m.id, label: m.name }))]}
            onChange={(v) => onUpdate({ assigneeId: v || null })} />

          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Deadline</p>
            <input type="date"
              defaultValue={task.deadline ? task.deadline.slice(0, 10) : ""}
              onChange={(e) => onUpdate({ deadline: e.target.value ? new Date(e.target.value).toISOString() : null })}
              className="modal-input" />
          </div>

          <div className="text-xs text-muted-foreground space-y-1 pt-2 border-t border-border">
            <p>Project: <span className="text-foreground">{task.project}</span></p>
            <p>Created {formatDistanceToNow(new Date(task.createdAt), { addSuffix: true })}</p>
            <p className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full" style={{ background: c.color }} /> {c.label}
              <span className="ml-2" style={{ color: p.color }}>● {p.label}</span>
            </p>
            {a && <p>Assigned to <span className="text-foreground">{a.name}</span></p>}
          </div>

          <button onClick={onDelete}
            className="w-full h-9 rounded-lg border border-destructive/40 text-destructive text-sm font-medium hover:bg-destructive/10 inline-flex items-center justify-center gap-1.5">
            <Trash2 className="size-3.5" /> Delete task
          </button>
        </div>
      </div>
    </Modal>
  );
}

function SidePick({ label, value, options, onChange }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">{label}</p>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="modal-input">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

function Modal({ children, onClose, title, wide }: { children: React.ReactNode; onClose: () => void; title: string; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className={`w-full ${wide ? "sm:max-w-3xl" : "sm:max-w-md"} rounded-t-2xl sm:rounded-2xl glass shadow-card overflow-hidden max-h-[92dvh] flex flex-col`}>
        <div className="px-4 sm:px-5 py-3.5 border-b border-border flex items-center justify-between shrink-0">
          <h3 className="font-semibold truncate pr-2">{title}</h3>
          <button onClick={onClose} className="size-8 grid place-items-center rounded-md hover:bg-accent shrink-0">
            <X className="size-4" />
          </button>
        </div>
        <div className="p-4 sm:p-5 overflow-y-auto">{children}</div>
      </div>
      <style>{`.modal-input{width:100%;height:2.25rem;padding:0 .65rem;border-radius:.5rem;background:var(--input);border:1px solid var(--border);font-size:.875rem;color:var(--foreground);outline:none;transition:border-color .15s}.modal-input:focus{border-color:var(--primary)}textarea.modal-input{height:auto;padding:.55rem .65rem}`}</style>
    </div>
  );
}
