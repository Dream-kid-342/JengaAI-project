export type BusinessCategory =
  | "Hospitality & Hotels"
  | "Food & Beverage"
  | "Supermarkets & Retail"
  | "Manufacturing"
  | "Healthcare"
  | "Logistics & Warehousing"
  | "Corporate Offices"
  | "Education";

export type BusinessSize = "Small (1-19)" | "Medium (20-99)" | "Large (100+)";

export type WasteStream =
  "Organic waste" | "Plastic" | "Paper and cardboard" | "Glass" | "Metal" | "General waste";

export type CollectionFrequency = "Daily" | "3x Weekly" | "2x Weekly" | "Weekly" | "Bi-weekly";

export type LeadStage = "New" | "Qualified" | "Contacted" | "Negotiation" | "Converted" | "Lost";

export type LeadPriority = "High" | "Medium" | "Low";

export type QuotationStatus = "Draft" | "Sent" | "Accepted" | "Rejected" | "Expired";

export type CustomerStatus = "Active" | "Onboarding" | "At Risk" | "Paused";

export type PortalMode = "saas_admin" | "client" | "customer";

export type SaasPlanId = "trial" | "starter" | "pro" | "max";

export interface SaasPlan {
  id: SaasPlanId;
  name: string;
  priceKes: number;
  billingLabel: string;
  maxDiscoveredBusinesses: number | "Unlimited";
  maxFleetRoutes: number | "Unlimited";
  aiScoringIncluded: boolean;
  customPdfWatermark: boolean;
  description: string;
}

export interface SaasTenant {
  id: string;
  companyName: string;
  city: string;
  locationAddress: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  monthlyWasteKg: number;
  planId: SaasPlanId;
  status: "Active" | "Trial" | "Past Due" | "Suspended";
  trialEndsAt?: string;
  activeCustomersCount: number;
  activeRoutesCount: number;
  joinedAt: string;
}

export type RouteStopStatus = "Completed" | "En Route" | "Scheduled";

export interface RouteStop {
  id: string;
  order: number;
  customerId?: string;
  locationName: string;
  district: string;
  latitude: number;
  longitude: number;
  etaTime: string;
  status: RouteStopStatus;
  estimatedKg: number;
}

export interface CollectionRoute {
  id: string;
  code: string;
  name: string;
  vehiclePlate: string;
  driverName: string;
  status: "In Transit" | "Scheduled" | "Completed";
  fromArea: string;
  toArea: string;
  currentSegmentIndex: number; // index of the stop currently En Route
  progressPercent: number;
  stops: RouteStop[];
}

export interface AIScoreBreakdown {
  businessTypeScore: number; // 0-100, weight 25%
  businessSizeScore: number; // 0-100, weight 15%
  wasteCompatibilityScore: number; // 0-100, weight 30%
  distanceScore: number; // 0-100, weight 15%
  collectionPotentialScore: number; // 0-100, weight 15%
  totalScore: number; // weighted 0-100
  rationale: string;
  assumptions: string[];
}

export interface WasteCompositionEstimate {
  stream: WasteStream;
  percentage: number;
  estimatedKgPerWeek: number;
  recyclable: boolean;
}

export interface Business {
  id: string;
  name: string;
  category: BusinessCategory;
  size: BusinessSize;
  address: string;
  district: string;
  latitude: number;
  longitude: number;
  distanceKm: number;
  // Verified public info
  verifiedPhone?: string;
  verifiedEmail?: string;
  verifiedWebsite?: string;
  verifiedHours?: string;
  dataSourceLabel: string;
  discoveredAt: string; // ISO date
  // AI-generated estimates (always clearly labeled as estimates)
  estimatedWasteKgMin: number;
  estimatedWasteKgMax: number;
  estimatedWasteKgMid: number;
  wasteComposition: WasteCompositionEstimate[];
  recommendedFrequency: CollectionFrequency;
  suggestedApproach: string;
  aiInsights: string[];
  estimatedMonthlyValueUsd: number;
  scoreBreakdown: AIScoreBreakdown;
  priority: LeadPriority;
}

export interface ActivityItem {
  id: string;
  leadId?: string;
  businessId: string;
  customerId?: string;
  type: "Note" | "Call" | "Email" | "Site Visit" | "Stage Change" | "Quotation";
  summary: string;
  createdAt: string;
  author: string;
}

export interface Lead {
  id: string;
  businessId: string;
  businessName: string;
  category: BusinessCategory;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  opportunityScore: number;
  priority: LeadPriority;
  estimatedWasteKgPerWeek: number;
  estimatedMonthlyValueUsd: number;
  stage: LeadStage;
  assignedCollector: string;
  lastContactAt?: string;
  nextFollowUpAt?: string;
  createdAt: string;
  notes: string;
}

export interface CollectionAgreement {
  id: string;
  planName: string;
  frequency: CollectionFrequency;
  streams: WasteStream[];
  monthlyFeeUsd: number;
  startDate: string;
  renewalDate: string;
}

export interface WasteRecord {
  id: string;
  date: string;
  stream: WasteStream;
  collectedKg: number;
  divertedToRecyclingKg: number;
  isVerifiedMeasurement: boolean;
}

export interface Customer {
  id: string;
  businessId: string;
  leadId?: string;
  name: string;
  category: BusinessCategory;
  district: string;
  address: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  status: CustomerStatus;
  accountManager: string;
  onboardedAt: string;
  retentionScore: number; // 0-100
  satisfactionScore: number; // 0-5
  agreement: CollectionAgreement;
  wasteRecords: WasteRecord[];
  notes: string;
}

export interface QuotationLineItem {
  id: string;
  serviceName: string;
  stream: WasteStream;
  frequency: CollectionFrequency;
  estimatedKgPerMonth: number;
  unitPriceUsd: number;
  quantity: number;
}

export interface Quotation {
  id: string;
  quoteNumber: string;
  businessId: string;
  businessName: string;
  contactName: string;
  contactEmail: string;
  status: QuotationStatus;
  validUntil: string;
  createdAt: string;
  discountPercent: number;
  lineItems: QuotationLineItem[];
  notes: string;
}

export interface PlatformNotification {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  read: boolean;
  href: string;
  severity: "info" | "warning" | "success";
}

export interface PlatformSettings {
  companyName: string;
  depotName: string;
  depotAddress: string;
  depotLatitude: number;
  depotLongitude: number;
  defaultRadiusKm: number;
  currency: "KES" | "USD" | "EUR";
  teamMembers: string[];
  aiScoringWeights: {
    businessType: number;
    businessSize: number;
    wasteCompatibility: number;
    distance: number;
    collectionPotential: number;
  };
  notificationsEnabled: boolean;
  demoModeBannerVisible: boolean;
}
