import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check, Sparkles, Zap } from "lucide-react";
import { toast } from "sonner";

export function UpgradeDialog({ children }: { children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  const handleUpgrade = () => {
    toast.promise(new Promise((resolve) => setTimeout(resolve, 1500)), {
      loading: "Processing payment...",
      success: "Welcome to Virtulync Pro!",
      error: "Payment failed",
    });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || <Button>Upgrade Plan</Button>}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] glass border-primary/20 p-0 overflow-hidden shadow-glow">
        <div className="gradient-primary h-24 flex items-center justify-center relative overflow-hidden">
          <Zap className="size-16 text-white/20 absolute -right-4 -bottom-4 rotate-12" />
          <Sparkles className="size-8 text-white animate-pulse" />
        </div>
        <div className="p-8">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display font-bold">Upgrade to Virtulync Pro</DialogTitle>
            <DialogDescription className="text-muted-foreground pt-2">
              Unlock advanced analytics, unlimited team members, and priority AI insights.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-1 gap-4 py-6">
            {[
              "Unlimited tasks and projects",
              "Advanced productivity analytics",
              "Custom workflow pipelines",
              "Priority support & dedicated manager",
              "250GB storage for attachments",
            ].map((f) => (
              <div key={f} className="flex items-center gap-3">
                <div className="size-5 rounded-full bg-primary/10 grid place-items-center">
                  <Check className="size-3 text-primary" />
                </div>
                <span className="text-sm">{f}</span>
              </div>
            ))}
          </div>

          <div className="bg-muted/30 p-4 rounded-xl border border-border flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Pro Annual</p>
              <p className="text-2xl font-bold">$12<span className="text-sm font-normal text-muted-foreground">/mo</span></p>
            </div>
            <span className="text-[10px] font-bold bg-primary/10 text-primary px-2 py-1 rounded-full border border-primary/20">SAVE 20%</span>
          </div>

          <DialogFooter className="mt-8 gap-3 sm:justify-between">
            <p className="text-[10px] text-muted-foreground flex items-center gap-1 self-center">
              <span className="size-1 rounded-full bg-success" /> SSL Encrypted Checkout
            </p>
            <div className="flex gap-3">
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Later</Button>
              <Button onClick={handleUpgrade} className="gradient-primary text-primary-foreground shadow-glow">
                Start Pro Trial
              </Button>
            </div>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
