import type { Business } from "@/types/waste-platform";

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
