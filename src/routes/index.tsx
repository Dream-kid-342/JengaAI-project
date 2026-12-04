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
  Line,
  LineChart,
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
  Flame,
  PhoneCall,
  Recycle,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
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
  buildCategoryDistribution,
  buildCollectionOpportunityByDistrict,
  buildDiscoveryTrend,
  buildLeadConversionPerformance,
  buildLeadPipelineData,
  buildWasteCompositionData,
  buildWasteForecast,
  deriveDashboardKPIs,
  formatCurrency,
} from "@/lib/analytics-engine";
import { usePlatform } from "@/store/platform-context";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard | GreenLedger Waste Intelligence" },
      {
        name: "description",
        content:
          "Executive commercial waste intelligence dashboard with pipeline, discovery trends, and waste forecasting.",
      },
    ],
  }),
  component: DashboardPage,
});

const DONUT_COLORS = ["#1b4d3e", "#2e7d5b", "#5a9e78", "#8fc1a3", "#c49a3a", "#64748b"];

function DashboardPage() {
  const { businesses, leads, customers, activities, settings } = usePlatform();
  const [trendRange, setTrendRange] = useState<"7" | "30" | "90" | "180">("30");
  const [forecastHorizon, setForecastHorizon] = useState<"7" | "14" | "30">("14");

  const daysWindow = Number(trendRange);
  const kpis = useMemo(
    () => deriveDashboardKPIs(businesses, leads, customers, daysWindow),
    [businesses, leads, customers, daysWindow],
  );

  const discoveryTrend = useMemo(
    () => buildDiscoveryTrend(businesses, daysWindow),
    [businesses, daysWindow],
  );
  const pipelineData = useMemo(() => buildLeadPipelineData(businesses, leads), [businesses, leads]);
  const wasteComposition = useMemo(() => buildWasteCompositionData(businesses), [businesses]);
  const wasteForecast = useMemo(
    () => buildWasteForecast(businesses, Number(forecastHorizon) as 7 | 14 | 30),
    [businesses, forecastHorizon],
  );
  const categoryDist = useMemo(() => buildCategoryDistribution(businesses), [businesses]);
  const districtOpps = useMemo(
    () => buildCollectionOpportunityByDistrict(businesses),
    [businesses],
  );
  const conversionPerf = useMemo(() => buildLeadConversionPerformance(leads), [leads]);

  const recentDiscoveries = useMemo(
    () =>
      [...businesses]
        .sort((a, b) => new Date(b.discoveredAt).getTime() - new Date(a.discoveredAt).getTime())
        .slice(0, 4),
    [businesses],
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
      sub: `vs prev ${trendRange}d`,
      icon: Building2,
    },
    {
      label: "Total Potential Leads",
      value: kpis.totalLeads,
      delta: kpis.leadsDeltaPct,
      sub: "active pipeline",
      icon: Users,
    },
    {
      label: "High-Priority Leads",
      value: kpis.highPriorityLeads,
      delta: kpis.highPriorityDeltaPct,
      sub: "score >= 80/100",
      icon: Flame,
    },
    {
      label: "Businesses Contacted",
      value: kpis.businessesContacted,
      delta: kpis.contactedDeltaPct,
      sub: "outreach active",
      icon: PhoneCall,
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
      sub: "estimated metric tons/wk",
      icon: Recycle,
    },
  ];

  return (
    <AppShell
      title="Executive Waste Intelligence Dashboard"
      subtitle="Live commercial discovery, lead conversion, and estimated waste volume analytics derived from platform records."
      actions={
        <>
          <Select
            value={trendRange}
            onValueChange={(v) => setTrendRange(v as "7" | "30" | "90" | "180")}
          >
            <SelectTrigger className="h-9 w-[145px] bg-card text-xs">
              <SelectValue placeholder="Date range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
              <SelectItem value="180">Custom (180 days)</SelectItem>
            </SelectContent>
          </Select>
          <Button asChild size="sm" className="h-9 gap-1.5">
            <Link to="/discovery">
              <Compass className="h-4 w-4" />
              Scan Area
            </Link>
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        {/* KPI Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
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

        {/* Row 1: Business Discovery Trend + Lead Pipeline Funnel */}
        <div className="grid gap-4 lg:grid-cols-12">
          <Card className="lg:col-span-7 shadow-xs">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Business Discovery Trend</CardTitle>
                  <CardDescription className="text-xs">
                    Newly indexed businesses & cumulative directory growth ({trendRange}d window)
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-[11px]">
                  <TrendingUp className="mr-1 h-3 w-3 text-primary" />
                  Live Store
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="h-72 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={discoveryTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line
                    type="monotone"
                    dataKey="cumulative"
                    name="Cumulative Businesses"
                    stroke="#1b4d3e"
                    strokeWidth={2.2}
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="discovered"
                    name="New in Period"
                    stroke="#5a9e78"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5 shadow-xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Lead Pipeline Funnel</CardTitle>
              <CardDescription className="text-xs">
                Progression from discovery through commercial conversion
              </CardDescription>
            </CardHeader>
            <CardContent className="h-72 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pipelineData} layout="vertical" margin={{ left: 16, right: 16 }}>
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
        </div>

        {/* Row 2: Waste Composition Donut + Waste Collection Forecast */}
        <div className="grid gap-4 lg:grid-cols-12">
          <Card className="lg:col-span-5 shadow-xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Estimated Waste Composition</CardTitle>
              <CardDescription className="text-xs">
                Projected weekly stream breakdown across discovered businesses
              </CardDescription>
            </CardHeader>
            <CardContent className="h-72 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={wasteComposition}
                    dataKey="kgPerWeek"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={88}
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

          <Card className="lg:col-span-7 shadow-xs">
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
            <CardContent className="h-72 pt-2">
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
                  <Area
                    type="monotone"
                    dataKey="recyclableKg"
                    name="Est. Recyclable (kg)"
                    stroke="#5a9e78"
                    fill="#8fc1a3"
                    fillOpacity={0.2}
                    connectNulls
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Row 3: Lead Conversion Performance + Category Distribution + District Opportunity */}
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="shadow-xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Lead Conversion Performance</CardTitle>
              <CardDescription className="text-xs">
                Generated, contacted & converted by collector
              </CardDescription>
            </CardHeader>
            <CardContent className="h-64 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={conversionPerf}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="collector" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="generated" name="Generated" fill="#8fc1a3" />
                  <Bar dataKey="contacted" name="Contacted" fill="#2e7d5b" />
                  <Bar dataKey="converted" name="Converted" fill="#1b4d3e" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="shadow-xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Business Category Distribution</CardTitle>
              <CardDescription className="text-xs">
                Count of discovered businesses by sector
              </CardDescription>
            </CardHeader>
            <CardContent className="h-64 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryDist} layout="vertical" margin={{ left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="shortName" width={92} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Businesses" fill="#2e7d5b" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="shadow-xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Collection Opportunity Overview</CardTitle>
              <CardDescription className="text-xs">
                Estimated weekly tonnage (t) by district
              </CardDescription>
            </CardHeader>
            <CardContent className="h-64 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={districtOpps}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="district" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar
                    dataKey="weeklyTons"
                    name="Est. Tons/Wk"
                    fill="#1b4d3e"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Row 4: Operational Lists & AI Recommendations */}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Card className="shadow-xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Recent Business Discoveries</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {recentDiscoveries.map((b) => (
                <Link
                  key={b.id}
                  to="/intelligence/$businessId"
                  params={{ businessId: b.id }}
                  className="flex items-center justify-between rounded-md border border-border p-2.5 transition-colors hover:bg-muted/50"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-xs font-medium">{b.name}</p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {b.category} · {b.district}
                    </p>
                  </div>
                  <Badge variant="secondary" className="shrink-0 text-[11px]">
                    {b.scoreBreakdown.totalScore}
                  </Badge>
                </Link>
              ))}
            </CardContent>
          </Card>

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
                      Est. {b.estimatedWasteKgMid.toLocaleString()} kg/wk ·{" "}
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
              <CardTitle className="text-sm font-semibold">Recent Lead Activities</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {activities.slice(0, 4).map((act) => (
                <div key={act.id} className="rounded-md border border-border p-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-[10px]">
                      {act.type}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground">{act.author}</span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[11px] text-foreground">{act.summary}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="shadow-xs">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold">
                  AI Recommendations & Follow-Ups
                </CardTitle>
                <Sparkles className="h-4 w-4 text-primary" />
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              <div className="rounded-md bg-secondary/70 p-2.5 text-xs">
                <p className="font-medium text-secondary-foreground">Route Density Opportunity</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Nyali & Mombasa CBD hold {highValueOpps.length} high-score leads within 6 km of
                  Changamwe MRF.
                </p>
              </div>
              {upcomingFollowUps.map((lead) => (
                <Link
                  key={lead.id}
                  to="/leads"
                  className="flex items-center justify-between rounded-md border border-border p-2 text-xs hover:bg-muted/50"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate font-medium">{lead.businessName}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {lead.contactName} · {lead.stage}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-primary shrink-0">
                    <CalendarClock className="h-3.5 w-3.5" />
                    {new Date(lead.nextFollowUpAt!).toLocaleDateString("en-US", {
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
