import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Compass,
  Crown,
  FileText,
  LogIn,
  MapPin,
  Recycle,
  Truck,
} from "lucide-react";
import { GreenLedgerLogo } from "@/components/brand/GreenLedgerLogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { deriveDashboardKPIs } from "@/lib/analytics-engine";
import { usePlatform } from "@/store/platform-context";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Green Intelligence Mombasa — B2B Waste Intelligence SaaS" },
      {
        name: "description",
        content:
          "SaaS platform for Mombasa waste collectors and their business customers: geospatial discovery, live route tracking, KES billing, and 4 flexible plans.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { businesses, leads, customers, routes, saasPlans } = usePlatform();
  const kpis = useMemo(
    () => deriveDashboardKPIs(businesses, leads, customers, 30),
    [businesses, leads, customers],
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/">
            <GreenLedgerLogo subtitle="Mombasa Waste Intelligence SaaS" />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href="#walkthrough"
              className="hidden sm:inline-block text-xs font-medium text-muted-foreground hover:text-foreground px-2"
            >
              How It Works
            </a>
            <a
              href="#plans"
              className="hidden sm:inline-block text-xs font-medium text-muted-foreground hover:text-foreground px-2"
            >
              Pricing Plans
            </a>
            <Button asChild size="sm" className="h-9 gap-1.5 text-xs">
              <Link to="/login">
                <LogIn className="h-3.5 w-3.5" />
                Sign In / Sign Up
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-border bg-card">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
            <div className="max-w-3xl space-y-5">
              <Badge variant="secondary" className="text-xs font-medium border border-primary/20">
                <MapPin className="mr-1.5 h-3.5 w-3.5 text-primary" />
                Built for Mombasa Waste Collectors &amp; Their Business Customers
              </Badge>

              <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                The Waste Intelligence SaaS Connecting{" "}
                <span className="text-primary">Collectors, Routes &amp; Clients</span>
              </h1>

              <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
                Waste collection companies across Mombasa lose fuel guessing where high-volume waste
                is, while hotels, supermarkets, and factories have zero visibility into pickup
                schedules. Green Intelligence gives every collector a complete discovery, route-tracking,
                and KES billing workspace.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button asChild size="lg" className="h-10 gap-2 text-sm">
                  <Link to="/login" search={{ tab: "signup", plan: "trial" }}>
                    Start 1-Month Free Trial
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="h-10 gap-2 text-sm">
                  <Link to="/login">
                    <LogIn className="h-4 w-4 text-primary" />
                    Sign In to Workspace
                  </Link>
                </Button>
              </div>
            </div>

            {/* Live Snapshot Strip */}
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-border bg-background p-4">
                <p className="text-xs text-muted-foreground">Mombasa Prospects Indexed</p>
                <p className="mt-1 text-2xl font-bold text-foreground">
                  {kpis.totalBusinesses} Businesses
                </p>
              </div>
              <div className="rounded-lg border border-border bg-background p-4">
                <p className="text-xs text-muted-foreground">Est. Weekly Waste Potential</p>
                <p className="mt-1 text-2xl font-bold text-primary">
                  {kpis.estimatedWeeklyPotentialTons} Metric Tons
                </p>
              </div>
              <div className="rounded-lg border border-border bg-background p-4">
                <p className="text-xs text-muted-foreground">Active Fleet Loops</p>
                <p className="mt-1 text-2xl font-bold text-foreground">
                  {routes.length} Mombasa Routes
                </p>
              </div>
              <div className="rounded-lg border border-border bg-background p-4">
                <p className="text-xs text-muted-foreground">SaaS Currency</p>
                <p className="mt-1 text-2xl font-bold text-foreground">KES (Kenyan Shilling)</p>
              </div>
            </div>
          </div>
        </section>

        {/* The Problem We Are Fixing */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="mb-8 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              The Problem We Solve
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight">
              Why waste collection operators and businesses need Green Intelligence
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <Card className="shadow-xs">
              <CardHeader className="pb-2">
                <AlertTriangle className="h-5 w-5 text-amber-600 mb-1" />
                <CardTitle className="text-base">Blind Prospecting &amp; Fuel Loss</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground leading-relaxed">
                Collectors drive across Nyali, Changamwe, and Mombasa CBD without knowing each
                business&apos;s exact location or monthly waste volume in kg.
              </CardContent>
            </Card>

            <Card className="shadow-xs">
              <CardHeader className="pb-2">
                <Recycle className="h-5 w-5 text-amber-600 mb-1" />
                <CardTitle className="text-base">Unpriced Recyclable Value</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground leading-relaxed">
                Organics, cardboard, PET plastic, and glass get mixed into general refuse instead of
                being scored, quoted in KES, and routed for recovery.
              </CardContent>
            </Card>

            <Card className="shadow-xs">
              <CardHeader className="pb-2">
                <Truck className="h-5 w-5 text-amber-600 mb-1" />
                <CardTitle className="text-base">No Customer Visibility</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground leading-relaxed">
                Business customers cannot see where collection trucks are moving between Mombasa
                areas or download verified diversion receipts.
              </CardContent>
            </Card>
          </div>
        </section>

        {/* New User Walkthrough */}
        <section id="walkthrough" className="border-t border-border bg-muted/30">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
            <div className="mb-8 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Quick Walkthrough
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight">
                How new users get started in 3 steps
              </h2>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              <Card className="shadow-xs">
                <CardHeader className="pb-2">
                  <Badge className="w-fit mb-1">Step 1</Badge>
                  <CardTitle className="text-base">
                    Sign Up with Location &amp; Monthly kg
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground space-y-2">
                  <p>
                    Enter your name, email, `+254` phone, exact Mombasa district/street location,
                    and monthly waste volume in kg — whether you are a waste collector or a business
                    customer.
                  </p>
                </CardContent>
              </Card>

              <Card className="shadow-xs">
                <CardHeader className="pb-2">
                  <Badge className="w-fit mb-1">Step 2</Badge>
                  <CardTitle className="text-base">
                    Discover Businesses &amp; Send KES Quotes
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground space-y-2">
                  <p>
                    Waste companies scan Mombasa districts on the map, review 0–100 AI opportunity
                    scores, onboard customers with known locations, and issue KES proposals.
                  </p>
                </CardContent>
              </Card>

              <Card className="shadow-xs">
                <CardHeader className="pb-2">
                  <Badge className="w-fit mb-1">Step 3</Badge>
                  <CardTitle className="text-base">Track Live Routes &amp; PDF Receipts</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground space-y-2">
                  <p>
                    Customers log into their portal to watch the truck move from area to area (e.g.,
                    Mombasa CBD → Nyali) and download watermarked PDF receipts.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* SaaS Pricing Plans */}
        <section id="plans" className="border-t border-border bg-card">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
            <div className="mb-8 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                SaaS Subscription Plans
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight">
                Simple plans for every Mombasa waste collector
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Start with a 1-month free trial, then scale to Starter, Pro, or Max as your fleet
                and customer base grow.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {saasPlans.map((plan) => (
                <Card
                  key={plan.id}
                  className={`flex flex-col justify-between shadow-xs ${
                    plan.id === "pro" ? "border-primary ring-1 ring-primary/20" : ""
                  }`}
                >
                  <div>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle className="text-base flex items-center gap-1.5">
                          {plan.id === "max" && <Crown className="h-4 w-4 text-primary" />}
                          {plan.name}
                        </CardTitle>
                        {plan.id === "pro" && <Badge className="text-[10px]">Popular</Badge>}
                      </div>
                      <p className="text-2xl font-bold text-primary pt-1">{plan.billingLabel}</p>
                      <CardDescription className="text-xs pt-1">{plan.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2 text-xs">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                        <span>Up to {plan.maxDiscoveredBusinesses} businesses</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                        <span>Up to {plan.maxFleetRoutes} fleet route(s)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Compass className="h-3.5 w-3.5 text-primary shrink-0" />
                        <span>Mombasa map &amp; AI scoring</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FileText className="h-3.5 w-3.5 text-primary shrink-0" />
                        <span>KES quotes &amp; PDF receipts</span>
                      </div>
                    </CardContent>
                  </div>
                  <CardFooter className="pt-4">
                    <Button
                      asChild
                      variant={plan.id === "pro" ? "default" : "outline"}
                      size="sm"
                      className="w-full h-9 text-xs"
                    >
                      <Link to="/login" search={{ tab: "signup", plan: plan.id }}>
                        {plan.id === "trial" ? "Start Free Trial" : `Choose ${plan.name}`}
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-background py-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-muted-foreground sm:px-6">
          <span>Green Intelligence Kenya · Changamwe MRF &amp; Transfer Hub, Mombasa</span>
          <span>SaaS Demo Mode · KES Pricing</span>
        </div>
      </footer>
    </div>
  );
}
