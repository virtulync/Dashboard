import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { User as UserIcon, Mail, Lock, ArrowRight, Loader2, Zap } from "lucide-react";
import { toast, Toaster } from "sonner";
import { GlowOrbs } from "@/components/GlowOrbs";
import { auth, googleProvider } from "@/lib/firebase";
import { createUserWithEmailAndPassword, updateProfile, signInWithPopup } from "firebase/auth";

export const Route = createFileRoute("/signup")({
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) return toast.error("Password must be at least 6 characters");
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: name });
      toast.success("Welcome to Virtulync!");
      navigate({ to: "/dashboard" });
    } catch (err: any) {
      toast.error(err.message || "Could not create account");
    } finally {
      setLoading(false);
    }
  };

  const signupWithGoogle = async () => {
    setGoogleLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      toast.success("Welcome to Virtulync!");
      navigate({ to: "/dashboard" });
    } catch (err: any) {
      toast.error(err.message || "Google sign-up failed");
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
              <Zap className="size-3 text-primary" />
              <span className="text-muted-foreground">Free forever for small teams</span>
            </div>
            <h1 className="text-5xl font-semibold tracking-tight text-balance leading-[1.05]">
              Start coordinating in <span className="gradient-text">minutes</span>.
            </h1>
            <p className="text-muted-foreground text-balance text-lg">
              Free workspace. Add your team, plan tasks, and track outcomes — all in one place.
            </p>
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
            <h2 className="text-2xl font-semibold tracking-tight">Create account</h2>
            <p className="text-sm text-muted-foreground mt-1">It only takes a moment.</p>
          </div>

          <button
            onClick={signupWithGoogle}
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
            <span>Sign up with Google</span>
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
                <span className="text-xs font-medium text-muted-foreground">Full name</span>
                <div className="mt-1 flex items-center gap-2 h-11 px-3 rounded-lg bg-input border border-border focus-within:border-primary transition-colors">
                  <UserIcon className="size-4 text-muted-foreground" />
                  <input required value={name} onChange={(e) => setName(e.target.value)} className="bg-transparent flex-1 text-sm outline-none" placeholder="Full Name" />
                </div>
              </label>
              <label className="block">
                <span className="text-xs font-medium text-muted-foreground">Email</span>
                <div className="mt-1 flex items-center gap-2 h-11 px-3 rounded-lg bg-input border border-border focus-within:border-primary transition-colors">
                  <Mail className="size-4 text-muted-foreground" />
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="bg-transparent flex-1 text-sm outline-none" placeholder="Email Address" />
                </div>
              </label>
              <label className="block">
                <span className="text-xs font-medium text-muted-foreground">Password (min 6)</span>
                <div className="mt-1 flex items-center gap-2 h-11 px-3 rounded-lg bg-input border border-border focus-within:border-primary transition-colors">
                  <Lock className="size-4 text-muted-foreground" />
                  <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="bg-transparent flex-1 text-sm outline-none" placeholder="Password" />
                </div>
              </label>
            </div>

            <button
              type="submit" disabled={loading || googleLoading}
              className="group w-full h-11 rounded-lg gradient-primary text-primary-foreground font-medium shadow-glow hover:shadow-[0_15px_50px_-10px_color-mix(in_oklch,var(--primary)_60%,transparent)] hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-60 disabled:translate-y-0 inline-flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="size-4 animate-spin-slow" /> : null}
              <span>{loading ? "Creating…" : "Create account"}</span>
              {!loading && <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />}
            </button>
          </form>

          <p className="text-sm text-center text-muted-foreground">
            Have an account?{" "}
            <Link to="/login" className="text-primary hover:underline">Sign in</Link>
          </p>
        </div>
      </div>

      <Toaster position="top-right" richColors />
    </div>
  );
}
