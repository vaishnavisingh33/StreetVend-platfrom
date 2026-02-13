import { useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, MapPin, Search, Sparkles, Store, Tag } from "lucide-react";
import { useVendors } from "@/hooks/use-vendors";
import { AppShell } from "@/components/AppShell";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/EmptyState";

function VendorCard({
  vendor,
}: {
  vendor: {
    id: string;
    name: string;
    category?: string | null;
    location?: string | null;
    description?: string | null;
    upiId?: string | null;
    phone?: string | null;
  };
}) {
  return (
    <Link
      href={`/vendors/${vendor.id}`}
      data-testid={`vendor-card-${vendor.id}`}
      className={cn(
        "group sv-card sv-grain relative block overflow-hidden p-5 transition-all duration-300",
        "hover:-translate-y-1 hover:border-border hover:shadow-[0_26px_60px_rgba(10,30,20,0.14)]",
      )}
    >
      <div className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/12 via-transparent to-accent/10" />
      </div>

      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <div className="grid h-10 w-10 place-items-center rounded-2xl border bg-background shadow-sm">
                <Store className="h-5 w-5 text-primary" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-base font-extrabold tracking-tight">
                  {vendor.name}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  {vendor.category ? (
                    <span className="inline-flex items-center gap-1 rounded-full border bg-background/70 px-2 py-0.5">
                      <Tag className="h-3.5 w-3.5 text-primary" />
                      {vendor.category}
                    </span>
                  ) : null}
                  {vendor.location ? (
                    <span className="inline-flex items-center gap-1 rounded-full border bg-background/70 px-2 py-0.5">
                      <MapPin className="h-3.5 w-3.5 text-accent" />
                      {vendor.location}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl border bg-background/70 px-3 py-2 text-xs font-semibold text-foreground/80 shadow-sm">
            View
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </div>
        </div>

        {vendor.description ? (
          <p className="mt-4 line-clamp-3 text-sm text-muted-foreground">
            {vendor.description}
          </p>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">
            A local vendor on StreetVend. Tap to explore items and details.
          </p>
        )}
      </div>
    </Link>
  );
}

export default function Landing() {
  const [search, setSearch] = useState("");
  const query = useVendors(search);

  const topStats = useMemo(
    () => [
      { label: "Discover vendors", value: "Search by name, category, location" },
      { label: "See items & pricing", value: "Simple list, always readable" },
      { label: "Vendor dashboard", value: "Track sales & profit (signed-in)" },
    ],
    [],
  );

  return (
    <AppShell
      title="Find the best street vendors near you"
      subtitle="StreetVend is a clean, vendor-first directory. Search vendors, view items, and help local businesses go digital."
      rightSlot={
        <Button
          data-testid="landing-cta-login"
          variant="secondary"
          onClick={() => {
            window.location.href = "/api/login";
          }}
          className="hidden rounded-xl border-border/70 bg-background/60 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted md:inline-flex"
        >
          <Sparkles className="mr-2 h-4 w-4 text-primary" />
          Vendor login
        </Button>
      }
    >
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Card className="sv-panel sv-grain relative overflow-hidden border-card-border/80 p-5 sm:p-6">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10" />
            <div className="relative">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <div className="text-sm font-semibold text-muted-foreground">
                    Explore directory
                  </div>
                  <h2 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">
                    Search vendors
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    data-testid="btn-clear-search"
                    variant="outline"
                    onClick={() => setSearch("")}
                    className="rounded-xl bg-background/60 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted"
                  >
                    Clear
                  </Button>
                  <Button
                    data-testid="btn-login-mobile"
                    onClick={() => (window.location.href = "/api/login")}
                    className="rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/15 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/20 md:hidden"
                  >
                    Vendor login
                  </Button>
                </div>
              </div>

              <div className="mt-4">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    data-testid="input-search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by vendor name…"
                    className="h-12 rounded-2xl border-2 border-border/70 bg-background/70 pl-11 text-base shadow-sm transition-all duration-200 focus:border-primary focus:ring-4 focus:ring-primary/10"
                  />
                </div>
                <div className="mt-2 text-xs text-muted-foreground">
                  Tip: try “chai”, “vada”, “idli”, or a neighborhood name.
                </div>
              </div>
            </div>
          </Card>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {topStats.map((s) => (
              <Card
                key={s.label}
                data-testid={`stat-${s.label}`}
                className="sv-panel sv-grain relative overflow-hidden border-card-border/80 p-4"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-transparent to-accent/6" />
                <div className="relative">
                  <div className="text-sm font-extrabold">{s.label}</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {s.value}
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <div className="mt-6">
            {query.isLoading ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="sv-card p-5">
                    <div className="flex items-start gap-3">
                      <Skeleton className="h-10 w-10 rounded-2xl" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-2/3" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                    <Skeleton className="mt-4 h-3 w-full" />
                    <Skeleton className="mt-2 h-3 w-5/6" />
                  </div>
                ))}
              </div>
            ) : query.isError ? (
              <EmptyState
                icon={Store}
                title="Couldn’t load vendors"
                description={(query.error as Error)?.message ?? "Please try again."}
                ctaLabel="Retry"
                onCta={() => query.refetch()}
                testId="vendors-error"
              />
            ) : (query.data?.length ?? 0) === 0 ? (
              <EmptyState
                icon={Store}
                title="No vendors found"
                description="Try a different search term. Vendors will appear here as they join StreetVend."
                ctaLabel="Clear search"
                onCta={() => setSearch("")}
                testId="vendors-empty"
              />
            ) : (
              <div
                data-testid="vendors-grid"
                className="grid grid-cols-1 gap-4 sm:grid-cols-2"
              >
                {query.data!.map((v) => (
                  <VendorCard key={v.id} vendor={v as any} />
                ))}
              </div>
            )}
          </div>
        </div>

        <aside className="lg:col-span-4">
          <Card className="sv-panel sv-grain relative overflow-hidden border-card-border/80 p-6">
            <div className="absolute inset-0 bg-gradient-to-br from-accent/12 via-transparent to-primary/10" />
            <div className="relative">
              <div className="inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1 text-xs font-semibold text-foreground/80 shadow-sm">
                <Sparkles className="h-4 w-4 text-accent" />
                Vendor toolkit
              </div>

              <h3 className="mt-3 text-xl font-extrabold tracking-tight">
                Run your stall like a business.
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                StreetVend gives vendors a dashboard to update their profile,
                maintain item pricing, record daily sales, and see profit summaries.
              </p>

              <div className="mt-5 space-y-3">
                <div className="rounded-2xl border bg-background/70 p-4 shadow-sm">
                  <div className="text-sm font-extrabold">Fast setup</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    Sign in and add your vendor name — the rest can be filled later.
                  </div>
                </div>
                <div className="rounded-2xl border bg-background/70 p-4 shadow-sm">
                  <div className="text-sm font-extrabold">Sales tracking</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    Log daily totals and expenses — profit is computed automatically.
                  </div>
                </div>
                <div className="rounded-2xl border bg-background/70 p-4 shadow-sm">
                  <div className="text-sm font-extrabold">Monthly summary</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    See your total profit for any month — perfect for planning.
                  </div>
                </div>
              </div>

              <Button
                data-testid="aside-login"
                onClick={() => (window.location.href = "/api/login")}
                className="mt-6 w-full rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/15 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/20"
              >
                Sign in to manage your vendor
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>

              <div className="mt-3 text-center text-xs text-muted-foreground">
                No credit card required. Built for simplicity.
              </div>
            </div>
          </Card>
        </aside>
      </section>
    </AppShell>
  );
}
