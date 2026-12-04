import type {
  AIScoreBreakdown,
  Business,
  BusinessCategory,
  BusinessSize,
  Customer,
  Lead,
  PlatformSettings,
  WasteCompositionEstimate,
  WasteStream,
} from "@/types/waste-platform";

export const WASTE_STREAMS: WasteStream[] = [
  "Organic waste",
  "Plastic",
  "Paper and cardboard",
  "Glass",
  "Metal",
  "General waste",
];

export const BUSINESS_CATEGORIES: BusinessCategory[] = [
  "Hospitality & Hotels",
  "Food & Beverage",
  "Supermarkets & Retail",
  "Manufacturing",
  "Healthcare",
  "Logistics & Warehousing",
  "Corporate Offices",
  "Education",
];

const CATEGORY_TYPE_SCORE: Record<BusinessCategory, number> = {
  "Hospitality & Hotels": 92,
  "Food & Beverage": 90,
  "Supermarkets & Retail": 88,
  Manufacturing: 86,
  "Logistics & Warehousing": 80,
  Healthcare: 76,
  Education: 72,
  "Corporate Offices": 68,
};

const SIZE_SCORE: Record<BusinessSize, number> = {
  "Large (100+)": 95,
  "Medium (20-99)": 78,
  "Small (1-19)": 56,
};

export function computeAIScore(
  params: {
    category: BusinessCategory;
    size: BusinessSize;
    distanceKm: number;
    estimatedWasteKgMid: number;
    wasteComposition: WasteCompositionEstimate[];
  },
  weights: PlatformSettings["aiScoringWeights"] = {
    businessType: 25,
    businessSize: 15,
    wasteCompatibility: 30,
    distance: 15,
    collectionPotential: 15,
  },
): AIScoreBreakdown {
  const businessTypeScore = CATEGORY_TYPE_SCORE[params.category] ?? 70;
  const businessSizeScore = SIZE_SCORE[params.size] ?? 65;

  // Waste compatibility: higher share of recyclable + organic streams boosts compatibility
  const recoverableShare = params.wasteComposition
    .filter((w) => w.stream !== "General waste")
    .reduce((acc, w) => acc + w.percentage, 0);
  const wasteCompatibilityScore = Math.min(100, Math.max(40, Math.round(recoverableShare * 1.08)));

  // Distance score: closer to collection depot scores higher (0km -> 98, 25km -> 42)
  const distanceScore = Math.min(99, Math.max(35, Math.round(98 - params.distanceKm * 2.2)));

  // Collection potential score based on weekly kg mid-point
  const collectionPotentialScore = Math.min(
    99,
    Math.max(40, Math.round(40 + (params.estimatedWasteKgMid / 3200) * 58)),
  );

  const weightSum =
    weights.businessType +
      weights.businessSize +
      weights.wasteCompatibility +
      weights.distance +
      weights.collectionPotential || 100;

  const totalScore = Math.round(
    (businessTypeScore * weights.businessType +
      businessSizeScore * weights.businessSize +
      wasteCompatibilityScore * weights.wasteCompatibility +
      distanceScore * weights.distance +
      collectionPotentialScore * weights.collectionPotential) /
      weightSum,
  );

  const topStream = [...params.wasteComposition].sort((a, b) => b.percentage - a.percentage)[0];

  return {
    businessTypeScore,
    businessSizeScore,
    wasteCompatibilityScore,
    distanceScore,
    collectionPotentialScore,
    totalScore,
    rationale: `Scored ${totalScore}/100 driven by ${params.category.toLowerCase()} waste profile (${topStream?.stream ?? "mixed"} at ${topStream?.percentage ?? 0}%) and ${params.distanceKm.toFixed(1)} km depot proximity.`,
    assumptions: [
      `Waste volume estimated from ${params.category} benchmark & ${params.size} headcount band.`,
      "Recoverable stream split assumes standard commercial sorting compliance.",
      "Distance calculated straight-line from central collection depot.",
    ],
  };
}

export function getPriorityFromScore(score: number): "High" | "Medium" | "Low" {
  if (score >= 80) return "High";
  if (score >= 65) return "Medium";
  return "Low";
}

export interface DashboardKPIs {
  totalBusinesses: number;
  businessesDeltaPct: number;
  totalLeads: number;
  leadsDeltaPct: number;
  highPriorityLeads: number;
  highPriorityDeltaPct: number;
  businessesContacted: number;
  contactedDeltaPct: number;
  convertedCustomers: number;
  convertedDeltaPct: number;
  estimatedWeeklyPotentialTons: number;
  potentialDeltaPct: number;
}

