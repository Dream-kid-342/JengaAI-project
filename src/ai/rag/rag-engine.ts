import { formatCurrency } from "@/lib/analytics-engine";
import type {
  Business,
  CollectionRoute,
  Customer,
  Lead,
  PlatformSettings,
  Quotation,
  SaasPlan,
  SaasTenant,
} from "@/types/waste-platform";

export interface RagDocument {
  id: string;
  kind:
    "Website" | "Route" | "Business" | "Lead" | "Customer" | "Quotation" | "SaaS Plan" | "Client";
  title: string;
  text: string;
}

export interface RagSearchResult {
  doc: RagDocument;
  score: number;
}

export interface KnowledgeBaseInput {
  businesses: Business[];
  routes: CollectionRoute[];
  leads: Lead[];
  customers: Customer[];
  quotations: Quotation[];
  saasPlans: SaasPlan[];
  saasTenants: SaasTenant[];
  settings: PlatformSettings;
}

const STOPWORDS = new Set([
  "the",
  "is",
  "at",
  "which",
  "on",
  "a",
  "an",
  "and",
  "or",
  "of",
  "to",
  "in",
  "for",
  "with",
  "about",
  "what",
  "where",
  "who",
  "how",
  "are",
  "can",
  "you",
  "me",
  "tell",
  "show",
  "give",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

export function buildPlatformKnowledgeBase(input: KnowledgeBaseInput): RagDocument[] {
  const docs: RagDocument[] = [];
  const currency = input.settings.currency;

  docs.push({
    id: "rag-website-overview",
    kind: "Website",
    title: "Green Intelligence Mombasa SaaS Platform Overview",
    text: `Green Intelligence Mombasa is a 3-tier B2B Waste Intelligence SaaS priced in KES. Tier 1: SaaS Platform Admin (/saas-admin) manages 4 plans (1 Month Free Trial, Starter Tier KES 15,000/mo, Pro Tier KES 45,000/mo, Max Tier KES 95,000/mo) and subscribing waste-company clients. Tier 2: Waste Collector Clients (/dashboard, /discovery, /leads, /collection-routes, /customers, /quotations, /ai, /reports, /settings) discover Mombasa businesses across Nyali, Changamwe, Mombasa CBD, Bamburi, Kisauni, and Likoni, score leads 0-100, track fleet routes, and export watermarked PDF receipts. Tier 3: End-Business Customers (/customer) track their waste material streams (Organic, Paper & cardboard, Plastic, Glass, Metal, General) and download official PDF service receipts. Sign In & Sign Up onboarding is at /login, and the SaaS Home Page is at /.`,
  });

  for (const rt of input.routes) {
    const stopsText = rt.stops
      .map(
        (s) =>
          `Stop ${s.order}: ${s.locationName} (${s.district}) - ${s.status} at ${s.etaTime}, est. ${s.estimatedKg} kg`,
      )
      .join("; ");
    docs.push({
      id: `rag-${rt.id}`,
      kind: "Route",
      title: `Route ${rt.code}: ${rt.name}`,
      text: `Collection route ${rt.code} (${rt.name}), vehicle ${rt.vehiclePlate}, driver ${rt.driverName}, status ${rt.status}, moving from ${rt.fromArea} to ${rt.toArea}, progress ${rt.progressPercent}%. Stops: ${stopsText}.`,
    });
  }

  for (const b of input.businesses) {
    const streams = b.wasteComposition
      .map((w) => `${w.stream} ${w.percentage}% (${w.estimatedKgPerWeek} kg/wk)`)
      .join(", ");
    docs.push({
      id: `rag-${b.id}`,
      kind: "Business",
      title: `${b.name} (${b.district})`,
      text: `Business ${b.name} in ${b.district} (${b.address}), category ${b.category}, size ${b.size}, distance ${b.distanceKm} km from ${input.settings.depotName}. AI Score ${b.scoreBreakdown.totalScore}/100 (${b.priority} priority). Est. weekly waste ${b.estimatedWasteKgMin}-${b.estimatedWasteKgMax} kg/wk (mid ${b.estimatedWasteKgMid} kg/wk). Streams: ${streams}. Recommended frequency: ${b.recommendedFrequency}. Est. monthly value: ${formatCurrency(b.estimatedMonthlyValueUsd, currency)}.`,
    });
  }

  for (const l of input.leads) {
    const biz = input.businesses.find((b) => b.id === l.businessId);
    const wasteSplit = biz
      ? biz.wasteComposition
          .map((w) => `${w.stream} ${w.percentage}% (${w.estimatedKgPerWeek} kg/wk)`)
          .join(", ")
      : "Mixed commercial waste";
    const monthlyKg = Math.round(l.estimatedWasteKgPerWeek * 4.3);
    const freq = biz?.recommendedFrequency ?? "3x Weekly";
    docs.push({
      id: `rag-${l.id}`,
      kind: "Lead",
      title: `Lead: ${l.businessName} (${l.stage})`,
      text: `Lead for ${l.businessName} (${biz?.district ?? "Mombasa"}), stage ${l.stage}, priority ${l.priority}, score ${l.opportunityScore}/100, contact ${l.contactName} (${l.contactPhone}). Waste types offered: ${wasteSplit}. Est. weight: ${l.estimatedWasteKgPerWeek} kg/wk (~${monthlyKg.toLocaleString()} kg/month). Recommended frequency: ${freq}. Est. monthly cost/value: ${formatCurrency(l.estimatedMonthlyValueUsd, currency)}/mo. Notes: ${l.notes}`,
    });
  }

  for (const c of input.customers) {
    const totalCollected = c.wasteRecords.reduce((s, r) => s + r.collectedKg, 0);
    const totalDiverted = c.wasteRecords.reduce((s, r) => s + r.divertedToRecyclingKg, 0);
    docs.push({
      id: `rag-${c.id}`,
      kind: "Customer",
      title: `Customer: ${c.name}`,
      text: `Customer ${c.name} in ${c.district} (${c.address}), plan ${c.agreement.planName} (${c.agreement.frequency}), monthly fee ${formatCurrency(c.agreement.monthlyFeeUsd, currency)}, status ${c.status}, retention ${c.retentionScore}%. Verified records: ${totalCollected} kg collected, ${totalDiverted} kg diverted.`,
    });
  }

  for (const q of input.quotations) {
    const subtotal = q.lineItems.reduce((s, li) => s + li.unitPriceUsd * li.quantity, 0);
    const total = subtotal * (1 - q.discountPercent / 100);
    docs.push({
      id: `rag-${q.id}`,
      kind: "Quotation",
      title: `${q.quoteNumber}: ${q.businessName}`,
      text: `Quotation ${q.quoteNumber} for ${q.businessName}, status ${q.status}, total ${formatCurrency(total, currency)}/mo (discount ${q.discountPercent}%), valid until ${q.validUntil}.`,
    });
  }

  for (const p of input.saasPlans) {
    docs.push({
      id: `rag-plan-${p.id}`,
      kind: "SaaS Plan",
      title: `Plan: ${p.name}`,
      text: `Green Intelligence SaaS Plan ${p.name}: ${p.billingLabel}, up to ${p.maxDiscoveredBusinesses} businesses, ${p.maxFleetRoutes} fleet routes. ${p.description}`,
    });
  }

  for (const t of input.saasTenants) {
    docs.push({
      id: `rag-${t.id}`,
      kind: "Client",
      title: `SaaS Client: ${t.companyName}`,
      text: `Subscribing waste company ${t.companyName} in ${t.city} (${t.locationAddress}), contact ${t.contactName} (${t.contactPhone}), monthly waste ${t.monthlyWasteKg.toLocaleString()} kg/mo, plan ${t.planId}, status ${t.status}.`,
    });
  }

  return docs;
}

export function retrieveRelevantDocs(
  query: string,
  docs: RagDocument[],
  topK: number = 5,
): RagSearchResult[] {
  const qTokens = tokenize(query);
  const lowerQuery = query.toLowerCase();

  const scored = docs.map((doc) => {
    const haystack = `${doc.kind} ${doc.title} ${doc.text}`.toLowerCase();
    const docTokens = new Set(tokenize(haystack));
    let score = 0;

    const titleTokens = tokenize(doc.title);
    for (const qt of qTokens) {
      if (titleTokens.includes(qt)) {
        score += 3;
      }
      if (docTokens.has(qt)) {
        score += 2;
      } else if (haystack.includes(qt)) {
        score += 1;
      }
    }

    // Boost exact route/district/kind intent matches
    if (
      (lowerQuery.includes("website") ||
        lowerQuery.includes("app") ||
        lowerQuery.includes("page") ||
        lowerQuery.includes("how") ||
        lowerQuery.includes("green intelligence")) &&
      doc.kind === "Website"
    ) {
      score += 4;
    }
    if (
      (lowerQuery.includes("route") ||
        lowerQuery.includes("truck") ||
        lowerQuery.includes("moving") ||
        lowerQuery.includes("driver")) &&
      doc.kind === "Route"
    ) {
      score += 4;
    }
    if (
      lowerQuery.includes("plan") ||
      lowerQuery.includes("tier") ||
      lowerQuery.includes("trial")
    ) {
      if (doc.kind === "SaaS Plan") score += 4;
    }

    return { doc, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

export function generateLocalRagAnswer(query: string, results: RagSearchResult[]): string {
  if (results.length === 0) {
    return "No matching records found. Try asking about a Mombasa route (e.g. MSA-RT-01), business (e.g. Nyali Reef), or waste stream.";
  }

  const lower = query.toLowerCase();
  const primary = results[0].doc;
  const sentences = primary.text
    .split(". ")
    .map((s) => s.trim())
    .filter(Boolean);

  const wantsWasteOrCost =
    lower.includes("waste") ||
    lower.includes("produce") ||
    lower.includes("material") ||
    lower.includes("stream") ||
    lower.includes("weight") ||
    lower.includes("kg") ||
    lower.includes("cost") ||
    lower.includes("price") ||
    lower.includes("kes");

  if (wantsWasteOrCost) {
    const matched = sentences.filter((s) => {
      const sl = s.toLowerCase();
      return (
        sl.includes("streams:") ||
        sl.includes("waste types") ||
        sl.includes("est. weekly waste") ||
        sl.includes("est. weight") ||
        sl.includes("frequency") ||
        sl.includes("monthly value") ||
        sl.includes("monthly cost")
      );
    });
    if (matched.length > 0) {
      return `${primary.title}:\n• ${matched.join("\n• ")}`;
    }
  }

  // Otherwise return the top record's key sentences concisely (up to 3 sentences)
  return `${primary.title}:\n• ${sentences.slice(0, 3).join("\n• ")}`;
}

export async function askGeminiWithRag(params: {
  apiKey: string;
  query: string;
  retrieved: RagSearchResult[];
}): Promise<string> {
  const contextBlock = params.retrieved
    .map((r, i) => `[${i + 1}] (${r.doc.kind}) ${r.doc.title}: ${r.doc.text}`)
    .join("\n");

  const systemInstruction = `You are the Green Intelligence Mombasa Waste Intelligence AI Assistant.
Answer the user's question concisely using ONLY the retrieved context below.
If the context does not contain enough information, state clearly what is missing. Never invent numbers or routes.
Always distinguish estimated waste quantities from verified weighbridge measurements.

RETRIEVED CONTEXT:
${contextBlock}`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(params.apiKey.trim())}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: `${systemInstruction}\n\nUSER QUESTION: ${params.query}` }],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 450,
        thinkingConfig: { thinkingBudget: 0 },
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errText.slice(0, 180)}`);
  }

  const data = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const answer = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!answer) {
    throw new Error("Gemini API returned an empty response.");
  }
  return answer;
}

export function exportTrainingJsonl(input: KnowledgeBaseInput) {
  const docs = buildPlatformKnowledgeBase(input);
  const lines = docs.map((d) =>
    JSON.stringify({
      messages: [
        {
          role: "system",
          content: "You are Green Intelligence Mombasa Waste Intelligence Assistant.",
        },
        {
          role: "user",
          content: `Give details about ${d.kind}: ${d.title}`,
        },
        {
          role: "assistant",
          content: d.text,
        },
      ],
    }),
  );

  const blob = new Blob([lines.join("\n")], {
    type: "application/jsonl;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "Green Intelligence-mombasa-rag-training.jsonl";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
