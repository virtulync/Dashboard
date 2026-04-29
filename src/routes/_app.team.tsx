import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useData } from "@/store/data";
import { UserPlus, Trash2, X } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/team")({
  component: TeamPage,
});

function TeamPage() {
  const members = useData((s) => s.members);
  const tasks = useData((s) => s.tasks);
  const addMember = useData((s) => s.addMember);
  const removeMember = useData((s) => s.removeMember);
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-4 animate-fade-in-up">
      <div className="flex items-start sm:items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Team</h1>
          <p className="text-sm text-muted-foreground">{members.length} members coordinating across projects.</p>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="h-9 px-3 rounded-lg gradient-primary text-primary-foreground text-sm font-medium inline-flex items-center gap-1.5 shadow-glow hover:opacity-95"
        >
          <UserPlus className="size-4" /> Add member
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
        {members.map((m) => {
          const assigned = tasks.filter((t) => t.assigneeId === m.id);
          const completed = assigned.filter((t) => t.status === "completed").length;
          const inProgress = assigned.filter((t) => t.status === "in-progress").length;
          const pct = assigned.length ? (completed / assigned.length) * 100 : 0;
          return (
            <div key={m.id} className="glass rounded-xl p-5 shadow-card group relative">
              <button
                onClick={() => { removeMember(m.id); toast.success(`Removed ${m.name}`); }}
                className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 size-7 grid place-items-center rounded-md hover:bg-destructive/10 hover:text-destructive transition"
              >
                <Trash2 className="size-3.5" />
              </button>
              <div className="flex items-center gap-3">
                <div className="size-12 rounded-full grid place-items-center text-white font-semibold"
                  style={{ background: m.avatarColor }}>
                  {m.name.split(" ").map((s) => s[0]).slice(0, 2).join("")}
                </div>
                <div className="min-w-0">
                  <p className="font-medium truncate">{m.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{m.role}</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-3 truncate">{m.email}</p>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <Stat label="Tasks" value={assigned.length} />
                <Stat label="Active" value={inProgress} />
                <Stat label="Done" value={completed} />
              </div>
              <div className="mt-3">
                <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1">
                  <span>Workload</span><span>{Math.round(pct)}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <div className="h-full gradient-primary transition-all duration-500" style={{ width: `${pct}%` }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {open && <AddMemberDialog onClose={() => setOpen(false)} onAdd={(m) => { addMember(m); setOpen(false); toast.success("Member added"); }} />}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-muted/40 p-2">
      <p className="text-sm font-semibold">{value}</p>
      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
    </div>
  );
}

function AddMemberDialog({ onClose, onAdd }: { onClose: () => void; onAdd: (m: { name: string; email: string; role: string }) => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Member");
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="w-full max-w-md my-auto sm:my-0 mt-10 sm:mt-0 max-h-[90vh] flex flex-col rounded-2xl glass shadow-card overflow-hidden animate-fade-in-up">
        <div className="px-5 py-3.5 border-b border-border flex items-center justify-between shrink-0">
          <h3 className="font-semibold">Add team member</h3>
          <button onClick={onClose} className="size-8 grid place-items-center rounded-md hover:bg-accent transition-colors">
            <X className="size-4" />
          </button>
        </div>
        <form
          className="p-5 space-y-4 overflow-y-auto"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim() || !email.trim()) return toast.error("Name and email required");
            onAdd({ name: name.trim(), email: email.trim(), role: role.trim() || "Member" });
          }}
        >
          <div className="space-y-3">
            <FieldI label="Name" value={name} onChange={setName} />
            <FieldI label="Email" value={email} onChange={setEmail} type="email" />
            <FieldI label="Role" value={role} onChange={setRole} />
          </div>
          <div className="flex flex-col sm:flex-row justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="h-10 sm:h-9 px-3 rounded-lg border border-border text-sm hover:bg-accent order-2 sm:order-1 transition-colors">Cancel</button>
            <button type="submit" className="h-10 sm:h-9 px-4 rounded-lg gradient-primary text-primary-foreground text-sm font-medium shadow-glow order-1 sm:order-2">Add member</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FieldI({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <input
        type={type} value={value} onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full h-9 px-3 rounded-lg bg-input border border-border text-sm outline-none focus:border-primary"
      />
    </label>
  );
}
