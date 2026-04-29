import { useEffect, useRef, useState } from "react";
import { Outlet, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard, CheckSquare, Users, BarChart3, Settings, LogOut,
  Menu, Bell, Search, Sun, Moon, Sparkles, Plus, ArrowUpRight, Globe, X
} from "lucide-react";
import { useAuth } from "@/store/auth";
import { useData } from "@/store/data";
import { applyTheme, getInitialTheme, type Theme } from "@/lib/theme";
import { Toaster } from "sonner";



const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/tasks", label: "Tasks", icon: CheckSquare },
  { to: "/team", label: "Team", icon: Users },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function AppLayout() {
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const notificationsEnabled = useData((s) => s.notificationsEnabled);
  const activity = useData((s) => s.activity);
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });

  const projects = useData((s) => s.projects);
  const addProject = useData((s) => s.addProject);
  const removeProject = useData((s) => s.removeProject);
  const tasks = useData((s) => s.tasks);
  const members = useData((s) => s.members);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>("dark");
  const [notifOpen, setNotifOpen] = useState(false);
  const [addingProject, setAddingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const PAGES = [
    { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
    { label: "Tasks", to: "/tasks", icon: CheckSquare },
    { label: "Team", to: "/team", icon: Users },
    { label: "Analytics", to: "/analytics", icon: BarChart3 },
    { label: "Settings", to: "/settings", icon: Settings },
  ] as const;

  const searchResults = searchQuery.trim().length < 1 ? null : (() => {
    const q = searchQuery.toLowerCase();
    return {
      tasks: tasks.filter((t) =>
        `${t.title} ${t.description} ${t.project}`.toLowerCase().includes(q)
      ).slice(0, 4),
      members: members.filter((m) =>
        `${m.name} ${m.role} ${m.email}`.toLowerCase().includes(q)
      ).slice(0, 3),
      pages: PAGES.filter((p) => p.label.toLowerCase().includes(q)),
    };
  })();

  const hasResults = searchResults &&
    (searchResults.tasks.length + searchResults.members.length + searchResults.pages.length) > 0;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setSearchOpen(false); setSearchQuery(""); }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  const PROJECT_COLORS = ["var(--primary)", "var(--info)", "var(--warning)", "var(--destructive)", "var(--success)"];

  const handleAddProject = () => {
    const name = newProjectName.trim();
    if (!name) return;
    const color = PROJECT_COLORS[projects.length % PROJECT_COLORS.length];
    addProject(name, color);
    setNewProjectName("");
    setAddingProject(false);
  };

  useEffect(() => {
    const t = getInitialTheme();
    setTheme(t);
    applyTheme(t);
  }, []);

  useEffect(() => {
    if (!user) navigate({ to: "/login" });
  }, [user, navigate]);

  useEffect(() => {
    setMobileOpen(false);
  }, [path]);

  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
  };

  if (!user) return null;

  const initials = user.name.split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 z-40 h-screen shrink-0 border-r border-sidebar-border bg-sidebar transition-all duration-300
          ${collapsed ? "md:w-[76px]" : "md:w-64"}
          ${mobileOpen ? "translate-x-0 w-64" : "-translate-x-full md:translate-x-0 w-64"}`}
      >
        <div className="flex items-center justify-center h-16 px-4 border-b border-sidebar-border overflow-hidden">
          <img
            src={collapsed ? "/Favicon VL.png" : "/Logo VL.png"}
            alt="Virtulync"
            className={`object-contain transition-all duration-300 ${collapsed ? "h-8 w-8" : "h-14 w-auto"}`}
          />
        </div>

        <div className="flex-1 overflow-auto scrollbar-thin py-4 px-3 space-y-6">
          {/* General Section */}
          <div>
            {!collapsed && <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">General</p>}
            <nav className="space-y-1">
              {NAV.map((item) => {
                const active = path.startsWith(item.to);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all relative group
                      ${active
                        ? "bg-sidebar-accent text-primary font-medium shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--primary)_15%,transparent)]"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground"}`}
                  >
                    <Icon className={`size-4 shrink-0 ${active ? "text-primary" : "text-muted-foreground group-hover:text-foreground transition-colors"}`} />
                    {!collapsed && <span>{item.label}</span>}
                    {active && !collapsed && (
                      <span className="ml-auto size-1 rounded-full bg-primary animate-pulse-glow" />
                    )}
                    {active && collapsed && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-r-full" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Projects Section */}
          {!collapsed && (
            <div className="animate-fade-in">
              <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 flex items-center justify-between">
                Starred Projects
                <button onClick={() => setAddingProject((v) => !v)} className="hover:text-primary transition-colors"><Plus className="size-3" /></button>
              </p>
              {addingProject && (
                <form
                  onSubmit={(e) => { e.preventDefault(); handleAddProject(); }}
                  className="px-3 mb-2 flex gap-1"
                >
                  <input
                    autoFocus
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    placeholder="Project name…"
                    className="flex-1 h-7 px-2 rounded-md bg-input border border-border text-xs outline-none focus:border-primary"
                  />
                  <button type="submit" className="h-7 px-2 rounded-md bg-primary/15 text-primary text-xs hover:bg-primary/25">Add</button>
                  <button type="button" onClick={() => { setAddingProject(false); setNewProjectName(""); }} className="h-7 px-1.5 rounded-md hover:bg-accent">
                    <X className="size-3" />
                  </button>
                </form>
              )}
              <div className="space-y-0.5">
                {projects.map((p) => (
                  <div key={p.id} className="group flex items-center gap-3 rounded-lg px-3 py-1.5 text-[13px] text-sidebar-foreground/70 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground transition-all">
                    <span className="size-1.5 rounded-full shrink-0" style={{ background: p.color }} />
                    <button
                      className="flex-1 flex items-center gap-1 text-left truncate"
                      onClick={() => {
                        const ev = new CustomEvent("project-filter", { detail: p.name });
                        window.dispatchEvent(ev);
                        navigate({ to: "/tasks" });
                      }}
                    >
                      <span className="truncate">{p.name}</span>
                      <ArrowUpRight className="size-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                    </button>
                    <button
                      onClick={() => removeProject(p.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-destructive"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                ))}
                {projects.length === 0 && (
                  <p className="px-3 py-2 text-xs text-muted-foreground">No projects yet.</p>
                )}
              </div>
            </div>
          )}

          {/* Plan Usage */}
          {!collapsed && (
            <div className="px-3 pt-4 border-t border-sidebar-border animate-fade-in">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 mb-2">
                <span>Free Plan</span>
                <span className="text-primary">80%</span>
              </div>
              <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                <div className="h-full bg-primary rounded-full" style={{ width: "80%" }} />
              </div>
              <button className="mt-3 w-full py-1.5 rounded-lg bg-primary/10 text-primary text-[11px] font-bold hover:bg-primary/20 transition-colors border border-primary/20">
                Upgrade Pro
              </button>
            </div>
          )}
        </div>

        <div className="p-3 border-t border-sidebar-border">
          <nav className="space-y-1">
            <button className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground transition-all group">
              <Globe className="size-4 text-muted-foreground group-hover:text-primary transition-colors" />
              {!collapsed && <span>Help Center</span>}
            </button>


            <button
              onClick={() => { logout(); navigate({ to: "/login" }); }}
              className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent/40 hover:text-destructive transition-all group"
            >
              <LogOut className="size-4 text-muted-foreground group-hover:text-destructive transition-colors" />
              {!collapsed && <span>Log out</span>}
            </button>
          </nav>
        </div>

      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden flex border-t border-sidebar-border bg-sidebar">
        {NAV.map((item) => {
          const active = path.startsWith(item.to);
          const Icon = item.icon;
          return (
            <Link key={item.to} to={item.to} className={`flex-1 flex flex-col items-center justify-center py-2 gap-0.5 text-[10px] transition-colors ${
              active ? "text-primary" : "text-sidebar-foreground/50"
            }`}>
              <Icon className="size-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-20 h-14 md:h-16 border-b border-border glass flex items-center gap-2 md:gap-3 px-3 md:px-6">
          <button
            onClick={() => {
              if (window.innerWidth < 768) setMobileOpen((v) => !v);
              else setCollapsed((v) => !v);
            }}
            className="size-9 grid place-items-center rounded-lg hover:bg-accent transition-colors"
            aria-label="Toggle sidebar"
          >
            <Menu className="size-4" />
          </button>

          <div ref={searchRef} className="flex relative items-center max-w-md flex-1">
            <div className="flex items-center gap-2 w-full px-3 h-9 rounded-lg bg-muted/60 border border-border focus-within:border-primary transition-colors">
              <Search className="size-4 text-muted-foreground shrink-0" />
              <input
                placeholder="Search…"
                className="bg-transparent flex-1 text-sm outline-none placeholder:text-muted-foreground min-w-0"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setSearchOpen(true); }}
                onFocus={() => setSearchOpen(true)}
              />
              {searchQuery && (
                <button onClick={() => { setSearchQuery(""); setSearchOpen(false); }} className="text-muted-foreground hover:text-foreground shrink-0">
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            {searchOpen && searchQuery.trim().length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 rounded-xl glass shadow-card border border-border overflow-hidden z-50 animate-fade-in-up">
                {!hasResults ? (
                  <p className="px-4 py-3 text-sm text-muted-foreground">No results for "{searchQuery}"</p>
                ) : (
                  <div className="max-h-80 overflow-auto scrollbar-thin">
                    {searchResults!.pages.length > 0 && (
                      <div>
                        <p className="px-3 pt-2.5 pb-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">Pages</p>
                        {searchResults!.pages.map((p) => (
                          <Link
                            key={p.to} to={p.to}
                            onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
                            className="flex items-center gap-3 px-3 py-2 hover:bg-accent/50 transition-colors"
                          >
                            <p.icon className="size-4 text-primary shrink-0" />
                            <span className="text-sm font-medium">{p.label}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                    {searchResults!.tasks.length > 0 && (
                      <div>
                        <p className="px-3 pt-2.5 pb-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">Tasks</p>
                        {searchResults!.tasks.map((t) => (
                          <button
                            key={t.id}
                            onClick={() => {
                              setSearchOpen(false);
                              setSearchQuery("");
                              navigate({ to: "/tasks" });
                              setTimeout(() => window.dispatchEvent(new CustomEvent("global-search", { detail: t.title })), 100);
                            }}
                            className="w-full flex items-center gap-3 px-3 py-2 hover:bg-accent/50 transition-colors text-left"
                          >
                            <CheckSquare className="size-4 text-muted-foreground shrink-0" />
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate">{t.title}</p>
                              <p className="text-xs text-muted-foreground">{t.project} · {t.status}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                    {searchResults!.members.length > 0 && (
                      <div>
                        <p className="px-3 pt-2.5 pb-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">Members</p>
                        {searchResults!.members.map((m) => (
                          <button
                            key={m.id}
                            onClick={() => { setSearchOpen(false); setSearchQuery(""); navigate({ to: "/team" }); }}
                            className="w-full flex items-center gap-3 px-3 py-2 hover:bg-accent/50 transition-colors text-left"
                          >
                            <div className="size-6 rounded-full grid place-items-center text-[10px] font-bold text-white shrink-0" style={{ background: m.avatarColor }}>
                              {m.name.split(" ").map((s) => s[0]).join("")}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate">{m.name}</p>
                              <p className="text-xs text-muted-foreground">{m.role}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="ml-auto flex items-center gap-1">
            <button
              onClick={toggleTheme}
              className="size-9 grid place-items-center rounded-lg hover:bg-accent transition-colors"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>

            <div className="relative">
              <button
                onClick={() => setNotifOpen((v) => !v)}
                className="size-9 grid place-items-center rounded-lg hover:bg-accent transition-colors relative"
                aria-label="Notifications"
              >
                <Bell className="size-4" />
                {notificationsEnabled && activity.length > 0 && (
                  <span className="absolute top-2 right-2 size-2 rounded-full bg-primary" />
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 sm:w-80 max-w-[calc(100vw-2rem)] rounded-xl glass shadow-card overflow-hidden animate-fade-in-up">
                  <div className="px-4 py-3 border-b border-border text-sm font-medium">Activity</div>
                  <div className="max-h-80 overflow-auto scrollbar-thin">
                    {activity.length === 0 ? (
                      <div className="p-6 text-sm text-muted-foreground text-center">No activity yet</div>
                    ) : (
                      activity.slice(0, 8).map((a) => (
                        <div key={a.id} className="px-4 py-2.5 text-sm border-b border-border/60 last:border-0 hover:bg-accent/40">
                          <p>{a.message}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {new Date(a.createdAt).toLocaleString()}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pl-2 border-l border-border">
              <div className="relative">
                <div className="size-8 md:size-9 rounded-full gradient-primary grid place-items-center text-primary-foreground font-semibold text-sm shadow-glow">
                  {initials}
                </div>
                <span className="absolute bottom-0 right-0 size-2 md:size-2.5 rounded-full bg-[color:var(--success)] ring-2 ring-background" />
              </div>
              <div className="hidden sm:block leading-tight">
                <p className="text-sm font-medium">{user.name}</p>
                <p className="text-xs text-muted-foreground">{user.role}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          <div className="p-3 md:p-6 pb-20 md:pb-6">
            <Outlet />
          </div>
        </main>
      </div>

      <Toaster theme={theme} position="top-right" richColors />
    </div>
  );
}



