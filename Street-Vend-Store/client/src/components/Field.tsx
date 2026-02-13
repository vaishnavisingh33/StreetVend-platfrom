import * as React from "react";
import { cn } from "@/lib/utils";

export function Field({
  label,
  hint,
  error,
  children,
  className,
  "data-testid": testId,
}: {
  label: string;
  hint?: string;
  error?: string | null;
  children: React.ReactNode;
  className?: string;
  "data-testid"?: string;
}) {
  return (
    <div data-testid={testId} className={cn("space-y-2", className)}>
      <div className="flex items-end justify-between gap-3">
        <div className="text-sm font-semibold">{label}</div>
        {hint ? <div className="text-xs text-muted-foreground">{hint}</div> : null}
      </div>
      {children}
      {error ? (
        <div className="text-xs font-semibold text-destructive">{error}</div>
      ) : null}
    </div>
  );
}
