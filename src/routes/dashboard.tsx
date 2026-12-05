import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  Compass,
  Recycle,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  buildLeadPipelineData,
  buildWasteCompositionData,
  buildWasteForecast,
  deriveDashboardKPIs,
  formatCurrency,
} from "@/lib/analytics-engine";
import { usePlatform } from "@/store/platform-context";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard | Green Intelligence Mombasa" },
      {
        name: "description",
        content:
          "Commercial waste intelligence dashboard for Mombasa businesses, lead pipeline, and waste forecasting.",
      },
    ],
  }),
  component: DashboardPage,
});

const DONUT_COLORS = ["#1b4d3e", "#2e7d5b", "#5a9e78", "#8fc1a3", "#c49a3a", "#64748b"];

function DashboardPage() {
  const { businesses, leads, customers, settings } = usePlatform();
  const [forecastHorizon, setForecastHorizon] = useState<"7" | "14" | "30">("14");

  const kpis = useMemo(
    () => deriveDashboardKPIs(businesses, leads, customers, 30),
    [businesses, leads, customers],
  );
  const pipelineData = useMemo(() => buildLeadPipelineData(businesses, leads), [businesses, leads]);
  const wasteComposition = useMemo(() => buildWasteCompositionData(businesses), [businesses]);
  const wasteForecast = useMemo(
    () => buildWasteForecast(businesses, Number(forecastHorizon) as 7 | 14 | 30),
    [businesses, forecastHorizon],
  );

  const highValueOpps = useMemo(
    () =>
      [...businesses]
        .sort((a, b) => b.scoreBreakdown.totalScore - a.scoreBreakdown.totalScore)
        .slice(0, 4),
    [businesses],
  );

  const upcomingFollowUps = useMemo(
    () =>
      leads
        .filter((l) => l.nextFollowUpAt && l.stage !== "Converted" && l.stage !== "Lost")
        .sort(
          (a, b) => new Date(a.nextFollowUpAt!).getTime() - new Date(b.nextFollowUpAt!).getTime(),
        )
        .slice(0, 4),
    [leads],
  );

  const kpiCards = [
    {
      label: "Discovered Businesses",
      value: kpis.totalBusinesses,
      delta: kpis.businessesDeltaPct,
      sub: "Mombasa directory",
      icon: Building2,
    },
    {
      label: "Active Leads",
      value: kpis.totalLeads,
      delta: kpis.leadsDeltaPct,
      sub: `${kpis.highPriorityLeads} high-priority`,
      icon: Users,
    },
    {
      label: "Converted Customers",
      value: kpis.convertedCustomers,
      delta: kpis.convertedDeltaPct,
      sub: "active agreements",
      icon: CheckCircle2,
    },
    {
      label: "Est. Weekly Potential",
      value: `${kpis.estimatedWeeklyPotentialTons} t`,
      delta: kpis.potentialDeltaPct,
      sub: "metric tons / week",
      icon: Recycle,
    },
  ];

  return (
    <AppShell
      title="Executive Dashboard"
      subtitle="Mombasa commercial waste discovery, pipeline conversion, and collection forecasts."
      actions={
        <Button asChild size="sm" className="h-9 gap-1.5">
          <Link to="/discovery">
            <Compass className="h-4 w-4" />
            Discover Businesses
          </Link>
        </Button>
      }
    >
      <div className="space-y-6">
        {/* 4 Clean KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpiCards.map((kpi) => {
            const Icon = kpi.icon;
            const positive = kpi.delta >= 0;
            return (
              <Card key={kpi.label} className="shadow-xs">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground">{kpi.label}</span>
                    <div className="flex h-7 w-7 items-center justify-center rounded-md bg-secondary text-primary">
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <span className="text-2xl font-bold tracking-tight">{kpi.value}</span>
                    <span
                      className={`inline-flex items-center text-xs font-medium ${
                        positive ? "text-emerald-700" : "text-rose-600"
                      }`}
                    >
                      {positive ? "+" : ""}
                      {kpi.delta}%
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">{kpi.sub}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* 2 Essential Top Charts: Pipeline + Waste Composition */}
        <div className="grid gap-4 lg:grid-cols-12">
          <Card className="lg:col-span-6 shadow-xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Lead Pipeline</CardTitle>
              <CardDescription className="text-xs">
                Progression from discovery through commercial conversion
              </CardDescription>
            </CardHeader>
            <CardContent className="h-64 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pipelineData} layout="vertical" margin={{ left: 12, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="stage" width={90} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar
                    dataKey="count"
                    name="Businesses / Leads"
                    fill="#1b4d3e"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="lg:col-span-6 shadow-xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Estimated Waste Composition</CardTitle>
              <CardDescription className="text-xs">
                Projected weekly stream split across Mombasa prospects
              </CardDescription>
            </CardHeader>
            <CardContent className="h-64 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={wasteComposition}
                    dataKey="kgPerWeek"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={2}
                  >
                    {wasteComposition.map((entry, index) => (
                      <Cell key={entry.name} fill={DONUT_COLORS[index % DONUT_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => [
                      `${value.toLocaleString()} kg/wk (Est.)`,
                      "Volume",
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Waste Collection Forecast */}
        <Card className="shadow-xs">
          <CardHeader className="pb-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base">Waste Collection Forecast</CardTitle>
                <CardDescription className="text-xs">
                  Historical baseline vs. model-projected daily collection (kg)
                </CardDescription>
              </div>
              <Select
                value={forecastHorizon}
                onValueChange={(v) => setForecastHorizon(v as "7" | "14" | "30")}
              >
                <SelectTrigger className="h-8 w-[120px] text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Next 7 days</SelectItem>
                  <SelectItem value="14">Next 14 days</SelectItem>
                  <SelectItem value="30">Next 30 days</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className="h-64 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={wasteForecast}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="historicalKg"
                  name="Historical (kg)"
                  stroke="#64748b"
                  fill="#cbd5e1"
                  fillOpacity={0.35}
                  connectNulls
                />
                <Area
                  type="monotone"
                  dataKey="forecastKg"
                  name="Forecast Total (kg)"
                  stroke="#1b4d3e"
                  fill="#2e7d5b"
                  fillOpacity={0.22}
                  connectNulls
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Bottom 2-Column Operational Summary */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="shadow-xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">High-Value Opportunities</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {highValueOpps.map((b) => (
                <Link
                  key={b.id}
                  to="/intelligence/$businessId"
                  params={{ businessId: b.id }}
                  className="flex items-center justify-between rounded-md border border-border p-2.5 transition-colors hover:bg-muted/50"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-xs font-medium">{b.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {b.district} · Est. {b.estimatedWasteKgMid.toLocaleString()} kg/wk ·{" "}
                      {formatCurrency(b.estimatedMonthlyValueUsd, settings.currency)}/mo
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-primary" />
                </Link>
              ))}
            </CardContent>
          </Card>

          <Card className="shadow-xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Upcoming Follow-Ups</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {upcomingFollowUps.map((lead) => (
                <Link
                  key={lead.id}
                  to="/leads"
                  className="flex items-center justify-between rounded-md border border-border p-2.5 text-xs hover:bg-muted/50"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate font-medium">{lead.businessName}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {lead.contactName} · {lead.stage}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-primary shrink-0">
                    <CalendarClock className="h-3.5 w-3.5" />
                    {new Date(lead.nextFollowUpAt!).toLocaleDateString("en-KE", {
                      month: "short",
                      day: "numeric",
                    })}
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
