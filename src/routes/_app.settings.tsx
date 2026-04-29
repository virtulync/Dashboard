import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/store/auth";
import { useData } from "@/store/data";
import { applyTheme, getInitialTheme, type Theme } from "@/lib/theme";
import { toast } from "sonner";
import { Sun, Moon, Bell, BellOff, LogOut } from "lucide-react";

export const Route = createFileRoute("/_app/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const user = useAuth((s) => s.user);
  const updateProfile = useAuth((s) => s.updateProfile);
  const logout = useAuth((s) => s.logout);
  const navigate = useNavigate();
  const notif = useData((s) => s.notificationsEnabled);
  const setNotif = useData((s) => s.setNotifications);

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [role, setRole] = useState(user?.role || "");
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => { setTheme(getInitialTheme()); }, []);

  const onSave = () => {
    updateProfile({ name: name.trim(), email: email.trim(), role: role.trim() });
    toast.success("Profile updated");
  };

  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next); applyTheme(next);
  };

  if (!user) return null;

  return (
    <div className="space-y-4 animate-fade-in-up w-full max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your profile and preferences.</p>
      </div>

      <div className="glass rounded-xl p-5 shadow-card space-y-4">
        <h2 className="font-semibold">Profile</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Name"><input className="modal-input" value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Email"><input className="modal-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <Field label="Role"><input className="modal-input" value={role} onChange={(e) => setRole(e.target.value)} /></Field>
        </div>
        <div className="flex justify-end">
          <button onClick={onSave} className="h-9 px-4 rounded-lg gradient-primary text-primary-foreground text-sm font-medium shadow-glow">
            Save changes
          </button>
        </div>
      </div>

      <div className="glass rounded-xl p-5 shadow-card space-y-3">
        <h2 className="font-semibold">Preferences</h2>

        <Row
          icon={theme === "dark" ? Moon : Sun}
          title="Appearance"
          subtitle={`Currently ${theme === "dark" ? "dark" : "light"} mode`}
          action={
            <button onClick={toggleTheme} className="h-9 px-3 rounded-lg border border-border text-sm hover:bg-accent">
              Switch to {theme === "dark" ? "light" : "dark"}
            </button>
          }
        />

        <Row
          icon={notif ? Bell : BellOff}
          title="Notifications"
          subtitle="Activity alerts in the topbar"
          action={
            <Switch checked={notif} onChange={(v) => { setNotif(v); toast.success(v ? "Notifications on" : "Notifications off"); }} />
          }
        />
      </div>

      <div className="glass rounded-xl p-4 md:p-5 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-semibold">Sign out</h2>
          <p className="text-xs text-muted-foreground mt-1">End your session on this device.</p>
        </div>
        <button
          onClick={() => { logout(); navigate({ to: "/login" }); }}
          className="h-9 px-3 rounded-lg border border-destructive/40 text-destructive text-sm font-medium hover:bg-destructive/10 inline-flex items-center gap-1.5"
        >
          <LogOut className="size-3.5" /> Log out
        </button>
      </div>

      <style>{`.modal-input{width:100%;height:2.25rem;padding:0 .65rem;border-radius:.5rem;background:var(--input);border:1px solid var(--border);font-size:.875rem;color:var(--foreground);outline:none}.modal-input:focus{border-color:var(--primary)}`}</style>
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

function Row({ icon: Icon, title, subtitle, action }: { icon: React.ComponentType<{ className?: string }>; title: string; subtitle: string; action: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div className="flex items-center gap-3">
        <div className="size-9 rounded-lg bg-muted/50 grid place-items-center">
          <Icon className="size-4 text-primary" />
        </div>
        <div>
          <p className="text-sm font-medium">{title}</p>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      {action}
    </div>
  );
}

function Switch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full transition-colors ${checked ? "bg-primary" : "bg-muted"}`}
      aria-pressed={checked}
    >
      <span className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : ""}`} />
    </button>
  );
}
