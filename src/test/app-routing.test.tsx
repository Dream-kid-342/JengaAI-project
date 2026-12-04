import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import {
  DEFAULT_SETTINGS,
  INITIAL_BUSINESSES,
  INITIAL_CUSTOMERS,
  INITIAL_LEADS,
  INITIAL_QUOTATIONS,
  INITIAL_ROUTES,
  INITIAL_SAAS_TENANTS,
  SAAS_PLANS,
} from "@/data/demo-dataset";
import {
  buildWasteCompositionData,
  buildWasteForecast,
  computeAIScore,
  deriveDashboardKPIs,
} from "@/lib/analytics-engine";
import { buildPlatformKnowledgeBase, generateLocalRagAnswer, retrieveRelevantDocs } from "@/ai";
import { routeTree } from "@/routeTree.gen";

describe("App routing", () => {
  const routesToVerify = [
    "/",
    "/dashboard",
    "/discovery",
    "/intelligence",
    "/intelligence/biz-01",
    "/leads",
    "/ai",
    "/customers",
    "/collection-routes",
    "/saas-admin",
    "/customer",
    "/client",
    "/quotations",
    "/reports",
    "/settings",
    "/login",
  ];

  it.each(routesToVerify)(
    "matches a valid route for %s instead of falling back to root not-found",
    (path) => {
      const router = createRouter({
        routeTree,
        context: { queryClient: new QueryClient() },
      });

      const matches = router.matchRoutes(path);
      expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    },
  );
});

describe("Analytics & AI scoring engine", () => {
  it("computes weighted AI lead scores within 0-100", () => {
    const biz = INITIAL_BUSINESSES[0];
    const score = computeAIScore({
      category: biz.category,
      size: biz.size,
      distanceKm: biz.distanceKm,
      estimatedWasteKgMid: biz.estimatedWasteKgMid,
      wasteComposition: biz.wasteComposition,
    });
    expect(score.totalScore).toBeGreaterThanOrEqual(0);
    expect(score.totalScore).toBeLessThanOrEqual(100);
    expect(score.assumptions.length).toBeGreaterThan(0);
  });

  it("derives dashboard KPIs from shared dataset", () => {
    const kpis = deriveDashboardKPIs(INITIAL_BUSINESSES, INITIAL_LEADS, INITIAL_CUSTOMERS, 30);
    expect(kpis.totalBusinesses).toBe(INITIAL_BUSINESSES.length);
    expect(kpis.totalLeads).toBe(INITIAL_LEADS.length);
    expect(kpis.convertedCustomers).toBe(INITIAL_CUSTOMERS.length);
    expect(kpis.estimatedWeeklyPotentialTons).toBeGreaterThan(0);
  });

  it("builds waste composition and What-If forecast series", () => {
    const comp = buildWasteCompositionData(INITIAL_BUSINESSES);
    expect(comp).toHaveLength(6);

    const baseForecast = buildWasteForecast(INITIAL_BUSINESSES, 14, 1, 0);
    const reducedForecast = buildWasteForecast(INITIAL_BUSINESSES, 14, 1, 20);
    expect(baseForecast.length).toBe(19); // 5 historical + 14 forecast
    const lastBase = baseForecast[baseForecast.length - 1].forecastKg ?? 0;
    const lastReduced = reducedForecast[reducedForecast.length - 1].forecastKg ?? 0;
    expect(lastReduced).toBeLessThan(lastBase);
  });
});

describe("Local RAG engine", () => {
  it("indexes routes and retrieves matching route chunks for route queries", () => {
    const docs = buildPlatformKnowledgeBase({
      businesses: INITIAL_BUSINESSES,
      routes: INITIAL_ROUTES,
      leads: INITIAL_LEADS,
      customers: INITIAL_CUSTOMERS,
      quotations: INITIAL_QUOTATIONS,
      saasPlans: SAAS_PLANS,
      saasTenants: INITIAL_SAAS_TENANTS,
      settings: DEFAULT_SETTINGS,
    });
    expect(docs.some((d) => d.kind === "Route")).toBe(true);

    const results = retrieveRelevantDocs("Where is route MSA-RT-01 moving?", docs, 3);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].doc.kind).toBe("Route");
    expect(results[0].doc.title).toContain("MSA-RT-01");

    const answer = generateLocalRagAnswer("Where is route MSA-RT-01 moving?", results);
    expect(answer).toContain("MSA-RT-01");
  });
});
