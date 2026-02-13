import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { Shield, Store, Search, ExternalLink } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/hooks/use-auth";
import { redirectToLogin, isUnauthorizedError } from "@/lib/auth-utils";
import { useToast } from "@/hooks/use-toast";
import { useAdminVendors } from "@/hooks/use-vendors";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function AdminVendors() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      redirectToLogin((opts) =>
        toast({ title: opts.title, description: opts.description, variant: "destructive" as any }),
      );
    }
  }, [authLoading, isAuthenticated, toast]);

  const query = useAdminVendors();
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (query.isError) {
      const err = query.error as Error;
      if (isUnauthorizedError(err)) {
        redirectToLogin((opts) =>
          toast({ title: opts.title, description: opts.description, variant: "destructive" as any }),
        );
      }
    }
  }, [query.isError, query.error, toast]);

  const filtered = useMemo(() => {
    const list = (query.data ?? []) as any[];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((v) =>
      String(v.name ?? "").toLowerCase().includes(q),
    );
  }, [query.data, search]);

  return (
    <AppShell
      title="Admin: Vendors"
      subtitle="View all vendors registered on StreetVend."
      rightSlot={
        <Button
          data-testid="admin-reload"
          variant="outline"
          onClick={() => query.refetch()}
          className="hidden rounded-xl bg-background/60 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted md:inline-flex"
        >
          Reload
        </Button>
      }
    >
      <Card className="sv-panel sv-grain relative overflow-hidden border-card-border/80 p-6">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/8" />
        <div className="relative">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1 text-xs font-semibold text-foreground/80 shadow-sm">
                <Shield className="h-4 w-4 text-primary" />
                Admin view
              </div>
              <h2 className="mt-2 text-xl font-extrabold tracking-tight sm:text-2xl">
                Vendor directory (internal)
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Search by vendor name and open their public page.
              </p>
            </div>

            <div className="w-full sm:w-[360px]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  data-testid="admin-search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search vendors…"
                  className="h-12 rounded-2xl border-2 border-border/70 bg-background/70 pl-11 text-base shadow-sm transition-all duration-200 focus:border-primary focus:ring-4 focus:ring-primary/10"
                />
              </div>
            </div>
          </div>

          <div className="mt-6">
            {query.isLoading ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 9 }).map((_, i) => (
                  <div key={i} className="rounded-2xl border bg-background/70 p-4 shadow-sm">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="mt-2 h-3 w-1/2" />
                    <Skeleton className="mt-4 h-9 w-full rounded-xl" />
                  </div>
                ))}
              </div>
            ) : query.isError ? (
              <EmptyState
                icon={Shield}
                title="Couldn’t load admin vendor list"
                description={(query.error as Error)?.message ?? "Please try again."}
                ctaLabel="Retry"
                onCta={() => query.refetch()}
                testId="admin-error"
              />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={Store}
                title="No vendors match your search"
                description="Try a different keyword."
                ctaLabel="Clear"
                onCta={() => setSearch("")}
                testId="admin-empty"
              />
            ) : (
              <div
                data-testid="admin-grid"
                className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
              >
                {filtered.map((v) => (
                  <div
                    key={v.id}
                    className={cn(
                      "rounded-2xl border bg-background/70 p-4 shadow-sm transition-all duration-200",
                      "hover:-translate-y-0.5 hover:bg-background",
                    )}
                    data-testid={`admin-vendor-${v.id}`}
                  >
                    <div className="text-sm font-extrabold">{v.name}</div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {v.category ? `${v.category} • ` : ""}
                      {v.location ?? "—"}
                    </div>
                    <Link
                      href={`/vendors/${v.id}`}
                      data-testid={`admin-open-${v.id}`}
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border bg-background px-3 py-2 text-sm font-semibold shadow-sm transition-all duration-200 hover:bg-muted"
                    >
                      Open public page
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Card>
    </AppShell>
  );
}
