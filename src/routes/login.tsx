import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/store/auth";
import { Sparkles, Mail, Lock, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { toast, Toaster } from "sonner";
import { GlowOrbs } from "@/components/GlowOrbs";
import { auth, googleProvider } from "@/lib/firebase";
import { signInWithEmailAndPassword, signInWithPopup } from "firebase/auth";

export const Route = createFileRoute("/login")({
  beforeLoad: () => {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("virtulync.auth");
        if (raw && JSON.parse(raw)?.state?.user) throw redirect({ to: "/dashboard" });
      } catch (e) {
        if ((e as { isRedirect?: boolean }).isRedirect) throw e;
      }
    }
  },
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success("Welcome back!");
      navigate({ to: "/dashboard" });
    } catch (err: any) {
      toast.error(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setGoogleLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      toast.success("Welcome back!");
      navigate({ to: "/dashboard" });
    } catch (err: any) {
      toast.error(err.message || "Google sign-in failed");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background text-foreground">
      <div className="relative hidden lg:flex flex-col justify-between p-10 overflow-hidden border-r border-border">
        <GlowOrbs />
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="relative space-y-12">
          <div className="animate-fade-in-up">
            <img src="/Logo VL.png" alt="Virtulync Logo" className="h-32 w-auto object-contain" />
          </div>
          
          <div className="space-y-6 max-w-md animate-fade-in-up" style={{ animationDelay: "100ms" }}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs glass border border-primary/20">
              <span className="size-1.5 rounded-full bg-primary animate-pulse-glow" />
              <span className="text-muted-foreground">Trusted by distributed teams</span>
            </div>
            <h1 className="text-5xl font-semibold tracking-tight text-balance leading-[1.05]">
              Coordinate your <span className="gradient-text">virtual team</span> with clarity.
            </h1>
            <p className="text-muted-foreground text-balance text-lg">
              Tasks, workflows and analytics in one calm, focused workspace — built for the modern distributed team.
            </p>
            <ul className="space-y-2.5 text-sm">
              {["Real-time kanban with drag-and-drop", "Workload & productivity analytics", "Glass UI that feels effortless"].map((f, i) => (
                <li key={f} className="flex items-center gap-2.5 animate-fade-in-up" style={{ animationDelay: `${200 + i * 80}ms` }}>
                  <CheckCircle2 className="size-4 text-primary shrink-0" />
                  <span className="text-muted-foreground">{f}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="relative text-xs text-muted-foreground">© Virtulync 2026</div>
      </div>

      <div className="flex items-center justify-center p-5 sm:p-10 min-h-screen lg:min-h-0">
        <div className="w-full max-w-sm space-y-6 animate-fade-in-up">
          <div className="lg:hidden mb-6 flex justify-center">
            <img src="/Logo VL.png" alt="Virtulync Logo" className="h-20 w-auto object-contain" />
          </div>

          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Welcome back</h2>
            <p className="text-sm text-muted-foreground mt-1">Log in to your workspace.</p>
          </div>

          <button
            onClick={loginWithGoogle}
            disabled={googleLoading || loading}
            className="w-full h-11 rounded-lg border border-border bg-card hover:bg-accent transition-all flex items-center justify-center gap-3 text-sm font-medium disabled:opacity-50 shadow-sm"
          >
            {googleLoading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <svg className="size-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
            )}
            <span>Sign in with Google</span>
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or continue with email</span>
            </div>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-3">
              <label className="block">
                <span className="text-xs font-medium text-muted-foreground">Email</span>
                <div className="mt-1 flex items-center gap-2 h-11 px-3 rounded-lg bg-input border border-border focus-within:border-primary transition-colors">
                  <Mail className="size-4 text-muted-foreground" />
                  <input
                    type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                    className="bg-transparent flex-1 text-sm outline-none"
                    placeholder="Email Address"
                  />
                </div>
              </label>
              <label className="block">
                <span className="text-xs font-medium text-muted-foreground">Password</span>
                <div className="mt-1 flex items-center gap-2 h-11 px-3 rounded-lg bg-input border border-border focus-within:border-primary transition-colors">
                  <Lock className="size-4 text-muted-foreground" />
                  <input
                    type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                    className="bg-transparent flex-1 text-sm outline-none"
                    placeholder="Password"
                  />
                </div>
              </label>
            </div>

            <button
              type="submit" disabled={loading || googleLoading}
              className="group w-full h-11 rounded-lg gradient-primary text-primary-foreground font-medium shadow-glow hover:shadow-[0_15px_50px_-10px_color-mix(in_oklch,var(--primary)_60%,transparent)] hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-60 disabled:translate-y-0 inline-flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="size-4 animate-spin-slow" /> : null}
              <span>{loading ? "Signing in…" : "Sign in"}</span>
              {!loading && <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />}
            </button>
          </form>

          <p className="text-sm text-center text-muted-foreground">
            New here?{" "}
            <Link to="/signup" className="text-primary hover:underline">Create an account</Link>
          </p>
        </div>
      </div>

      <Toaster position="top-right" richColors />
    </div>
  );
}

