export function GlowOrbs({ className = "" }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      <div
        className="absolute -top-32 -left-20 size-[420px] rounded-full blur-3xl opacity-50 animate-orb"
        style={{ background: "radial-gradient(circle, color-mix(in oklch, var(--primary) 45%, transparent), transparent 70%)" }}
      />
      <div
        className="absolute -bottom-40 -right-10 size-[480px] rounded-full blur-3xl opacity-40 animate-orb"
        style={{ background: "radial-gradient(circle, color-mix(in oklch, var(--info) 40%, transparent), transparent 70%)", animationDelay: "-6s" }}
      />
      <div
        className="absolute top-1/3 right-1/4 size-[300px] rounded-full blur-3xl opacity-30 animate-orb"
        style={{ background: "radial-gradient(circle, color-mix(in oklch, var(--primary-glow) 50%, transparent), transparent 70%)", animationDelay: "-12s" }}
      />
    </div>
  );
}
