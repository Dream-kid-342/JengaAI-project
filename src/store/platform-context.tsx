import React, { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  DEFAULT_SETTINGS,
  INITIAL_ACTIVITIES,
  INITIAL_BUSINESSES,
  INITIAL_CUSTOMERS,
  INITIAL_LEADS,
  INITIAL_NOTIFICATIONS,
  INITIAL_QUOTATIONS,
  INITIAL_ROUTES,
  INITIAL_SAAS_TENANTS,
  SAAS_PLANS,
  generateScannedBusinesses,
} from "@/data/demo-dataset";
import { computeAIScore, getPriorityFromScore } from "@/lib/analytics-engine";
import type {
  ActivityItem,
  Business,
  BusinessCategory,
  CollectionRoute,
  Customer,
  Lead,
  LeadStage,
  PlatformNotification,
  PlatformSettings,
  PortalMode,
  Quotation,
  QuotationStatus,
  SaasPlan,
  SaasPlanId,
  SaasTenant,
  WasteRecord,
} from "@/types/waste-platform";

interface PlatformState {
  businesses: Business[];
  leads: Lead[];
  customers: Customer[];
  quotations: Quotation[];
  activities: ActivityItem[];
  notifications: PlatformNotification[];
  routes: CollectionRoute[];
  saasPlans: SaasPlan[];
  saasTenants: SaasTenant[];
  portalMode: PortalMode;
  settings: PlatformSettings;
}

interface PlatformContextValue extends PlatformState {
  scanArea: (params: {
    district: string;
    radiusKm: number;
    categories: BusinessCategory[];
  }) => Promise<number>;
  saveBusinessAsLead: (businessId: string, contactName?: string) => Lead | null;
  createLead: (lead: Omit<Lead, "id" | "createdAt">) => Lead;
  updateLead: (leadId: string, patch: Partial<Lead>) => void;
  moveLeadStage: (leadId: string, stage: LeadStage) => void;
  addActivity: (activity: Omit<ActivityItem, "id" | "createdAt">) => void;
  convertLeadToCustomer: (leadId: string) => Customer | null;
  updateCustomer: (customerId: string, patch: Partial<Customer>) => void;
  addCustomerWasteRecord: (customerId: string, record: Omit<WasteRecord, "id">) => void;
  createQuotation: (quotation: Omit<Quotation, "id" | "quoteNumber" | "createdAt">) => Quotation;
  updateQuotationStatus: (quotationId: string, status: QuotationStatus) => void;
  updateSettings: (patch: Partial<PlatformSettings>) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  advanceRouteProgress: (routeId: string) => void;
  setPortalMode: (mode: PortalMode) => void;
  updateTenantPlan: (tenantId: string, planId: SaasPlanId) => void;
  updateTenantStatus: (tenantId: string, status: SaasTenant["status"]) => void;
  createSaasTenant: (tenant: Omit<SaasTenant, "id" | "joinedAt">) => void;
  onboardCustomer: (input: {
    businessName: string;
    district: string;
    address: string;
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    monthlyWasteKg: number;
  }) => Customer;
  resetDemoData: () => void;
}

const STORAGE_KEY = "Green Intelligence_saas_v5";

const DEFAULT_STATE: PlatformState = {
  businesses: INITIAL_BUSINESSES,
  leads: INITIAL_LEADS,
  customers: INITIAL_CUSTOMERS,
  quotations: INITIAL_QUOTATIONS,
  activities: INITIAL_ACTIVITIES,
  notifications: INITIAL_NOTIFICATIONS,
  routes: INITIAL_ROUTES,
  saasPlans: SAAS_PLANS,
  saasTenants: INITIAL_SAAS_TENANTS,
  portalMode: "client",
  settings: DEFAULT_SETTINGS,
};