export function deriveDashboardKPIs(
  businesses: Business[],
  leads: Lead[],
  customers: Customer[],
  daysWindow: number = 30,
): DashboardKPIs {
  const now = new Date("2026-12-04T00:00:00Z").getTime();
  const msWindow = daysWindow * 86400000;

  const recentBusinesses = businesses.filter(
    (b) => now - new Date(b.discoveredAt).getTime() <= msWindow,
  );
  const prevBusinesses = businesses.filter((b) => {
    const age = now - new Date(b.discoveredAt).getTime();
    return age > msWindow && age <= msWindow * 2;
  });

  const calcDelta = (curr: number, prev: number) => {
    if (prev === 0) return curr > 0 ? 18.4 : 0;
    return Number((((curr - prev) / prev) * 100).toFixed(1));
  };

  const highPriorityLeads = leads.filter((l) => l.priority === "High" && l.stage !== "Lost").length;
  const businessesContacted = leads.filter((l) =>
    ["Contacted", "Negotiation", "Converted"].includes(l.stage),
  ).length;
  const convertedCustomers = customers.length;
  const totalWeeklyKg = businesses.reduce((acc, b) => acc + b.estimatedWasteKgMid, 0);

  return {
    totalBusinesses: businesses.length,
    businessesDeltaPct: calcDelta(recentBusinesses.length, prevBusinesses.length),
    totalLeads: leads.length,
    leadsDeltaPct: 14.2,
    highPriorityLeads,
    highPriorityDeltaPct: 9.5,
    businessesContacted,
    contactedDeltaPct: 11.8,
    convertedCustomers,
    convertedDeltaPct: 16.7,
    estimatedWeeklyPotentialTons: Number((totalWeeklyKg / 1000).toFixed(1)),
    potentialDeltaPct: 8.4,
  };
}

export function buildDiscoveryTrend(
  businesses: Business[],
  days: number = 30,
): { date: string; discovered: number; cumulative: number }[] {
  const end = new Date("2026-12-04T00:00:00Z");
  const buckets = days <= 10 ? days : days <= 35 ? 10 : 12;
  const stepDays = Math.max(1, Math.floor(days / buckets));
  const result: { date: string; discovered: number; cumulative: number }[] = [];

  let runningTotal = businesses.filter(
    (b) => new Date(b.discoveredAt).getTime() < end.getTime() - days * 86400000,
  ).length;

  for (let i = buckets - 1; i >= 0; i--) {
    const bucketEnd = new Date(end.getTime() - i * stepDays * 86400000);
    const bucketStart = new Date(bucketEnd.getTime() - stepDays * 86400000);
    const count = businesses.filter((b) => {
      const t = new Date(b.discoveredAt).getTime();
      return t >= bucketStart.getTime() && t < bucketEnd.getTime();
    }).length;
    runningTotal += count;
    result.push({
      date: bucketEnd.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      discovered: count,
      cumulative: runningTotal,
    });
  }
  return result;
}

export function buildLeadPipelineData(businesses: Business[], leads: Lead[]) {
  const stages = [
    { stage: "Discovered", count: businesses.length },
    {
      stage: "Qualified",
      count: leads.filter((l) =>
        ["Qualified", "Contacted", "Negotiation", "Converted"].includes(l.stage),
      ).length,
    },
    {
      stage: "Contacted",
      count: leads.filter((l) => ["Contacted", "Negotiation", "Converted"].includes(l.stage))
        .length,
    },
    {
      stage: "Negotiating",
      count: leads.filter((l) => ["Negotiation", "Converted"].includes(l.stage)).length,
    },
    {
      stage: "Converted",
      count: leads.filter((l) => l.stage === "Converted").length,
    },
  ];
  return stages;
}

export function buildWasteCompositionData(businesses: Business[]) {
  const totals: Record<WasteStream, number> = {
    "Organic waste": 0,
    Plastic: 0,
    "Paper and cardboard": 0,
    Glass: 0,
    Metal: 0,
    "General waste": 0,
  };

  for (const biz of businesses) {
    for (const item of biz.wasteComposition) {
      totals[item.stream] += item.estimatedKgPerWeek;
    }
  }

  const grandTotal = Object.values(totals).reduce((a, b) => a + b, 0) || 1;
  return WASTE_STREAMS.map((stream) => ({
    name: stream,
    kgPerWeek: Math.round(totals[stream]),
    percentage: Number(((totals[stream] / grandTotal) * 100).toFixed(1)),
  }));
}

