import type {
  AIScoreBreakdown,
  BusinessCategory,
  BusinessSize,
  PlatformSettings,
  WasteCompositionEstimate,
} from "@/types/waste-platform";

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

  const recoverableShare = params.wasteComposition
    .filter((w) => w.stream !== "General waste")
    .reduce((acc, w) => acc + w.percentage, 0);
  const wasteCompatibilityScore = Math.min(100, Math.max(40, Math.round(recoverableShare * 1.08)));

  const distanceScore = Math.min(99, Math.max(35, Math.round(98 - params.distanceKm * 2.2)));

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
