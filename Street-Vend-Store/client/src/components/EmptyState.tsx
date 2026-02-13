import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyState({
  icon: Icon,
  title,
  description,
  ctaLabel,
  onCta,
  testId,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  ctaLabel?: string;
  onCta?: () => void;
  testId?: string;
}) {
  return (
    <div
      data-testid={testId ?? "empty-state"}
      className="sv-panel sv-grain relative overflow-hidden p-7 text-center"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-transparent to-accent/8" />
      <div className="relative mx-auto flex max-w-xl flex-col items-center">
        <div className="grid h-14 w-14 place-items-center rounded-2xl border bg-background shadow-sm">
          <Icon className="h-6 w-6 text-primary" />
        </div>
        <h3 className="mt-4 text-lg font-extrabold">{title}</h3>
        {description ? (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        ) : null}
        {ctaLabel && onCta ? (
          <Button
            data-testid="empty-cta"
            onClick={onCta}
            className="mt-5 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/15 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/20"
          >
            {ctaLabel}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
