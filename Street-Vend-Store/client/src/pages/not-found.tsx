import { Link } from "wouter";
import { Compass, Home } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <AppShell
      title="Page not found"
      subtitle="The page you’re looking for doesn’t exist — but the vendors are waiting."
    >
      <div className="sv-panel sv-grain relative overflow-hidden p-7">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10" />
        <div className="relative flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl border bg-background shadow-sm">
              <Compass className="h-6 w-6 text-primary" />
            </div>
            <div>
              <div className="text-lg font-extrabold">Lost in the lanes?</div>
              <div className="mt-1 text-sm text-muted-foreground">
                Head back to the directory and discover vendors.
              </div>
            </div>
          </div>

          <Link href="/" data-testid="notfound-home">
            <Button
              onClick={() => {}}
              className="rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/15 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/20"
            >
              <Home className="mr-2 h-4 w-4" />
              Go to Explore
            </Button>
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
