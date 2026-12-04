import { createFileRoute } from "@tanstack/react-router";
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
import { Download, Info, Printer, SlidersHorizontal } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { GreenLedgerLogo } from "@/components/brand/GreenLedgerLogo";
import { OfficialWatermark } from "@/components/brand/OfficialWatermark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BUSINESS_CATEGORIES,
  buildCategoryDistribution,
  buildCollectionOpportunityByDistrict,
  buildWasteCompositionData,
  buildWasteForecast,
  exportToCsv,
  formatCurrency,
} from "@/lib/analytics-engine";
import { usePlatform } from "@/store/platform-context";
import type { BusinessCategory } from "@/types/waste-platform";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "Reports & Waste Analytics | GreenLedger" },
      {
        name: "description",
        content:
          "Waste forecasting, What-If scenario modeling, geographic opportunity analysis, and CSV/PDF report exports.",
      },
    ],
  }),
  component: ReportsPage,
});

const COLORS = ["#1b4d3e", "#2e7d5b", "#5a9e78", "#8fc1a3", "#c49a3a", "#64748b"];

function ReportsPage() {
  const { businesses, leads, customers, settings } = usePlatform();

  // Filters
  const [categoryFilter, setCategoryFilter] = useState<"All" | BusinessCategory>("All");
  const [districtFilter, setDistrictFilter] = useState<string>("All");
  const [reportType, setReportType] = useState<"discovery" | "conversion" | "waste" | "geographic">(
    "waste",
  );

  // What-If Analysis state
  const [horizonDays, setHorizonDays] = useState<7 | 14 | 30>(14);
  const [freqMultiplier, setFreqMultiplier] = useState(1.0);
  const [reductionPct, setReductionPct] = useState(0);

  const districts = useMemo(
    () => ["All", ...Array.from(new Set(businesses.map((b) => b.district)))],
    [businesses],
  );

  const filteredBusinesses = useMemo(
    () =>
      businesses.filter((b) => {
        if (categoryFilter !== "All" && b.category !== categoryFilter) return false;
        if (districtFilter !== "All" && b.district !== districtFilter) return false;
        return true;
      }),
    [businesses, categoryFilter, districtFilter],
  );

  const composition = useMemo(
    () => buildWasteCompositionData(filteredBusinesses),
    [filteredBusinesses],
  );
  const categoryDist = useMemo(
    () => buildCategoryDistribution(filteredBusinesses),
    [filteredBusinesses],
  );
  const districtOpps = useMemo(
    () => buildCollectionOpportunityByDistrict(filteredBusinesses),
    [filteredBusinesses],
  );
  const forecastData = useMemo(
    () => buildWasteForecast(filteredBusinesses, horizonDays, freqMultiplier, reductionPct),
    [filteredBusinesses, horizonDays, freqMultiplier, reductionPct],
  );

  const totalWeeklyKg = filteredBusinesses.reduce((s, b) => s + b.estimatedWasteKgMid, 0);
  const totalMonthlyKes = filteredBusinesses.reduce((s, b) => s + b.estimatedMonthlyValueUsd, 0);
  const recyclableKg = composition
    .filter((c) => c.name !== "General waste")
    .reduce((s, c) => s + c.kgPerWeek, 0);

  const handleExportCsv = () => {
    if (reportType === "geographic") {
      exportToCsv("greenledger-geographic-report.csv", districtOpps);
      return;
    }
    if (reportType === "conversion") {
      exportToCsv(
        "greenledger-conversion-report.csv",
        leads.map((l) => ({
          Business: l.businessName,
          Stage: l.stage,
          Score: l.opportunityScore,
          Owner: l.assignedCollector,
          EstMonthlyUSD: l.estimatedMonthlyValueUsd,
        })),
      );
      return;
    }
    exportToCsv(
      "greenledger-waste-intelligence-report.csv",
      filteredBusinesses.map((b) => ({
        Name: b.name,
        Category: b.category,
        District: b.district,
        Score: b.scoreBreakdown.totalScore,
        EstWeeklyKgMid: b.estimatedWasteKgMid,
        RecommendedFrequency: b.recommendedFrequency,
        EstMonthlyUSD: b.estimatedMonthlyValueUsd,
      })),
    );
  };

  return (
    <AppShell
      title="Reports & Waste Analytics"
      subtitle="Model waste generation forecasts, run What-If collection scenarios, and export commercial reports."
      actions={
        <>
          <Button variant="outline" size="sm" className="h-9 gap-1.5" onClick={handleExportCsv}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button size="sm" className="h-9 gap-1.5" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Export PDF
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-3 print:hidden">
          <Select
            value={categoryFilter}
            onValueChange={(v) => setCategoryFilter(v as "All" | BusinessCategory)}
          >
            <SelectTrigger className="h-9 w-[200px] bg-card text-xs">
              <SelectValue placeholder="Business Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Categories</SelectItem>
              {BUSINESS_CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={districtFilter} onValueChange={setDistrictFilter}>
            <SelectTrigger className="h-9 w-[180px] bg-card text-xs">
              <SelectValue placeholder="District" />
            </SelectTrigger>
            <SelectContent>
              {districts.map((d) => (
                <SelectItem key={d} value={d}>
                  {d === "All" ? "All Districts" : d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Badge variant="outline" className="text-xs py-1 px-2.5">
            Scope: {filteredBusinesses.length} businesses · {(totalWeeklyKg / 1000).toFixed(1)} t/wk
            est.
          </Badge>
        </div>

        <Tabs defaultValue="forecasting" className="space-y-4">
          <TabsList className="print:hidden">
            <TabsTrigger value="forecasting">Waste Analytics & What-If</TabsTrigger>
            <TabsTrigger value="reports">Reporting Centre</TabsTrigger>
          </TabsList>

          {/* Tab 1: Waste Analytics & What-If Forecasting */}
          <TabsContent value="forecasting" className="space-y-6">
            <div className="flex items-start gap-2.5 rounded-lg border border-primary/20 bg-secondary/50 px-4 py-3 text-xs">
              <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <p className="text-muted-foreground">
                <strong className="text-foreground">Historical vs. Model Forecasts:</strong>{" "}
                Historical baseline points represent prior 5-day operational context. Projected
                curves reflect category/size estimates adjusted by your What-If parameters.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              {/* What-If Controls */}
              <Card className="lg:col-span-4 shadow-xs">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 text-primary" />
                    What-If Scenario Controls
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Simulate frequency changes and waste reduction targets
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5 text-xs">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Forecast Period</Label>
                    <Select
                      value={String(horizonDays)}
                      onValueChange={(v) => setHorizonDays(Number(v) as 7 | 14 | 30)}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="7">7 Days</SelectItem>
                        <SelectItem value="14">14 Days</SelectItem>
                        <SelectItem value="30">30 Days</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Label className="text-xs">Collection Frequency Multiplier</Label>
                      <span className="font-semibold text-primary">
                        {freqMultiplier.toFixed(2)}x
                      </span>
                    </div>
                    <Slider
                      value={[freqMultiplier * 100]}
                      min={60}
                      max={150}
                      step={5}
                      onValueChange={([v]) => setFreqMultiplier(v / 100)}
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Label className="text-xs">Target Waste Reduction (%)</Label>
                      <span className="font-semibold text-primary">-{reductionPct}%</span>
                    </div>
                    <Slider
                      value={[reductionPct]}
                      min={0}
                      max={35}
                      step={1}
                      onValueChange={([v]) => setReductionPct(v)}
                    />
                  </div>

                  <div className="rounded-md bg-secondary/60 p-3 space-y-1">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Baseline Weekly Est.:</span>
                      <span className="font-medium">{totalWeeklyKg.toLocaleString()} kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Recyclable Potential:</span>
                      <span className="font-medium text-primary">
                        {recyclableKg.toLocaleString()} kg (
                        {totalWeeklyKg ? Math.round((recyclableKg / totalWeeklyKg) * 100) : 0}
                        %)
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-border pt-1.5 font-semibold">
                      <span>Scenario Projected/Wk:</span>
                      <span>
                        {Math.round(
                          totalWeeklyKg * freqMultiplier * (1 - reductionPct / 100),
                        ).toLocaleString()}{" "}
                        kg
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Forecast Area Chart */}
              <Card className="lg:col-span-8 shadow-xs">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">
                    Projected Collection Volume ({horizonDays}-Day Horizon)
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Daily kg comparing historical baseline vs. scenario-adjusted forecast
                  </CardDescription>
                </CardHeader>
                <CardContent className="h-80 pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={forecastData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Area
                        type="monotone"
                        dataKey="historicalKg"
                        name="Historical Baseline (kg)"
                        stroke="#64748b"
                        fill="#cbd5e1"
                        fillOpacity={0.35}
                        connectNulls
                      />
                      <Area
                        type="monotone"
                        dataKey="forecastKg"
                        name="Scenario Forecast (kg)"
                        stroke="#1b4d3e"
                        fill="#2e7d5b"
                        fillOpacity={0.22}
                        connectNulls
                      />
                      <Area
                        type="monotone"
                        dataKey="recyclableKg"
                        name="Projected Recyclable (kg)"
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

            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="shadow-xs">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Waste Generation by Business Category</CardTitle>
                </CardHeader>
                <CardContent className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryDist}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="shortName" tick={{ fontSize: 11 }} />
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

              <Card className="shadow-xs">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Waste Distribution by Stream</CardTitle>
                </CardHeader>
                <CardContent className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={composition}
                        dataKey="kgPerWeek"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={86}
                        paddingAngle={2}
                      >
                        {composition.map((entry, idx) => (
                          <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Tab 2: Dedicated Reporting Centre — Client-Ready Receipt / Statement */}
          <TabsContent value="reports" className="space-y-4">
            <Card className="relative overflow-hidden shadow-sm border-2 border-border bg-card print:border print:shadow-none">
              <OfficialWatermark
                label="GREENLEDGER MOMBASA"
                sublabel={
                  reportType === "geographic"
                    ? "GEOGRAPHIC WASTE STATEMENT"
                    : "OFFICIAL WASTE REPORT"
                }
              />

              {/* Receipt / Statement Header */}
              <CardHeader className="relative z-10 border-b border-dashed border-border pb-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <GreenLedgerLogo subtitle="Official Waste Intelligence Statement" />
                    <p className="text-xs font-medium text-foreground pt-1">
                      {settings.companyName}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {settings.depotName} · {settings.depotAddress}
                    </p>
                  </div>

                  <div className="text-right space-y-1">
                    <Badge className="text-[11px] uppercase tracking-wider">
                      Statement #RPT-MSA-2026-1204
                    </Badge>
                    <p className="text-xs text-muted-foreground pt-1">
                      Issued:{" "}
                      {new Date("2026-12-04").toLocaleDateString("en-KE", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                    <p className="text-xs font-medium text-foreground">
                      Currency: {settings.currency}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md bg-muted/50 px-3.5 py-2.5 text-xs">
                  <div>
                    <span className="text-muted-foreground">Scope: </span>
                    <span className="font-semibold">
                      {districtFilter === "All" ? "All Mombasa Districts" : districtFilter} ·{" "}
                      {categoryFilter === "All" ? "All Sectors" : categoryFilter}
                    </span>
                  </div>
                  <div className="print:hidden">
                    <Select
                      value={reportType}
                      onValueChange={(v) =>
                        setReportType(v as "discovery" | "conversion" | "waste" | "geographic")
                      }
                    >
                      <SelectTrigger className="h-8 w-[240px] bg-card text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="waste">Waste Composition & Forecasting</SelectItem>
                        <SelectItem value="discovery">Business Discovery Performance</SelectItem>
                        <SelectItem value="conversion">Lead Generation & Conversion</SelectItem>
                        <SelectItem value="geographic">
                          Geographic Opportunity Distribution
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="relative z-10 space-y-5 p-6">
                {/* Summary Receipt Strip */}
                <div className="grid gap-3 sm:grid-cols-4 text-xs">
                  <div className="rounded-md border border-border bg-background/80 p-3">
                    <p className="text-muted-foreground">Businesses in Scope</p>
                    <p className="mt-1 text-lg font-bold">{filteredBusinesses.length}</p>
                  </div>
                  <div className="rounded-md border border-border bg-background/80 p-3">
                    <p className="text-muted-foreground">Leads / Customers</p>
                    <p className="mt-1 text-lg font-bold">
                      {leads.length} / {customers.length}
                    </p>
                  </div>
                  <div className="rounded-md border border-border bg-background/80 p-3">
                    <p className="text-muted-foreground">Est. Weekly Tonnage</p>
                    <p className="mt-1 text-lg font-bold">{(totalWeeklyKg / 1000).toFixed(1)} t</p>
                  </div>
                  <div className="rounded-md border border-primary/30 bg-secondary/50 p-3">
                    <p className="text-muted-foreground">Est. Monthly Value</p>
                    <p className="mt-1 text-lg font-bold text-primary">
                      {formatCurrency(totalMonthlyKes, settings.currency)}
                    </p>
                  </div>
                </div>

                {/* Itemized Statement Table */}
                {reportType === "geographic" ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Mombasa District</TableHead>
                        <TableHead>Opportunities</TableHead>
                        <TableHead>Avg. AI Score</TableHead>
                        <TableHead className="text-right">Est. Weekly Tons</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {districtOpps.map((d) => (
                        <TableRow key={d.district}>
                          <TableCell className="font-medium text-xs">{d.district}</TableCell>
                          <TableCell className="text-xs">{d.opportunities}</TableCell>
                          <TableCell className="text-xs">{d.avgScore}/100</TableCell>
                          <TableCell className="text-right text-xs font-medium">
                            {d.weeklyTons} t
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Business</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>District</TableHead>
                        <TableHead>AI Score</TableHead>
                        <TableHead className="text-right">Est. Weekly kg</TableHead>
                        <TableHead className="text-right">Est. Monthly Value</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredBusinesses.map((b) => (
                        <TableRow key={b.id}>
                          <TableCell className="font-medium text-xs">{b.name}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {b.category}
                          </TableCell>
                          <TableCell className="text-xs">{b.district}</TableCell>
                          <TableCell className="text-xs">
                            {b.scoreBreakdown.totalScore}/100
                          </TableCell>
                          <TableCell className="text-right text-xs">
                            {b.estimatedWasteKgMid.toLocaleString()} kg
                          </TableCell>
                          <TableCell className="text-right text-xs font-medium">
                            {formatCurrency(b.estimatedMonthlyValueUsd, settings.currency)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}

                {/* Receipt Totals & Official Footer */}
                <div className="border-t border-dashed border-border pt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-xs">
                  <div className="max-w-md space-y-1 text-[11px] text-muted-foreground">
                    <p className="font-semibold text-foreground">
                      Verification & Estimate Disclosure
                    </p>
                    <p>
                      Generated by GreenLedger Kenya ({settings.depotName}). Estimated waste
                      quantities and monthly commercial values are model-derived projections; actual
                      billing follows weighbridge collection records.
                    </p>
                  </div>
                  <div className="rounded-md border border-border bg-muted/40 px-4 py-2.5 text-right space-y-0.5 shrink-0">
                    <p className="text-[11px] text-muted-foreground">
                      Total Est. Weekly Output:{" "}
                      <span className="font-semibold text-foreground">
                        {totalWeeklyKg.toLocaleString()} kg
                      </span>
                    </p>
                    <p className="text-sm font-bold text-primary">
                      Portfolio Value: {formatCurrency(totalMonthlyKes, settings.currency)}/mo
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