const PlatformContext = createContext<PlatformContextValue | null>(null);

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PlatformState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PlatformState>;
        setState({
          businesses: parsed.businesses ?? DEFAULT_STATE.businesses,
          leads: parsed.leads ?? DEFAULT_STATE.leads,
          customers: parsed.customers ?? DEFAULT_STATE.customers,
          quotations: parsed.quotations ?? DEFAULT_STATE.quotations,
          activities: parsed.activities ?? DEFAULT_STATE.activities,
          notifications: parsed.notifications ?? DEFAULT_STATE.notifications,
          routes: parsed.routes ?? DEFAULT_STATE.routes,
          saasPlans: parsed.saasPlans ?? DEFAULT_STATE.saasPlans,
          saasTenants: (parsed.saasTenants ?? DEFAULT_STATE.saasTenants).map((t) => ({
            ...t,
            locationAddress: t.locationAddress ?? t.city ?? "Mombasa",
            monthlyWasteKg: t.monthlyWasteKg ?? 0,
          })),
          portalMode: parsed.portalMode ?? DEFAULT_STATE.portalMode,
          settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
        });
      }
    } catch {
      // Ignore storage errors and keep defaults
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  const scanArea: PlatformContextValue["scanArea"] = async ({ district, radiusKm, categories }) => {
    await new Promise((r) => setTimeout(r, 650));
    const existingIds = new Set(state.businesses.map((b) => b.id));
    const newlyFound = generateScannedBusinesses(
      existingIds,
      district,
      categories,
      state.settings.aiScoringWeights,
    ).filter((b) => b.distanceKm <= radiusKm);

    if (newlyFound.length === 0) {
      toast.info("Area scan complete", {
        description:
          "No additional unindexed businesses matched your radius and category filters in the demo registry.",
      });
      return 0;
    }

    setState((prev) => ({
      ...prev,
      businesses: [...newlyFound, ...prev.businesses],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: `Area Scan Found ${newlyFound.length} Business${newlyFound.length > 1 ? "es" : ""}`,
          description: `Discovered in ${district || "selected zone"} within ${radiusKm} km.`,
          createdAt: new Date().toISOString(),
          read: false,
          href: "/discovery",
          severity: "success",
        },
        ...prev.notifications,
      ],
    }));

    toast.success(`Scan complete: ${newlyFound.length} new businesses discovered`, {
      description: "Results added to the discovery list and intelligence pipeline.",
    });
    return newlyFound.length;
  };

  const saveBusinessAsLead: PlatformContextValue["saveBusinessAsLead"] = (
    businessId,
    contactName = "Facilities Manager",
  ) => {
    const existing = state.leads.find((l) => l.businessId === businessId);
    if (existing) {
      toast.info(`${existing.businessName} is already in your Lead Pipeline`);
      return existing;
    }
    const biz = state.businesses.find((b) => b.id === businessId);
    if (!biz) return null;

    const newLead: Lead = {
      id: `lead-${Date.now()}`,
      businessId: biz.id,
      businessName: biz.name,
      category: biz.category,
      contactName,
      contactEmail: biz.verifiedEmail ?? `contact@${biz.id}.example.ke`,
      contactPhone: biz.verifiedPhone ?? "+254 712 000 199",
      opportunityScore: biz.scoreBreakdown.totalScore,
      priority: biz.priority,
      estimatedWasteKgPerWeek: biz.estimatedWasteKgMid,
      estimatedMonthlyValueUsd: biz.estimatedMonthlyValueUsd,
      stage: "New",
      assignedCollector: state.settings.teamMembers[0] ?? "Amina Hassan",
      createdAt: new Date().toISOString(),
      nextFollowUpAt: new Date(Date.now() + 2 * 86400000).toISOString(),
      notes: `Saved from Business Discovery. AI recommended frequency: ${biz.recommendedFrequency}.`,
    };

    setState((prev) => ({
      ...prev,
      leads: [newLead, ...prev.leads],
      activities: [
        {
          id: `act-${Date.now()}`,
          leadId: newLead.id,
          businessId: biz.id,
          type: "Note",
          summary: `Added ${biz.name} to Lead Pipeline (Score ${biz.scoreBreakdown.totalScore}/100).`,
          createdAt: new Date().toISOString(),
          author: state.settings.teamMembers[0] ?? "Amina Hassan",
        },
        ...prev.activities,
      ],
    }));

    toast.success(`Saved ${biz.name} as a lead`);
    return newLead;
  };

  const createLead: PlatformContextValue["createLead"] = (leadInput) => {
    const newLead: Lead = {
      ...leadInput,
      id: `lead-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      leads: [newLead, ...prev.leads],
      activities: [
        {
          id: `act-${Date.now()}`,
          leadId: newLead.id,
          businessId: newLead.businessId,
          type: "Note",
          summary: `Created lead for ${newLead.businessName} (${newLead.stage}).`,
          createdAt: new Date().toISOString(),
          author: newLead.assignedCollector,
        },
        ...prev.activities,
      ],
    }));
    toast.success(`Lead created for ${newLead.businessName}`);
    return newLead;
  };

  const updateLead: PlatformContextValue["updateLead"] = (leadId, patch) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => (l.id === leadId ? { ...l, ...patch } : l)),
    }));
    toast.success("Lead updated");
  };

  const moveLeadStage: PlatformContextValue["moveLeadStage"] = (leadId, stage) => {
    const target = state.leads.find((l) => l.id === leadId);
    if (!target || target.stage === stage) return;

    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) =>
        l.id === leadId
          ? {
              ...l,
              stage,
              lastContactAt:
                stage === "Contacted" || stage === "Negotiation"
                  ? new Date().toISOString()
                  : l.lastContactAt,
            }
          : l,
      ),
      activities: [
        {
          id: `act-${Date.now()}`,
          leadId,
          businessId: target.businessId,
          type: "Stage Change",
          summary: `Moved ${target.businessName} from ${target.stage} to ${stage}.`,
          createdAt: new Date().toISOString(),
          author: target.assignedCollector,
        },
        ...prev.activities,
      ],
    }));
    toast.success(`${target.businessName} moved to ${stage}`);
  };

  const addActivity: PlatformContextValue["addActivity"] = (activityInput) => {
    const item: ActivityItem = {
      ...activityInput,
      id: `act-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      activities: [item, ...prev.activities],
      leads: activityInput.leadId
        ? prev.leads.map((l) =>
            l.id === activityInput.leadId ? { ...l, lastContactAt: new Date().toISOString() } : l,
          )
        : prev.leads,
    }));
    toast.success(`${activityInput.type} logged`);
  };

  const convertLeadToCustomer: PlatformContextValue["convertLeadToCustomer"] = (leadId) => {
    const lead = state.leads.find((l) => l.id === leadId);
    if (!lead) return null;
    const existing = state.customers.find((c) => c.businessId === lead.businessId);
    if (existing) {
      toast.info(`${lead.businessName} is already an active customer`);
      return existing;
    }
    const biz = state.businesses.find((b) => b.id === lead.businessId);
    const newCustomer: Customer = {
      id: `cust-${Date.now()}`,
      businessId: lead.businessId,
      leadId: lead.id,
      name: lead.businessName,
      category: lead.category,
      district: biz?.district ?? "Downtown Core",
      address: biz?.address ?? "Commercial District",
      contactName: lead.contactName,
      contactEmail: lead.contactEmail,
      contactPhone: lead.contactPhone,
      status: "Onboarding",
      accountManager: lead.assignedCollector,
      onboardedAt: new Date().toISOString(),
      retentionScore: 90,
      satisfactionScore: 4.8,
      agreement: {
        id: `agr-${Date.now()}`,
        planName: "Commercial Multi-Stream Plan",
        frequency: biz?.recommendedFrequency ?? "3x Weekly",
        streams: biz?.wasteComposition.map((w) => w.stream) ?? [
          "Organic waste",
          "Paper and cardboard",
          "General waste",
        ],
        monthlyFeeUsd: lead.estimatedMonthlyValueUsd,
        startDate: new Date().toISOString().slice(0, 10),
        renewalDate: new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10),
      },
      wasteRecords: [],
      notes: lead.notes,
    };

    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => (l.id === leadId ? { ...l, stage: "Converted" } : l)),
      customers: [newCustomer, ...prev.customers],
      activities: [
        {
          id: `act-${Date.now()}`,
          leadId,
          businessId: lead.businessId,
          customerId: newCustomer.id,
          type: "Stage Change",
          summary: `Converted ${lead.businessName} into an active customer.`,
          createdAt: new Date().toISOString(),
          author: lead.assignedCollector,
        },
        ...prev.activities,
      ],
    }));
    toast.success(`${lead.businessName} converted to Customer`);
    return newCustomer;
  };

  const updateCustomer: PlatformContextValue["updateCustomer"] = (customerId, patch) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => (c.id === customerId ? { ...c, ...patch } : c)),
    }));
    toast.success("Customer profile updated");
  };

  const addCustomerWasteRecord: PlatformContextValue["addCustomerWasteRecord"] = (
    customerId,
    record,
  ) => {
    const entry: WasteRecord = { ...record, id: `wr-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId ? { ...c, wasteRecords: [entry, ...c.wasteRecords] } : c,
      ),
    }));
    toast.success("Waste collection record logged");
  };

  const createQuotation: PlatformContextValue["createQuotation"] = (input) => {
    const nextNum = 101 + state.quotations.length;
    const qt: Quotation = {
      ...input,
      id: `qt-${Date.now()}`,
      quoteNumber: `QT-2026-${nextNum}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      quotations: [qt, ...prev.quotations],
      activities: [
        {
          id: `act-${Date.now()}`,
          businessId: qt.businessId,
          type: "Quotation",
          summary: `Created quotation ${qt.quoteNumber} for ${qt.businessName}.`,
          createdAt: new Date().toISOString(),
          author: state.settings.teamMembers[0] ?? "Amina Hassan",
        },
        ...prev.activities,
      ],
    }));
    toast.success(`Quotation ${qt.quoteNumber} saved`);
    return qt;
  };

  const updateQuotationStatus: PlatformContextValue["updateQuotationStatus"] = (
    quotationId,
    status,
  ) => {
    const target = state.quotations.find((q) => q.id === quotationId);
    setState((prev) => ({
      ...prev,
      quotations: prev.quotations.map((q) => (q.id === quotationId ? { ...q, status } : q)),
    }));
    if (target) {
      toast.success(`${target.quoteNumber} marked as ${status}`);
    }
  };

  const updateSettings: PlatformContextValue["updateSettings"] = (patch) => {
    setState((prev) => {
      const nextSettings = { ...prev.settings, ...patch };
      const recalculatedBusinesses = patch.aiScoringWeights
        ? prev.businesses.map((b) => {
            const scoreBreakdown = computeAIScore(
              {
                category: b.category,
                size: b.size,
                distanceKm: b.distanceKm,
                estimatedWasteKgMid: b.estimatedWasteKgMid,
                wasteComposition: b.wasteComposition,
              },
              nextSettings.aiScoringWeights,
            );
            return {
              ...b,
              scoreBreakdown,
              priority: getPriorityFromScore(scoreBreakdown.totalScore),
            };
          })
        : prev.businesses;

      return {
        ...prev,
        settings: nextSettings,
        businesses: recalculatedBusinesses,
      };
    });
    toast.success("Platform settings saved");
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const advanceRouteProgress = (routeId: string) => {
    setState((prev) => ({
      ...prev,
      routes: prev.routes.map((rt) => {
        if (rt.id !== routeId) return rt;
        const nextIdx = Math.min(rt.stops.length - 1, rt.currentSegmentIndex + 1);
        const allDone = rt.currentSegmentIndex >= rt.stops.length - 1;
        const updatedStops = rt.stops.map((s, idx) => {
          if (allDone || idx < nextIdx) return { ...s, status: "Completed" as const };
          if (idx === nextIdx) return { ...s, status: "En Route" as const };
          return { ...s, status: "Scheduled" as const };
        });
        const fromArea = updatedStops[Math.max(0, nextIdx - 1)]?.district ?? rt.fromArea;
        const toArea = updatedStops[nextIdx]?.district ?? rt.toArea;
        return {
          ...rt,
          status: allDone ? "Completed" : "In Transit",
          currentSegmentIndex: nextIdx,
          fromArea,
          toArea,
          progressPercent: allDone ? 100 : Math.round(((nextIdx + 0.5) / rt.stops.length) * 100),
          stops: updatedStops,
        };
      }),
    }));
    toast.success("Route movement updated");
  };

  const setPortalMode = (mode: PortalMode) => {
    setState((prev) => ({ ...prev, portalMode: mode }));
  };

  const updateTenantPlan: PlatformContextValue["updateTenantPlan"] = (tenantId, planId) => {
    setState((prev) => ({
      ...prev,
      saasTenants: prev.saasTenants.map((t) =>
        t.id === tenantId ? { ...t, planId, status: planId === "trial" ? "Trial" : "Active" } : t,
      ),
    }));
    toast.success("Client subscription tier updated");
  };

  const updateTenantStatus: PlatformContextValue["updateTenantStatus"] = (tenantId, status) => {
    setState((prev) => ({
      ...prev,
      saasTenants: prev.saasTenants.map((t) => (t.id === tenantId ? { ...t, status } : t)),
    }));
    toast.success(`Client status set to ${status}`);
  };

  const createSaasTenant: PlatformContextValue["createSaasTenant"] = (tenantInput) => {
    const newTenant: SaasTenant = {
      ...tenantInput,
      id: `ten-${Date.now()}`,
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      saasTenants: [newTenant, ...prev.saasTenants],
    }));
    toast.success(`Onboarded client: ${newTenant.companyName}`);
  };

  const onboardCustomer: PlatformContextValue["onboardCustomer"] = (input) => {
    const monthlyFeeKes = Math.max(25000, Math.round(input.monthlyWasteKg * 65));
    const newCust: Customer = {
      id: `cust-${Date.now()}`,
      businessId: `biz-${Date.now()}`,
      name: input.businessName,
      category: "Food & Beverage",
      district: input.district,
      address: input.address,
      contactName: input.contactName,
      contactEmail: input.contactEmail,
      contactPhone: input.contactPhone,
      status: "Onboarding",
      accountManager: state.settings.teamMembers[0] ?? "Amina Hassan",
      onboardedAt: new Date().toISOString(),
      retentionScore: 90,
      satisfactionScore: 4.8,
      agreement: {
        id: `agr-${Date.now()}`,
        planName: "Commercial Scheduled Collection",
        frequency: input.monthlyWasteKg >= 4000 ? "Daily" : "3x Weekly",
        streams: ["Organic waste", "Paper and cardboard", "Plastic", "General waste"],
        monthlyFeeUsd: monthlyFeeKes,
        startDate: new Date().toISOString().slice(0, 10),
        renewalDate: new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10),
      },
      wasteRecords: [
        {
          id: `wr-${Date.now()}`,
          date: new Date().toISOString().slice(0, 10),
          stream: "Organic waste",
          collectedKg: Math.round(input.monthlyWasteKg * 0.25),
          divertedToRecyclingKg: Math.round(input.monthlyWasteKg * 0.18),
          isVerifiedMeasurement: false,
        },
      ],
      notes: `Self-onboarded via Customer Sign-Up. Est. ${input.monthlyWasteKg.toLocaleString()} kg/month at ${input.address}, ${input.district}.`,
    };
    setState((prev) => ({
      ...prev,
      customers: [newCust, ...prev.customers],
    }));
    toast.success(`Welcome ${newCust.name}! Your Mombasa pickup profile is active.`);
    return newCust;
  };

  const resetDemoData = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
    toast.success("Demonstration dataset restored to defaults");
  };

  return (
    <PlatformContext.Provider
      value={{
        ...state,
        scanArea,
        saveBusinessAsLead,
        createLead,
        updateLead,
        moveLeadStage,
        addActivity,
        convertLeadToCustomer,
        updateCustomer,
        addCustomerWasteRecord,
        createQuotation,
        updateQuotationStatus,
        updateSettings,
        markAllNotificationsRead,
        markNotificationRead,
        advanceRouteProgress,
        setPortalMode,
        updateTenantPlan,
        updateTenantStatus,
        createSaasTenant,
        onboardCustomer,
        resetDemoData,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error("usePlatform must be used within PlatformProvider");
  }
  return ctx;
}
