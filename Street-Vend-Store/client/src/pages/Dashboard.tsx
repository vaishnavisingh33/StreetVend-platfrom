import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import {
  BadgeIndianRupee,
  CalendarDays,
  ChartNoAxesCombined,
  ClipboardList,
  Plus,
  Save,
  Trash2,
  UserRound,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/hooks/use-auth";
import { redirectToLogin } from "@/lib/auth-utils";
import { useToast } from "@/hooks/use-toast";
import {
  useMonthlyProfitSummary,
  useMyVendor,
  useUpsertMyVendor,
} from "@/hooks/use-vendors";
import { useAddItem, useDeleteItem, useItemsByVendor } from "@/hooks/use-items";
import { useAddSale, useSalesByVendor } from "@/hooks/use-sales";
import { SectionHeader } from "@/components/SectionHeader";
import { Field } from "@/components/Field";
import { EmptyState } from "@/components/EmptyState";
import { Money, formatINR } from "@/components/Money";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { VendorUpsertInput, ItemAddInput, SaleAddInput } from "@shared/routes";

function toDateInputValue(d: Date) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      redirectToLogin((opts) =>
        toast({ title: opts.title, description: opts.description, variant: "destructive" as any }),
      );
    }
  }, [authLoading, isAuthenticated, toast]);

  const myVendorQuery = useMyVendor();
  const upsert = useUpsertMyVendor();

  const vendorId = myVendorQuery.data?.id;

  const itemsQuery = useItemsByVendor(vendorId);
  const salesQuery = useSalesByVendor(vendorId);

  const [profitYear, setProfitYear] = useState<string>(() => String(new Date().getFullYear()));
  const [profitMonth, setProfitMonth] = useState<string>(() => String(new Date().getMonth() + 1));
  const profitQuery = useMonthlyProfitSummary(vendorId, profitYear, profitMonth);

  const [profileOpen, setProfileOpen] = useState(false);
  const [itemOpen, setItemOpen] = useState(false);
  const [saleOpen, setSaleOpen] = useState(false);

  const [profileDraft, setProfileDraft] = useState<VendorUpsertInput>({
    name: "",
    phone: "",
    category: "",
    location: "",
    description: "",
    upiId: "",
  });

  const [itemDraft, setItemDraft] = useState<ItemAddInput>({
    vendorId: "",
    itemName: "",
    price: 0,
  });

  const [saleDraft, setSaleDraft] = useState<SaleAddInput>({
    vendorId: "",
    date: new Date(),
    totalSales: 0,
    expenses: 0,
  });

  useEffect(() => {
    if (myVendorQuery.data) {
      setProfileDraft({
        name: myVendorQuery.data.name ?? "",
        phone: (myVendorQuery.data as any).phone ?? "",
        category: (myVendorQuery.data as any).category ?? "",
        location: (myVendorQuery.data as any).location ?? "",
        description: (myVendorQuery.data as any).description ?? "",
        upiId: (myVendorQuery.data as any).upiId ?? "",
      });
    } else {
      setProfileDraft({
        name: "",
        phone: "",
        category: "",
        location: "",
        description: "",
        upiId: "",
      });
    }
  }, [myVendorQuery.data]);

  useEffect(() => {
    if (vendorId) {
      setItemDraft((p) => ({ ...p, vendorId }));
      setSaleDraft((p) => ({ ...p, vendorId }));
    }
  }, [vendorId]);

  const addItem = useAddItem();
  const delItem = useDeleteItem();
  const addSale = useAddSale();

  const kpi = useMemo(() => {
    const sales = salesQuery.data ?? [];
    const totalSales = sales.reduce((acc: number, s: any) => acc + Number(s.totalSales ?? 0), 0);
    const totalExpenses = sales.reduce((acc: number, s: any) => acc + Number(s.expenses ?? 0), 0);
    const totalProfit = sales.reduce((acc: number, s: any) => acc + Number(s.profit ?? 0), 0);
    return { totalSales, totalExpenses, totalProfit, days: sales.length };
  }, [salesQuery.data]);

  return (
    <AppShell
      title="Vendor dashboard"
      subtitle="Update your vendor profile, manage items, and track sales & profit."
      rightSlot={
        <Button
          data-testid="btn-view-public"
          variant="outline"
          onClick={() => {
            if (!vendorId) {
              toast({
                title: "Create your vendor profile first",
                description: "Add a vendor name to enable your public listing.",
              });
              return;
            }
            setLocation(`/vendors/${vendorId}`);
          }}
          className="hidden rounded-xl bg-background/60 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted md:inline-flex"
        >
          <UserRound className="mr-2 h-4 w-4" />
          View public page
        </Button>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Card className="sv-card sv-grain relative overflow-hidden border-card-border/80 p-6">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/8" />
            <div className="relative">
              <SectionHeader
                title="Your vendor profile"
                description="This controls how customers find you in the public directory."
                testId="profile-section"
                right={
                  <Button
                    data-testid="btn-edit-profile"
                    onClick={() => setProfileOpen(true)}
                    className="rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/15 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/20"
                  >
                    <Save className="mr-2 h-4 w-4" />
                    Edit
                  </Button>
                }
              />

              {myVendorQuery.isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-24 w-full" />
                </div>
              ) : myVendorQuery.isError ? (
                <EmptyState
                  icon={UserRound}
                  title="Couldn’t load your vendor profile"
                  description={(myVendorQuery.error as Error)?.message ?? "Please try again."}
                  ctaLabel="Retry"
                  onCta={() => myVendorQuery.refetch()}
                  testId="myvendor-error"
                />
              ) : !myVendorQuery.data ? (
                <EmptyState
                  icon={UserRound}
                  title="You don’t have a vendor profile yet"
                  description="Create it now — start with a name. You can add the rest anytime."
                  ctaLabel="Create vendor profile"
                  onCta={() => {
                    setProfileDraft((p) => ({ ...p, name: p.name || "" }));
                    setProfileOpen(true);
                  }}
                  testId="myvendor-empty"
                />
              ) : (
                <div data-testid="profile-summary" className="space-y-3">
                  <div className="rounded-2xl border bg-background/70 p-4 shadow-sm">
                    <div className="text-sm font-extrabold">Name</div>
                    <div className="mt-1 text-sm text-muted-foreground">
                      {myVendorQuery.data.name}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border bg-background/70 p-4 shadow-sm">
                      <div className="text-sm font-extrabold">Category</div>
                      <div className="mt-1 text-sm text-muted-foreground">
                        {(myVendorQuery.data as any).category ?? "—"}
                      </div>
                    </div>
                    <div className="rounded-2xl border bg-background/70 p-4 shadow-sm">
                      <div className="text-sm font-extrabold">Location</div>
                      <div className="mt-1 text-sm text-muted-foreground">
                        {(myVendorQuery.data as any).location ?? "—"}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border bg-background/70 p-4 shadow-sm">
                      <div className="text-sm font-extrabold">Phone</div>
                      <div className="mt-1 text-sm text-muted-foreground">
                        {(myVendorQuery.data as any).phone ?? "—"}
                      </div>
                    </div>
                    <div className="rounded-2xl border bg-background/70 p-4 shadow-sm">
                      <div className="text-sm font-extrabold">UPI</div>
                      <div className="mt-1 text-sm text-muted-foreground">
                        {(myVendorQuery.data as any).upiId ?? "—"}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border bg-background/70 p-4 shadow-sm">
                    <div className="text-sm font-extrabold">Description</div>
                    <div className="mt-1 text-sm text-muted-foreground">
                      {(myVendorQuery.data as any).description ?? "—"}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>

          <Card className="sv-panel sv-grain relative mt-6 overflow-hidden border-card-border/80 p-6">
            <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-primary/8" />
            <div className="relative">
              <SectionHeader
                title="Monthly profit"
                description="Pick a month to see your total profit summary."
                testId="profit-section"
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Year" hint="e.g. 2026" data-testid="profit-year">
                  <Input
                    data-testid="input-profit-year"
                    value={profitYear}
                    onChange={(e) => setProfitYear(e.target.value)}
                    placeholder="2026"
                    className="h-11 rounded-2xl border-2 border-border/70 bg-background/70 shadow-sm transition-all duration-200 focus:border-primary focus:ring-4 focus:ring-primary/10"
                  />
                </Field>
                <Field label="Month" hint="1–12" data-testid="profit-month">
                  <Input
                    data-testid="input-profit-month"
                    value={profitMonth}
                    onChange={(e) => setProfitMonth(e.target.value)}
                    placeholder="1"
                    className="h-11 rounded-2xl border-2 border-border/70 bg-background/70 shadow-sm transition-all duration-200 focus:border-primary focus:ring-4 focus:ring-primary/10"
                  />
                </Field>
              </div>

              <div className="mt-4 rounded-2xl border bg-background/70 p-4 shadow-sm">
                {profitQuery.isLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-7 w-48" />
                  </div>
                ) : profitQuery.isError ? (
                  <div className="text-sm text-destructive">
                    {(profitQuery.error as Error)?.message ?? "Failed to load profit"}
                  </div>
                ) : !vendorId ? (
                  <div className="text-sm text-muted-foreground">
                    Create a vendor profile to enable profit summaries.
                  </div>
                ) : !profitQuery.data ? (
                  <div className="text-sm text-muted-foreground">
                    No summary available for this month yet.
                  </div>
                ) : (
                  <div>
                    <div className="text-xs font-semibold text-muted-foreground">
                      Total profit for {profitQuery.data.month}/{profitQuery.data.year}
                    </div>
                    <div
                      data-testid="monthly-profit"
                      className="mt-2 text-2xl font-extrabold tracking-tight text-foreground"
                    >
                      {formatINR(profitQuery.data.totalProfit)}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border bg-background/70 p-4 shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                    <ChartNoAxesCombined className="h-4 w-4 text-primary" />
                    Total sales
                  </div>
                  <div data-testid="kpi-total-sales" className="mt-2 text-lg font-extrabold">
                    <Money value={kpi.totalSales} />
                  </div>
                </div>
                <div className="rounded-2xl border bg-background/70 p-4 shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                    <BadgeIndianRupee className="h-4 w-4 text-accent" />
                    Expenses
                  </div>
                  <div data-testid="kpi-expenses" className="mt-2 text-lg font-extrabold">
                    <Money value={kpi.totalExpenses} />
                  </div>
                </div>
                <div className="rounded-2xl border bg-background/70 p-4 shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                    <ClipboardList className="h-4 w-4 text-chart-5" />
                    Profit
                  </div>
                  <div data-testid="kpi-profit" className="mt-2 text-lg font-extrabold">
                    <Money value={kpi.totalProfit} />
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card className="sv-card sv-grain relative overflow-hidden border-card-border/80 p-6">
            <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-primary/10" />
            <div className="relative">
              <SectionHeader
                title="Items"
                description="Add your menu items and keep pricing updated."
                testId="items-section"
                right={
                  <Button
                    data-testid="btn-add-item"
                    onClick={() => {
                      if (!vendorId) {
                        toast({
                          title: "Create your vendor profile first",
                          description: "Add a vendor name to enable items.",
                        });
                        return;
                      }
                      setItemOpen(true);
                    }}
                    className="rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/15 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/20"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add item
                  </Button>
                }
              />

              {!vendorId ? (
                <EmptyState
                  icon={ClipboardList}
                  title="Items are locked until you create a vendor profile"
                  description="Add a vendor name in your profile. Then you can add items and pricing."
                  ctaLabel="Create vendor profile"
                  onCta={() => setProfileOpen(true)}
                  testId="items-locked"
                />
              ) : itemsQuery.isLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 7 }).map((_, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between rounded-2xl border bg-background/70 px-4 py-3 shadow-sm"
                    >
                      <Skeleton className="h-4 w-44" />
                      <Skeleton className="h-10 w-24 rounded-xl" />
                    </div>
                  ))}
                </div>
              ) : itemsQuery.isError ? (
                <EmptyState
                  icon={ClipboardList}
                  title="Couldn’t load items"
                  description={(itemsQuery.error as Error)?.message ?? "Please try again."}
                  ctaLabel="Retry"
                  onCta={() => itemsQuery.refetch()}
                  testId="items-error"
                />
              ) : (itemsQuery.data?.length ?? 0) === 0 ? (
                <EmptyState
                  icon={ClipboardList}
                  title="No items yet"
                  description="Add your first item to appear in the public vendor page."
                  ctaLabel="Add an item"
                  onCta={() => setItemOpen(true)}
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
                      data-testid={`dash-item-${it.id}`}
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-extrabold">{it.itemName}</div>
                        <div className="mt-0.5 text-xs text-muted-foreground">
                          Price: {formatINR(it.price)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="rounded-xl border bg-background px-3 py-2 text-sm font-extrabold shadow-sm">
                          <Money value={it.price} />
                        </div>
                        <Button
                          data-testid={`btn-delete-item-${it.id}`}
                          variant="outline"
                          onClick={() => {
                            delItem.mutate(
                              { id: it.id, vendorId: it.vendorId },
                              {
                                onError: (e) => {
                                  toast({
                                    title: "Delete failed",
                                    description: (e as Error).message,
                                    variant: "destructive" as any,
                                  });
                                },
                              },
                            );
                          }}
                          disabled={delItem.isPending}
                          className="rounded-xl bg-background/60 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>

          <Card className="sv-panel sv-grain relative mt-6 overflow-hidden border-card-border/80 p-6">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10" />
            <div className="relative">
              <SectionHeader
                title="Sales log"
                description="Record daily totals and expenses. Profit is calculated on the server."
                testId="sales-section"
                right={
                  <Button
                    data-testid="btn-add-sale"
                    onClick={() => {
                      if (!vendorId) {
                        toast({
                          title: "Create your vendor profile first",
                          description: "Add a vendor name to enable sales tracking.",
                        });
                        return;
                      }
                      setSaleOpen(true);
                    }}
                    className="rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/15 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/20"
                  >
                    <CalendarDays className="mr-2 h-4 w-4" />
                    Add sale
                  </Button>
                }
              />

              <Separator className="my-4 opacity-60" />

              {!vendorId ? (
                <EmptyState
                  icon={CalendarDays}
                  title="Sales are locked until you create a vendor profile"
                  description="Add a vendor name in your profile. Then you can record sales and see profit."
                  ctaLabel="Create vendor profile"
                  onCta={() => setProfileOpen(true)}
                  testId="sales-locked"
                />
              ) : salesQuery.isLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="rounded-2xl border bg-background/70 p-4 shadow-sm"
                    >
                      <Skeleton className="h-4 w-40" />
                      <div className="mt-3 grid grid-cols-3 gap-3">
                        <Skeleton className="h-10 w-full rounded-xl" />
                        <Skeleton className="h-10 w-full rounded-xl" />
                        <Skeleton className="h-10 w-full rounded-xl" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : salesQuery.isError ? (
                <EmptyState
                  icon={CalendarDays}
                  title="Couldn’t load sales"
                  description={(salesQuery.error as Error)?.message ?? "Please try again."}
                  ctaLabel="Retry"
                  onCta={() => salesQuery.refetch()}
                  testId="sales-error"
                />
              ) : (salesQuery.data?.length ?? 0) === 0 ? (
                <EmptyState
                  icon={CalendarDays}
                  title="No sales recorded yet"
                  description="Add your first day’s totals to start tracking profit."
                  ctaLabel="Add sale"
                  onCta={() => setSaleOpen(true)}
                  testId="sales-empty"
                />
              ) : (
                <div data-testid="sales-list" className="space-y-3">
                  {salesQuery.data!.slice().reverse().map((s: any) => {
                    const date = new Date(s.date);
                    return (
                      <div
                        key={s.id}
                        data-testid={`sale-row-${s.id}`}
                        className="rounded-2xl border bg-background/70 p-4 shadow-sm transition-all duration-200 hover:bg-background"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="text-sm font-extrabold">
                            {date.toLocaleDateString(undefined, {
                              year: "numeric",
                              month: "short",
                              day: "2-digit",
                            })}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Profit: <span className="font-semibold text-foreground">{formatINR(s.profit)}</span>
                          </div>
                        </div>

                        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <div className="rounded-xl border bg-background px-3 py-2 text-sm shadow-sm">
                            <div className="text-xs text-muted-foreground">Total sales</div>
                            <div className="mt-1 font-extrabold">{formatINR(s.totalSales)}</div>
                          </div>
                          <div className="rounded-xl border bg-background px-3 py-2 text-sm shadow-sm">
                            <div className="text-xs text-muted-foreground">Expenses</div>
                            <div className="mt-1 font-extrabold">{formatINR(s.expenses)}</div>
                          </div>
                          <div className="rounded-xl border bg-background px-3 py-2 text-sm shadow-sm">
                            <div className="text-xs text-muted-foreground">Profit</div>
                            <div className="mt-1 font-extrabold">{formatINR(s.profit)}</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Profile dialog */}
      <Dialog open={profileOpen} onOpenChange={setProfileOpen}>
        <DialogContent data-testid="dialog-profile" className="sm:max-w-[720px]">
          <DialogHeader>
            <DialogTitle>Edit vendor profile</DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Vendor name"
              hint="Required"
              data-testid="field-vendor-name"
              error={!profileDraft.name?.trim() ? "Name is required" : null}
            >
              <Input
                data-testid="input-vendor-name"
                value={profileDraft.name ?? ""}
                onChange={(e) =>
                  setProfileDraft((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="e.g. Lakshmi Chai Stall"
                className="h-11 rounded-2xl border-2 border-border/70 bg-background shadow-sm transition-all duration-200 focus:border-primary focus:ring-4 focus:ring-primary/10"
              />
            </Field>

            <Field label="Phone" hint="Optional" data-testid="field-vendor-phone">
              <Input
                data-testid="input-vendor-phone"
                value={(profileDraft as any).phone ?? ""}
                onChange={(e) =>
                  setProfileDraft((p) => ({ ...(p as any), phone: e.target.value } as any))
                }
                placeholder="+91…"
                className="h-11 rounded-2xl border-2 border-border/70 bg-background shadow-sm transition-all duration-200 focus:border-primary focus:ring-4 focus:ring-primary/10"
              />
            </Field>

            <Field label="Category" hint="Optional" data-testid="field-vendor-category">
              <Input
                data-testid="input-vendor-category"
                value={(profileDraft as any).category ?? ""}
                onChange={(e) =>
                  setProfileDraft((p) => ({ ...(p as any), category: e.target.value } as any))
                }
                placeholder="Chaat, Tea, Idli…"
                className="h-11 rounded-2xl border-2 border-border/70 bg-background shadow-sm transition-all duration-200 focus:border-primary focus:ring-4 focus:ring-primary/10"
              />
            </Field>

            <Field label="Location" hint="Optional" data-testid="field-vendor-location">
              <Input
                data-testid="input-vendor-location"
                value={(profileDraft as any).location ?? ""}
                onChange={(e) =>
                  setProfileDraft((p) => ({ ...(p as any), location: e.target.value } as any))
                }
                placeholder="Area / Landmark"
                className="h-11 rounded-2xl border-2 border-border/70 bg-background shadow-sm transition-all duration-200 focus:border-primary focus:ring-4 focus:ring-primary/10"
              />
            </Field>

            <div className="sm:col-span-2">
              <Field label="Description" hint="Optional" data-testid="field-vendor-description">
                <Textarea
                  data-testid="input-vendor-description"
                  value={(profileDraft as any).description ?? ""}
                  onChange={(e) =>
                    setProfileDraft((p) => ({ ...(p as any), description: e.target.value } as any))
                  }
                  placeholder="Tell customers what you’re known for, timings, specialties…"
                  className="min-h-[110px] rounded-2xl border-2 border-border/70 bg-background shadow-sm transition-all duration-200 focus:border-primary focus:ring-4 focus:ring-primary/10"
                />
              </Field>
            </div>

            <div className="sm:col-span-2">
              <Field label="UPI ID" hint="Optional" data-testid="field-vendor-upi">
                <Input
                  data-testid="input-vendor-upi"
                  value={(profileDraft as any).upiId ?? ""}
                  onChange={(e) =>
                    setProfileDraft((p) => ({ ...(p as any), upiId: e.target.value } as any))
                  }
                  placeholder="name@bank"
                  className="h-11 rounded-2xl border-2 border-border/70 bg-background shadow-sm transition-all duration-200 focus:border-primary focus:ring-4 focus:ring-primary/10"
                />
              </Field>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              data-testid="btn-cancel-profile"
              variant="outline"
              onClick={() => setProfileOpen(false)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              data-testid="btn-save-profile"
              onClick={() => {
                if (!profileDraft.name?.trim()) {
                  toast({
                    title: "Vendor name is required",
                    description: "Please add a name and try again.",
                    variant: "destructive" as any,
                  });
                  return;
                }

                upsert.mutate(profileDraft, {
                  onSuccess: (updated) => {
                    toast({
                      title: "Profile saved",
                      description: "Your vendor profile is now up to date.",
                    });
                    setProfileOpen(false);
                    // ensure draft vendorId updates for dialogs
                    setItemDraft((p) => ({ ...p, vendorId: updated.id }));
                    setSaleDraft((p) => ({ ...p, vendorId: updated.id }));
                  },
                  onError: (e) => {
                    toast({
                      title: "Save failed",
                      description: (e as Error).message,
                      variant: "destructive" as any,
                    });
                  },
                });
              }}
              disabled={upsert.isPending}
              className="rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/15 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/20"
            >
              {upsert.isPending ? "Saving…" : "Save changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add item dialog */}
      <Dialog open={itemOpen} onOpenChange={setItemOpen}>
        <DialogContent data-testid="dialog-item" className="sm:max-w-[620px]">
          <DialogHeader>
            <DialogTitle>Add item</DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Item name" hint="Required" data-testid="field-item-name">
              <Input
                data-testid="input-item-name"
                value={itemDraft.itemName}
                onChange={(e) =>
                  setItemDraft((p) => ({ ...p, itemName: e.target.value }))
                }
                placeholder="e.g. Masala chai"
                className="h-11 rounded-2xl border-2 border-border/70 bg-background shadow-sm transition-all duration-200 focus:border-primary focus:ring-4 focus:ring-primary/10"
              />
            </Field>

            <Field label="Price (INR)" hint="Required" data-testid="field-item-price">
              <Input
                data-testid="input-item-price"
                type="number"
                value={String(itemDraft.price ?? 0)}
                onChange={(e) =>
                  setItemDraft((p) => ({ ...p, price: Number(e.target.value) }))
                }
                min={0}
                step="0.5"
                className="h-11 rounded-2xl border-2 border-border/70 bg-background shadow-sm transition-all duration-200 focus:border-primary focus:ring-4 focus:ring-primary/10"
              />
              <div className="text-xs text-muted-foreground">
                Preview: <span className="font-semibold text-foreground">{formatINR(itemDraft.price)}</span>
              </div>
            </Field>
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              data-testid="btn-cancel-item"
              variant="outline"
              onClick={() => setItemOpen(false)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              data-testid="btn-save-item"
              onClick={() => {
                if (!vendorId) return;
                if (!itemDraft.itemName.trim()) {
                  toast({
                    title: "Item name is required",
                    description: "Please enter a name.",
                    variant: "destructive" as any,
                  });
                  return;
                }
                addItem.mutate(
                  { ...itemDraft, vendorId },
                  {
                    onSuccess: () => {
                      toast({ title: "Item added", description: "Your menu is updated." });
                      setItemDraft((p) => ({ ...p, itemName: "", price: 0 }));
                      setItemOpen(false);
                    },
                    onError: (e) => {
                      toast({
                        title: "Add item failed",
                        description: (e as Error).message,
                        variant: "destructive" as any,
                      });
                    },
                  },
                );
              }}
              disabled={addItem.isPending}
              className="rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/15 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/20"
            >
              {addItem.isPending ? "Adding…" : "Add item"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add sale dialog */}
      <Dialog open={saleOpen} onOpenChange={setSaleOpen}>
        <DialogContent data-testid="dialog-sale" className="sm:max-w-[680px]">
          <DialogHeader>
            <DialogTitle>Add sale</DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Date" hint="Required" data-testid="field-sale-date">
              <Input
                data-testid="input-sale-date"
                type="date"
                value={toDateInputValue(saleDraft.date as any as Date)}
                onChange={(e) => {
                  const d = new Date(`${e.target.value}T00:00:00`);
                  setSaleDraft((p) => ({ ...p, date: d }));
                }}
                className="h-11 rounded-2xl border-2 border-border/70 bg-background shadow-sm transition-all duration-200 focus:border-primary focus:ring-4 focus:ring-primary/10"
              />
            </Field>

            <div className="sm:col-span-1" />

            <Field label="Total sales (INR)" hint="Required" data-testid="field-sale-totalsales">
              <Input
                data-testid="input-sale-totalSales"
                type="number"
                min={0}
                step="1"
                value={String(saleDraft.totalSales ?? 0)}
                onChange={(e) =>
                  setSaleDraft((p) => ({ ...p, totalSales: Number(e.target.value) }))
                }
                className="h-11 rounded-2xl border-2 border-border/70 bg-background shadow-sm transition-all duration-200 focus:border-primary focus:ring-4 focus:ring-primary/10"
              />
            </Field>

            <Field label="Expenses (INR)" hint="Required" data-testid="field-sale-expenses">
              <Input
                data-testid="input-sale-expenses"
                type="number"
                min={0}
                step="1"
                value={String(saleDraft.expenses ?? 0)}
                onChange={(e) =>
                  setSaleDraft((p) => ({ ...p, expenses: Number(e.target.value) }))
                }
                className="h-11 rounded-2xl border-2 border-border/70 bg-background shadow-sm transition-all duration-200 focus:border-primary focus:ring-4 focus:ring-primary/10"
              />
            </Field>

            <div className="sm:col-span-2 rounded-2xl border bg-muted/60 p-4">
              <div className="text-xs font-semibold text-muted-foreground">Profit preview</div>
              <div className="mt-1 text-lg font-extrabold tracking-tight">
                {formatINR((saleDraft.totalSales ?? 0) - (saleDraft.expenses ?? 0))}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                Final profit is computed on the server and stored per day.
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              data-testid="btn-cancel-sale"
              variant="outline"
              onClick={() => setSaleOpen(false)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              data-testid="btn-save-sale"
              onClick={() => {
                if (!vendorId) return;
                addSale.mutate(
                  { ...saleDraft, vendorId },
                  {
                    onSuccess: () => {
                      toast({ title: "Sale saved", description: "Logged successfully." });
                      setSaleDraft((p) => ({
                        ...p,
                        date: new Date(),
                        totalSales: 0,
                        expenses: 0,
                      }));
                      setSaleOpen(false);
                    },
                    onError: (e) => {
                      toast({
                        title: "Save sale failed",
                        description: (e as Error).message,
                        variant: "destructive" as any,
                      });
                    },
                  },
                );
              }}
              disabled={addSale.isPending}
              className="rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/15 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/20"
            >
              {addSale.isPending ? "Saving…" : "Save sale"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