export function buildWasteForecast(
  businesses: Business[],
  horizonDays: 7 | 14 | 30 = 14,
  frequencyMultiplier: number = 1,
  targetReductionPct: number = 0,
) {
  const baseDailyKg = businesses.reduce((acc, b) => acc + b.estimatedWasteKgMid, 0) / 7;
  const adjustedDailyKg = baseDailyKg * frequencyMultiplier * (1 - targetReductionPct / 100);

  const points: {
    day: string;
    historicalKg: number | null;
    forecastKg: number | null;
    recyclableKg: number | null;
  }[] = [];

  // 5 days historical context
  for (let d = -5; d < 0; d++) {
    const dt = new Date("2026-12-04T00:00:00Z");
    dt.setDate(dt.getDate() + d);
    const wave = 1 + Math.sin(d * 0.9) * 0.08;
    const val = Math.round(baseDailyKg * wave);
    points.push({
      day: dt.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      historicalKg: val,
      forecastKg: null,
      recyclableKg: Math.round(val * 0.68),
    });
  }

  // Forecast horizon
  for (let d = 0; d < horizonDays; d++) {
    const dt = new Date("2026-12-04T00:00:00Z");
    dt.setDate(dt.getDate() + d);
    const weekdayFactor = dt.getDay() === 0 || dt.getDay() === 6 ? 0.86 : 1.05;
    const trendFactor = 1 + d * 0.004;
    const forecast = Math.round(adjustedDailyKg * weekdayFactor * trendFactor);
    points.push({
      day: dt.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      historicalKg: d === 0 ? Math.round(baseDailyKg) : null,
      forecastKg: forecast,
      recyclableKg: Math.round(forecast * 0.71),
    });
  }

  return points;
}

export function buildCategoryDistribution(businesses: Business[]) {
  const map = new Map<BusinessCategory, { count: number; weeklyKg: number }>();
  for (const cat of BUSINESS_CATEGORIES) {
    map.set(cat, { count: 0, weeklyKg: 0 });
  }
  for (const b of businesses) {
    const entry = map.get(b.category) ?? { count: 0, weeklyKg: 0 };
    entry.count += 1;
    entry.weeklyKg += b.estimatedWasteKgMid;
    map.set(b.category, entry);
  }
  return Array.from(map.entries())
    .map(([category, stats]) => ({
      category,
      shortName: category.split(" & ")[0],
      count: stats.count,
      weeklyTons: Number((stats.weeklyKg / 1000).toFixed(2)),
    }))
    .sort((a, b) => b.count - a.count);
}

export function buildCollectionOpportunityByDistrict(businesses: Business[]) {
  const map = new Map<
    string,
    {
      district: string;
      opportunities: number;
      weeklyTons: number;
      avgScore: number;
      totalScore: number;
    }
  >();
  for (const b of businesses) {
    const cur = map.get(b.district) ?? {
      district: b.district,
      opportunities: 0,
      weeklyTons: 0,
      avgScore: 0,
      totalScore: 0,
    };
    cur.opportunities += 1;
    cur.weeklyTons += b.estimatedWasteKgMid / 1000;
    cur.totalScore += b.scoreBreakdown.totalScore;
    cur.avgScore = Math.round(cur.totalScore / cur.opportunities);
    map.set(b.district, cur);
  }
  return Array.from(map.values())
    .map((d) => ({
      ...d,
      weeklyTons: Number(d.weeklyTons.toFixed(2)),
    }))
    .sort((a, b) => b.weeklyTons - a.weeklyTons);
}

export function buildLeadConversionPerformance(leads: Lead[]) {
  const collectors = Array.from(new Set(leads.map((l) => l.assignedCollector)));
  return collectors.map((collector) => {
    const assigned = leads.filter((l) => l.assignedCollector === collector);
    const contacted = assigned.filter((l) =>
      ["Contacted", "Negotiation", "Converted"].includes(l.stage),
    );
    const converted = assigned.filter((l) => l.stage === "Converted");
    return {
      collector: collector.split(" ")[0],
      fullName: collector,
      generated: assigned.length,
      contacted: contacted.length,
      converted: converted.length,
    };
  });
}

export function formatCurrency(amount: number, currency: "KES" | "USD" | "EUR" = "KES"): string {
  const rounded = Math.round(amount).toLocaleString("en-KE");
  if (currency === "KES") return `KES ${rounded}`;
  if (currency === "EUR") return `€${rounded}`;
  return `$${rounded}`;
}

export function exportToCsv(filename: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csvLines = [
    headers.join(","),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = String(row[h] ?? "").replace(/"/g, '""');
          return `"${val}"`;
        })
        .join(","),
    ),
  ];
  const blob = new Blob([csvLines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
