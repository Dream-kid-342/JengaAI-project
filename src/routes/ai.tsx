import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Bot, Info, Send, Sparkles, TrendingUp, UserPlus } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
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
import { usePlatform } from "@/store/platform-context";

export const Route = createFileRoute("/ai")({
  head: () => ({
    meta: [
      { title: "AI Intelligence Centre | GreenLedger" },
      {
        name: "description",
        content:
          "Explainable AI lead scoring, waste stream predictions, ranked recommendations, and data-grounded assistant.",
      },
    ],
  }),
  component: AIIntelligencePage,
});

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

function AIIntelligencePage() {
  const { businesses, leads, customers, settings, saveBusinessAsLead } = usePlatform();
  const [selectedBizId, setSelectedBizId] = useState(businesses[0]?.id ?? "");
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hello! I am the GreenLedger Intelligence Assistant. Ask me about top-scoring leads, organic/cardboard opportunities, district waste potential, or pipeline status. All answers are derived strictly from your current dataset.",
    },
  ]);

  const selectedBiz = businesses.find((b) => b.id === selectedBizId) ?? businesses[0];

  const savedIds = useMemo(() => new Set(leads.map((l) => l.businessId)), [leads]);

  const rankedRecommendations = useMemo(
    () =>
      [...businesses]
        .sort((a, b) => b.scoreBreakdown.totalScore - a.scoreBreakdown.totalScore)
        .slice(0, 5),
    [businesses],
  );

  const answerQuestion = (query: string): string => {
    const q = query.toLowerCase();
    const totalWeeklyTons = (
      businesses.reduce((s, b) => s + b.estimatedWasteKgMid, 0) / 1000
    ).toFixed(1);

    if (q.includes("top") || q.includes("best") || q.includes("recommend")) {
      const top3 = rankedRecommendations
        .slice(0, 3)
        .map(
          (b, i) =>
            `${i + 1}. ${b.name} (Score ${b.scoreBreakdown.totalScore}/100, ~${b.estimatedWasteKgMid} kg/wk, ${b.distanceKm} km)`,
        )
        .join(" | ");
      return `Top 3 recommended opportunities based on weighted AI scoring: ${top3}. Note: Waste volumes are category/size model estimates.`;
    }

    if (q.includes("organic") || q.includes("food")) {
      const org = [...businesses]
        .filter((b) =>
          b.wasteComposition.some((w) => w.stream === "Organic waste" && w.percentage >= 35),
        )
        .slice(0, 4);
      return `Found ${org.length} high-organic businesses (>=35% estimated share): ${org.map((b) => `${b.name} (${b.wasteComposition.find((w) => w.stream === "Organic waste")?.percentage}%)`).join(", ")}.`;
    }

    if (q.includes("lead") || q.includes("pipeline") || q.includes("convert")) {
      const neg = leads.filter((l) => l.stage === "Negotiation").length;
      const high = leads.filter((l) => l.priority === "High").length;
      return `You currently have ${leads.length} leads in the pipeline (${high} high-priority, ${neg} in Negotiation) and ${customers.length} converted customers. Total estimated weekly potential across ${businesses.length} businesses is ${totalWeeklyTons} metric tons.`;
    }

    if (q.includes("forecast") || q.includes("volume") || q.includes("total")) {
      return `Across ${businesses.length} indexed businesses, estimated weekly waste potential is ${totalWeeklyTons} metric tons (~${Math.round((Number(totalWeeklyTons) * 1000) / 7)} kg/day). These figures are demonstration estimates, not verified weighbridge totals.`;
    }

    return `Based on ${businesses.length} businesses, ${leads.length} leads, and ${customers.length} customers: the highest-scoring prospect is ${rankedRecommendations[0]?.name} (${rankedRecommendations[0]?.scoreBreakdown.totalScore}/100). Try asking about "top leads", "organic waste", "pipeline", or "total forecast".`;
  };

  const handleSend = () => {
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    const reply = answerQuestion(trimmed);
    setMessages((prev) => [
      ...prev,
      { role: "user", content: trimmed },
      { role: "assistant", content: reply },
    ]);
    setChatInput("");
  };

  return (
    <AppShell
      title="AI Intelligence Centre"
      subtitle="Transparent lead scoring, waste stream predictions, prioritized recommendations, and data-grounded Q&A."
      actions={
        <Button asChild variant="outline" size="sm" className="h-9">
          <Link to="/settings">Adjust Scoring Weights</Link>
        </Button>
      }
    >
      <div className="space-y-6">
        <div className="flex items-start gap-2.5 rounded-lg border border-primary/20 bg-secondary/50 px-4 py-3 text-xs">
          <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <p className="text-muted-foreground">
            <strong className="text-foreground">Model Transparency:</strong> Scores use configured
            weights (Type {settings.aiScoringWeights.businessType}%, Size{" "}
            {settings.aiScoringWeights.businessSize}%, Compatibility{" "}
            {settings.aiScoringWeights.wasteCompatibility}%, Distance{" "}
            {settings.aiScoringWeights.distance}%, Potential{" "}
            {settings.aiScoringWeights.collectionPotential}%). All waste volumes are estimates
            derived from sector benchmarks and are never presented as verified measurements.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* A & B: AI Lead Scoring + Waste Type Prediction */}
          <Card className="lg:col-span-7 shadow-xs">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base">AI Lead Scoring & Waste Prediction</CardTitle>
                  <CardDescription className="text-xs">
                    Select a business to inspect factor weights and predicted streams
                  </CardDescription>
                </div>
                <Select value={selectedBiz?.id} onValueChange={setSelectedBizId}>
                  <SelectTrigger className="h-8 w-[240px] text-xs">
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
              <CardContent className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-secondary/60 p-3.5">
                  <div>
                    <p className="text-sm font-semibold">{selectedBiz.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {selectedBiz.scoreBreakdown.rationale}
                    </p>
                  </div>
                  <Badge className="text-base px-3 py-1">
                    {selectedBiz.scoreBreakdown.totalScore} / 100
                  </Badge>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2.5">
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
                    <p className="text-xs font-semibold">Predicted Weekly Streams (Est. kg)</p>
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
                            width={105}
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

                {/* D. AI Business Insights */}
                <div className="rounded-md border border-border p-3 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-primary" />
                      Actionable Business Insights & Assumptions
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      Recommended: {selectedBiz.recommendedFrequency}
                    </span>
                  </div>
                  <p className="text-muted-foreground">
                    <strong>Approach:</strong> {selectedBiz.suggestedApproach}
                  </p>
                  <ul className="list-disc pl-4 text-[11px] text-muted-foreground space-y-0.5">
                    {selectedBiz.aiInsights.map((ins, i) => (
                      <li key={i}>{ins}</li>
                    ))}
                    {selectedBiz.scoreBreakdown.assumptions.map((a, i) => (
                      <li key={`a-${i}`} className="italic">
                        Assumption: {a}
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            )}
          </Card>

          {/* E. Conversational AI Assistant */}
          <Card className="lg:col-span-5 shadow-xs flex flex-col">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Bot className="h-4 w-4 text-primary" />
                AI Intelligence Assistant
              </CardTitle>
              <CardDescription className="text-xs">
                Query your discovered businesses, leads, and waste estimates
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-between gap-3">
              <div className="h-72 overflow-y-auto space-y-2.5 rounded-md border border-border bg-muted/30 p-3">
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-lg px-3 py-2 text-xs leading-relaxed ${
                        m.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-card border border-border text-foreground"
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    "Top recommended leads?",
                    "High organic waste businesses?",
                    "Pipeline conversion status?",
                  ].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => {
                        const reply = answerQuestion(prompt);
                        setMessages((prev) => [
                          ...prev,
                          { role: "user", content: prompt },
                          { role: "assistant", content: reply },
                        ]);
                      }}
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
                    onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    placeholder="Ask about leads, waste streams, or forecasts..."
                    className="h-9 text-xs"
                  />
                  <Button size="sm" className="h-9 px-3" onClick={handleSend}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* C. Lead Recommendations */}
        <Card className="shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              AI-Prioritized Lead Recommendations
            </CardTitle>
            <CardDescription className="text-xs">
              Highest-potential commercial prospects ranked by waste volume, compatibility, and
              depot proximity
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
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
                          {biz.scoreBreakdown.totalScore}
                        </Badge>
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {biz.category} · {biz.distanceKm} km
                      </p>
                      <p className="mt-2 text-xs font-medium">
                        Est. {biz.estimatedWasteKgMid.toLocaleString()} kg/wk
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        ~{formatCurrency(biz.estimatedMonthlyValueUsd, settings.currency)}/mo value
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
