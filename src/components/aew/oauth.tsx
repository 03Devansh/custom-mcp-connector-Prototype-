import { useEffect, useState } from "react";
import { Check, Loader2, ShieldCheck } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DemoBadge, KeyValue } from "./primitives";

type Phase = "connecting" | "consent" | "granted";

export function OAuthDemoModal({
  open,
  serviceName,
  scopes,
  onOpenChange,
  onAuthorized,
}: {
  open: boolean;
  serviceName: string;
  scopes: string[];
  onOpenChange: (v: boolean) => void;
  onAuthorized: (grantedScopes: string[]) => void;
}) {
  const [phase, setPhase] = useState<Phase>("connecting");

  useEffect(() => {
    if (!open) return;
    setPhase("connecting");
    const t = setTimeout(() => setPhase("consent"), 1100);
    return () => clearTimeout(t);
  }, [open]);

  const granted = scopes.length ? scopes : ["read", "write"];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <DialogTitle className="text-base">
              {phase === "granted" ? "Authorization successful" : `Connect ${serviceName}`}
            </DialogTitle>
            <DemoBadge label="Demo OAuth flow" />
          </div>
        </DialogHeader>

        {phase === "connecting" ? (
          <div className="flex items-center gap-3 py-8 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            Connecting to authorization server...
          </div>
        ) : null}

        {phase === "consent" ? (
          <div className="space-y-5">
            <div className="rounded-lg border border-border bg-muted/40 p-4">
              <p className="text-sm font-medium text-foreground">Sign in to {serviceName}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                AEW is requesting access to your {serviceName} account.
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Requested permissions
              </p>
              <ul className="space-y-1.5">
                {["Read project data", "Read issues and records", "Create and update items"].map((p) => (
                  <li key={p} className="flex items-center gap-2 text-sm text-foreground">
                    <Check className="h-3.5 w-3.5 text-success" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setPhase("granted");
                  onAuthorized(granted);
                }}
              >
                Allow Access
              </Button>
            </div>
          </div>
        ) : null}

        {phase === "granted" ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 rounded-lg border border-success/30 bg-success/10 p-3.5">
              <ShieldCheck className="h-4 w-4 text-success" />
              <div>
                <p className="text-sm font-medium text-foreground">Connection established</p>
                <p className="text-xs text-muted-foreground">Access token and refresh token received.</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 rounded-lg border border-border p-3.5">
              <KeyValue label="Access token" value={<span className="font-mono">••••••••••••</span>} />
              <KeyValue label="Refresh token" value={<span className="font-mono">••••••••••••</span>} />
              <div className="col-span-2">
                <KeyValue
                  label="Granted scopes"
                  value={
                    <div className="flex flex-wrap gap-1">
                      {granted.map((s) => (
                        <span
                          key={s}
                          className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  }
                />
              </div>
            </div>
            <Button className="w-full" onClick={() => onOpenChange(false)}>
              Done
            </Button>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
