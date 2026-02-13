import * as React from "react";

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export function formatINR(value: string | number | null | undefined) {
  if (value === null || value === undefined) return "—";
  const n = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(n)) return "—";
  return inr.format(n);
}

export function Money({
  value,
  className,
  "data-testid": testId,
}: {
  value: string | number | null | undefined;
  className?: string;
  "data-testid"?: string;
}) {
  return (
    <span data-testid={testId} className={className}>
      {formatINR(value)}
    </span>
  );
}
