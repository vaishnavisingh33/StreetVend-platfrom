import { useMemo } from "react";
import { Link } from "wouter";
import { ChevronLeft, MapPin, Phone, QrCode, Store, Tag } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useVendor } from "@/hooks/use-vendors";
import { useItemsByVendor } from "@/hooks/use-items";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/EmptyState";
import { Money, formatINR } from "@/components/Money";
import { cn } from "@/lib/utils";

export default function VendorDetails({ params }: { params: { id: string } }) {
  const vendorId = params.id;
  const vendorQuery = useVendor(vendorId);
  const itemsQuery = useItemsByVendor(vendorId);

  const vendor = vendorQuery.data ?? null;

  const subtitle = useMemo(() => {
    if (!vendor) return "Vendor details and item list.";
    const bits = [vendor.category, vendor.location].filter(Boolean);
    return bits.length ? bits.join(" • ") : "Vendor details and item list.";
  }, [vendor]);

  return (
    <AppShell
      title={vendor ? vendor.name : "Vendor details"}
      subtitle={subtitle}
      rightSlot={
        <Link
          href="/"
          data-testid="back-to-search"
          className="hidden rounded-xl border bg-background/60 px-3 py-2 text-sm font-semibold shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted md:inline-flex"
        >
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back
        </Link>
      }
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Card className="sv-panel sv-grain relative overflow-hidden border-card-border/80 p-6">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/8" />
            <div className="relative">
              <div className="flex items-start gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-2xl border bg-background shadow-sm">
                  <Store className="h-6 w-6 text-primary" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-muted-foreground">
                    Vendor profile
                  </div>
                  <div
                    data-testid="vendor-name"
                    className="mt-1 truncate text-xl font-extrabold tracking-tight"
                  >
                    {vendorQuery.isLoading ? (
                      <Skeleton className="h-6 w-64" />
                    ) : vendor ? (
                      vendor.name
                    ) : (
                      "Not found"
                    )}
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    {vendor?.category ? (
                      <span className="inline-flex items-center gap-1 rounded-full border bg-background/70 px-2 py-0.5">
                        <Tag className="h-3.5 w-3.5 text-primary" />
                        <span data-testid="vendor-category">{vendor.category}</span>
                      </span>
                    ) : null}
                    {vendor?.location ? (
                      <span className="inline-flex items-center gap-1 rounded-full border bg-background/70 px-2 py-0.5">
                        <MapPin className="h-3.5 w-3.5 text-accent" />
                        <span data-testid="vendor-location">{vendor.location}</span>
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                <div className="rounded-2xl border bg-background/70 p-4 shadow-sm">
                  <div className="text-sm font-extrabold">About</div>
                  <div
                    data-testid="vendor-description"
                    className="mt-1 text-sm text-muted-foreground"
                  >
                    {vendorQuery.isLoading ? (
                      <div className="space-y-2">
                        <Skeleton className="h-3 w-full" />
                        <Skeleton className="h-3 w-5/6" />
                      </div>
                    ) : vendor?.description ? (
                      vendor.description
                    ) : (
                      "No description added yet."
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border bg-background/70 p-4 shadow-sm">
                    <div className="flex items-center gap-2 text-sm font-extrabold">
                      <Phone className="h-4 w-4 text-primary" />
                      Contact
                    </div>
                    <div data-testid="vendor-phone" className="mt-1 text-sm text-muted-foreground">
                      {vendor?.phone ?? "Not provided"}
                    </div>
                  </div>

                  <div className="rounded-2xl border bg-background/70 p-4 shadow-sm">
                    <div className="flex items-center gap-2 text-sm font-extrabold">
                      <QrCode className="h-4 w-4 text-accent" />
                      UPI
                    </div>
                    <div data-testid="vendor-upi" className="mt-1 text-sm text-muted-foreground">
                      {vendor?.upiId ?? "Not provided"}
                    </div>
                  </div>
                </div>

                <Link href="/" className="md:hidden">
                  <Button
                    data-testid="back-mobile"
                    variant="outline"
                    onClick={() => {}}
                    className="w-full rounded-xl bg-background/60 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted"
                  >
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Back to search
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card className="sv-card sv-grain relative overflow-hidden border-card-border/80 p-6">
            <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-primary/10" />
            <div className="relative">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-muted-foreground">
                    Menu / Items
                  </div>
                  <h2 className="mt-1 text-xl font-extrabold tracking-tight">
                    What’s available
                  </h2>
                </div>
                <div className="text-xs text-muted-foreground">
                  {itemsQuery.data ? (
                    <span data-testid="items-count">{itemsQuery.data.length} items</span>
                  ) : null}
                </div>
              </div>

              <div className="mt-5">
                {vendorQuery.isError ? (
                  <EmptyState
                    icon={Store}
                    title="Vendor not available"
                    description={(vendorQuery.error as Error)?.message ?? "Please try again."}
                    ctaLabel="Back to search"
                    onCta={() => {
                      window.location.href = "/";
                    }}
                    testId="vendor-error"
                  />
                ) : itemsQuery.isLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 7 }).map((_, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between rounded-2xl border bg-background/70 px-4 py-3 shadow-sm"
                      >
                        <Skeleton className="h-4 w-44" />
                        <Skeleton className="h-4 w-24" />
                      </div>
                    ))}
                  </div>
                ) : itemsQuery.isError ? (
                  <EmptyState
                    icon={Store}
                    title="Couldn’t load items"
                    description={(itemsQuery.error as Error)?.message ?? "Please try again."}
                    ctaLabel="Retry"
                    onCta={() => itemsQuery.refetch()}
                    testId="items-error"
                  />
                ) : (itemsQuery.data?.length ?? 0) === 0 ? (
                  <EmptyState
                    icon={Store}
                    title="No items listed yet"
                    description="This vendor hasn’t added items. Check back later."
                    testId="items-empty"
                  />
                ) : (
                  <div data-testid="items-list" className="space-y-3">
                    {itemsQuery.data!.map((it: any) => (
                      <div
                        key={it.id}
                        className={cn(
                          "flex items-center justify-between gap-4 rounded-2xl border bg-background/70 px-4 py-3 shadow-sm",
                          "transition-all duration-200 hover:bg-background",
                        )}
                        data-testid={`item-row-${it.id}`}
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-extrabold">
                            {it.itemName}
                          </div>
                          <div className="mt-0.5 text-xs text-muted-foreground">
                            Price: {formatINR(it.price)}
                          </div>
                        </div>
                        <div className="shrink-0 rounded-xl border bg-background px-3 py-2 text-sm font-extrabold text-foreground shadow-sm">
                          <Money value={it.price} data-testid={`item-price-${it.id}`} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 rounded-2xl border bg-background/60 p-4 text-xs text-muted-foreground shadow-sm">
                Want your vendor profile here?{" "}
                <button
                  data-testid="vendor-signin-inline"
                  onClick={() => (window.location.href = "/api/login")}
                  className="font-semibold text-primary underline-offset-4 transition-colors hover:text-primary/80 hover:underline"
                >
                  Sign in
                </button>{" "}
                and create your StreetVend dashboard.
              </div>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
