import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bot,
  Database,
  Download,
  Info,
  Loader2,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserPlus,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency } from "@/lib/analytics-engine";
import {
  buildPlatformKnowledgeBase,
  exportTrainingJsonl,
  generateLocalRagAnswer,
  retrieveRelevantDocs,
  type RagSearchResult,
} from "@/ai";
import { askServerGeminiWithRag } from "@/ai/functions/gemini-rag";
import { usePlatform } from "@/store/platform-context";

export const Route = createFileRoute("/ai")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q : "",
  }),
  head: () => ({
    meta: [
      { title: "AI Intelligence & RAG | Green Intelligence" },
      {
        name: "description",
        content:
          "In-app RAG over Mombasa routes and waste data, Google Gemini Free API integration, and JSONL dataset export.",
      },
    ],
  }),
  component: AIIntelligencePage,
});

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  sources?: RagSearchResult[];
  mode?: "Gemini + RAG" | "Local RAG";
}

function AIIntelligencePage() {
  const { q: initialQuery } = Route.useSearch();
  const autoRanRef = useRef<string>("");
  const {
    businesses,
    leads,
    customers,
    quotations,
    routes,
    saasPlans,
    saasTenants,
    settings,
    saveBusinessAsLead,
  } = usePlatform();

  const [selectedBizId, setSelectedBizId] = useState(businesses[0]?.id ?? "");
  const [chatInput, setChatInput] = useState("");
  const [loadingReply, setLoadingReply] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hello! I am the Green Intelligence RAG Assistant. I index the entire website, Mombasa collection routes, businesses, leads, customers, quotations, and SaaS plans. Ask me about live truck routes (e.g. 'Where is route MSA-RT-01 moving?'), how the platform works, or waste streams.",
      mode: "Gemini + RAG",
    },
  ]);

  const knowledgeDocs = useMemo(
    () =>
      buildPlatformKnowledgeBase({
        businesses,
        routes,
        leads,
        customers,
        quotations,
        saasPlans,
        saasTenants,
        settings,
      }),
    [businesses, routes, leads, customers, quotations, saasPlans, saasTenants, settings],
  );

  const selectedBiz = businesses.find((b) => b.id === selectedBizId) ?? businesses[0];
  const savedIds = useMemo(() => new Set(leads.map((l) => l.businessId)), [leads]);

  const rankedRecommendations = useMemo(
    () =>
      [...businesses]
        .sort((a, b) => b.scoreBreakdown.totalScore - a.scoreBreakdown.totalScore)
        .slice(0, 4),
    [businesses],
  );

  const runRagQuery = async (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed || loadingReply) return;

    const retrieved = retrieveRelevantDocs(trimmed, knowledgeDocs, 5);
    const localDraft = generateLocalRagAnswer(trimmed, retrieved);
    const portfolioSummary = `Businesses: ${businesses.length}, Leads: ${leads.length}, Customers: ${customers.length}, Routes: ${routes.map((r) => `${r.code} (${r.fromArea} -> ${r.toArea})`).join(", ")}.`;
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setChatInput("");
    setLoadingReply(true);

    try {
      const res = await askServerGeminiWithRag({
        data: { query: trimmed, localDraft, retrieved, portfolioSummary },
      });
      if (res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: res.answer,
            sources: retrieved,
            mode: "Gemini + RAG",
          },
        ]);
      } else {
        toast.warning("Gemini API unavailable — using Local RAG", {
          description: res.reason,
        });
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: localDraft,
            sources: retrieved,
            mode: "Local RAG",
          },
        ]);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Server Gemini unavailable";
      toast.info("Using Local RAG fallback", { description: msg });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: localDraft,
          sources: retrieved,
          mode: "Local RAG",
        },
      ]);
    } finally {
      setLoadingReply(false);
    }
  };

  useEffect(() => {
    if (initialQuery && autoRanRef.current !== initialQuery) {
      autoRanRef.current = initialQuery;
      void runRagQuery(initialQuery);
    }
  });

  return (
    <AppShell
      title="AI Intelligence & RAG Centre"
      subtitle="In-browser RAG over Mombasa routes and waste data, optional Google Gemini Free API, and JSONL training export."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 text-xs"
            onClick={() =>
              exportTrainingJsonl({
                businesses,
                routes,
                leads,
                customers,
                quotations,
                saasPlans,
                saasTenants,
                settings,
              })
            }
          >
            <Download className="h-3.5 w-3.5" />
            Export Training Dataset (.jsonl)
          </Button>
          <Button asChild variant="outline" size="sm" className="h-9 text-xs">
            <Link to="/settings">Adjust Scoring Weights</Link>
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* RAG + Server .env Gemini Strip */}
        <Card className="shadow-xs border-primary/20 bg-secondary/20">
          <CardContent className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs">
            <div className="flex items-start gap-2.5">
              <Database className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-foreground">
                  Secure Server Gemini + Local RAG ({knowledgeDocs.length} indexed records)
                </p>
                <p className="text-muted-foreground">
                  Indexes the entire website, Mombasa routes, businesses, leads, customers,
                  quotations, and SaaS plans. Calls Google Gemini 2.0 Flash via a server function
                  using <code className="font-mono">GEMINI_API_KEY</code> from{" "}
                  <code className="font-mono">.env</code> (never exposed in browser code).
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Badge className="gap-1">
                <ShieldCheck className="h-3.5 w-3.5" />
                Server .env Secured
              </Badge>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Conversational RAG Assistant */}
          <Card className="lg:col-span-6 shadow-xs flex flex-col">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Bot className="h-4 w-4 text-primary" />
                Route &amp; Waste RAG Assistant
              </CardTitle>
              <CardDescription className="text-xs">
                Ask about live Mombasa truck routes, stops, ETAs, waste volumes, or leads
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-between gap-3">
              <div className="h-80 overflow-y-auto space-y-3 rounded-md border border-border bg-muted/30 p-3">
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[90%] rounded-lg px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap ${
                        m.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-card border border-border text-foreground"
                      }`}
                    >
                      {m.mode && m.role === "assistant" && (
                        <Badge variant="outline" className="mb-1.5 text-[10px]">
                          {m.mode}
                        </Badge>
                      )}
                      <p>{m.content}</p>
                      {m.sources && m.sources.length > 0 && (
                        <div className="mt-2 border-t border-border pt-1.5 flex flex-wrap gap-1">
                          {m.sources.slice(0, 2).map((s) => (
                            <Badge key={s.doc.id} variant="secondary" className="text-[10px]">
                              {s.doc.kind}: {s.doc.title}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {loadingReply && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Retrieving routes &amp; generating answer...
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    "Waste types, weight & KES cost for Nyali Reef?",
                    "Where is route MSA-RT-01 moving?",
                    "Which trucks are in Changamwe?",
                    "What are the SaaS plans?",
                  ].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => runRagQuery(prompt)}
                      className="rounded-full border border-border bg-card px-2.5 py-1 text-[11px] text-muted-foreground hover:bg-accent hover:text-foreground"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && runRagQuery(chatInput)}
                    placeholder="Ask about Mombasa routes, trucks, waste streams..."
                    className="h-9 text-xs"
                  />
                  <Button
                    size="sm"
                    className="h-9 px-3"
                    disabled={loadingReply}
                    onClick={() => runRagQuery(chatInput)}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* AI Lead Scoring & Waste Type Prediction */}
          <Card className="lg:col-span-6 shadow-xs">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base">
                    AI Lead Scoring &amp; Waste Prediction
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Select a Mombasa business to inspect factor weights &amp; streams
                  </CardDescription>
                </div>
                <Select value={selectedBiz?.id} onValueChange={setSelectedBizId}>
                  <SelectTrigger className="h-8 w-[220px] text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {businesses.map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.name} ({b.scoreBreakdown.totalScore})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            {selectedBiz && (
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between gap-3 rounded-md bg-secondary/60 p-3">
                  <div>
                    <p className="text-sm font-semibold">{selectedBiz.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {selectedBiz.scoreBreakdown.rationale}
                    </p>
                  </div>
                  <Badge className="text-sm px-2.5 py-0.5 shrink-0">
                    {selectedBiz.scoreBreakdown.totalScore} / 100
                  </Badge>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold">Scoring Factors</p>
                    {[
                      {
                        label: `Business Type (${settings.aiScoringWeights.businessType}%)`,
                        val: selectedBiz.scoreBreakdown.businessTypeScore,
                      },
                      {
                        label: `Business Size (${settings.aiScoringWeights.businessSize}%)`,
                        val: selectedBiz.scoreBreakdown.businessSizeScore,
                      },
                      {
                        label: `Waste Compatibility (${settings.aiScoringWeights.wasteCompatibility}%)`,
                        val: selectedBiz.scoreBreakdown.wasteCompatibilityScore,
                      },
                      {
                        label: `Distance (${settings.aiScoringWeights.distance}%)`,
                        val: selectedBiz.scoreBreakdown.distanceScore,
                      },
                      {
                        label: `Collection Potential (${settings.aiScoringWeights.collectionPotential}%)`,
                        val: selectedBiz.scoreBreakdown.collectionPotentialScore,
                      },
                    ].map((item) => (
                      <div key={item.label} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">{item.label}</span>
                          <span className="font-medium">{item.val}</span>
                        </div>
                        <Progress value={item.val} className="h-1.5" />
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold">Predicted Weekly Streams (kg)</p>
                    <div className="h-44">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={selectedBiz.wasteComposition}
                          layout="vertical"
                          margin={{ left: 8 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis type="number" tick={{ fontSize: 10 }} />
                          <YAxis
                            type="category"
                            dataKey="stream"
                            width={100}
                            tick={{ fontSize: 10 }}
                          />
                          <Tooltip />
                          <Bar
                            dataKey="estimatedKgPerWeek"
                            name="Est. kg/wk"
                            fill="#1b4d3e"
                            radius={[0, 4, 4, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-md border border-border p-2.5 text-[11px] text-muted-foreground">
                  <Info className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-foreground">Approach:</strong>{" "}
                    {selectedBiz.suggestedApproach} ({selectedBiz.recommendedFrequency})
                  </span>
                </div>
              </CardContent>
            )}
          </Card>
        </div>

        {/* AI-Prioritized Lead Recommendations */}
        <Card className="shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              AI-Prioritized Lead Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {rankedRecommendations.map((biz) => {
                const isSaved = savedIds.has(biz.id);
                return (
                  <div
                    key={biz.id}
                    className="rounded-md border border-border p-3 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold line-clamp-2">{biz.name}</p>
                        <Badge className="shrink-0 text-[10px]">
                          <Sparkles className="mr-1 h-3 w-3" />
                          {biz.scoreBreakdown.totalScore}
                        </Badge>
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {biz.district} · {biz.distanceKm} km
                      </p>
                      <p className="mt-2 text-xs font-medium">
                        Est. {biz.estimatedWasteKgMid.toLocaleString()} kg/wk
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        ~{formatCurrency(biz.estimatedMonthlyValueUsd, settings.currency)}/mo
                      </p>
                    </div>
                    <div className="flex gap-1.5">
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="h-7 flex-1 text-[11px]"
                      >
                        <Link to="/intelligence/$businessId" params={{ businessId: biz.id }}>
                          Inspect
                        </Link>
                      </Button>
                      <Button
                        size="sm"
                        className="h-7 flex-1 text-[11px]"
                        disabled={isSaved}
                        onClick={() => saveBusinessAsLead(biz.id)}
                      >
                        <UserPlus className="mr-1 h-3 w-3" />
                        {isSaved ? "Saved" : "Save"}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
