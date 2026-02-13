import { Link, useLocation } from "wouter";
import { useMemo } from "react";
import {
  LayoutGrid,
  Store,
  Shield,
  LogIn,
  LogOut,
  Leaf,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";

function initials(first?: string | null, last?: string | null, email?: string | null) {
  const a = (first ?? "").trim();
  const b = (last ?? "").trim();
  if (a || b) return `${a.slice(0, 1)}${b.slice(0, 1)}`.toUpperCase();
  if (email) return email.trim().slice(0, 2).toUpperCase();
  return "SV";
}

export function AppShell({
  children,
  title,
  subtitle,
  rightSlot,
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
}) {
  const { user, isAuthenticated, isLoading, logout, isLoggingOut } = useAuth();
  const [location] = useLocation();

  const nav = useMemo(
    () => [
      { href: "/", label: "Explore", icon: Search },
      { href: "/dashboard", label: "Dashboard", icon: LayoutGrid, auth: true },
      { href: "/admin", label: "Admin", icon: Shield, auth: true },
    ],
    [],
  );

  return (
    <div className="min-h-screen sv-bg-mesh">
      <div className="pointer-events-none fixed inset-0 -z-10 opacity-[0.65]">
        <div className="absolute left-1/2 top-[-220px] h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute right-[-220px] top-[160px] h-[520px] w-[520px] rounded-full bg-accent/15 blur-3xl" />
        <div className="absolute bottom-[-280px] left-[-180px] h-[620px] w-[620px] rounded-full bg-chart-5/15 blur-3xl" />
      </div>

      <header className="sticky top-0 z-40 border-b bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              data-testid="nav-logo"
              className="group flex items-center gap-2 rounded-xl px-2 py-1.5 transition-colors hover:bg-muted"
            >
              <span className="relative grid h-9 w-9 place-items-center rounded-xl border bg-white shadow-sm">
                <span className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary/20 via-transparent to-accent/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <Leaf className="relative h-5 w-5 text-primary" />
              </span>
              <div className="leading-tight">
                <div className="text-base font-semibold tracking-tight">
                  StreetVend
                </div>
                <div className="text-xs text-muted-foreground">
                  Vendor empowerment
                </div>
              </div>
            </Link>

            <nav className="hidden items-center gap-1 md:flex">
              {nav.map((n) => {
                if (n.auth && !isAuthenticated) return null;
                const active = location === n.href;
                const Icon = n.icon;
                return (
                  <Link
                    key={n.href}
                    href={n.href}
                    data-testid={`nav-${n.label.toLowerCase()}`}
                    className={cn(
                      "group inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-200",
                      active
                        ? "bg-primary text-primary-foreground shadow-sm shadow-primary/15"
                        : "text-foreground/80 hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4 transition-transform duration-200",
                        !active && "group-hover:-translate-y-0.5",
                      )}
                    />
                    {n.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {rightSlot}

            {!isLoading && !isAuthenticated ? (
              <Button
                data-testid="btn-login"
                onClick={() => {
                  window.location.href = "/api/login";
                }}
                className="rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/15 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/20"
              >
                <LogIn className="mr-2 h-4 w-4" />
                Sign in
              </Button>
            ) : null}

            {!isLoading && isAuthenticated ? (
              <div className="flex items-center gap-2">
                <div
                  data-testid="user-pill"
                  className="hidden items-center gap-3 rounded-2xl border bg-card/70 px-3 py-2 shadow-sm sm:flex"
                >
                  <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 text-sm font-extrabold text-foreground">
                    {initials(user?.firstName, user?.lastName, user?.email)}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold leading-4">
                      {user?.firstName || user?.lastName
                        ? `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim()
                        : user?.email ?? "Signed in"}
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      {user?.email ?? "Vendor account"}
                    </div>
                  </div>
                </div>

                <Button
                  data-testid="btn-logout"
                  variant="outline"
                  onClick={() => logout()}
                  disabled={isLoggingOut}
                  className="rounded-xl border-border/70 bg-background/60 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  {isLoggingOut ? "Signing out…" : "Logout"}
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        {(title || subtitle) && (
          <section className="sv-enter mb-6">
            <div className="sv-panel sv-grain relative overflow-hidden p-6 sm:p-7">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10" />
              <div className="relative flex flex-col gap-2">
                {title && (
                  <h1
                    data-testid="page-title"
                    className="text-2xl font-extrabold tracking-tight sm:text-3xl"
                  >
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p
                    data-testid="page-subtitle"
                    className="max-w-3xl text-sm text-muted-foreground sm:text-base"
                  >
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        <div className="sv-enter-delayed">{children}</div>
      </main>

      <footer className="border-t bg-background/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Store className="h-4 w-4 text-primary" />
            <span>
              StreetVend — built for street vendors.{" "}
              <span className="text-foreground/70">Fast. Simple. Human.</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a
              data-testid="footer-login"
              className="underline-offset-4 hover:underline"
              href="/api/login"
              onClick={(e) => {
                // keep SPA from interfering; ensure full navigation
                e.preventDefault();
                window.location.href = "/api/login";
              }}
            >
              Login
            </a>
            <a
              data-testid="footer-logout"
              className="underline-offset-4 hover:underline"
              href="/api/logout"
              onClick={(e) => {
                e.preventDefault();
                window.location.href = "/api/logout";
              }}
            >
              Logout
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
