import { cn } from "@/lib/utils";

export function SectionHeader({
  title,
  description,
  right,
  testId,
}: {
  title: string;
  description?: string;
  right?: React.ReactNode;
  testId?: string;
}) {
  return (
    <div
      data-testid={testId ?? "section-header"}
      className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
    >
      <div>
        <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
          {title}
        </h2>
        {description ? (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {right ? <div className={cn("shrink-0")}>{right}</div> : null}
    </div>
  );
}
