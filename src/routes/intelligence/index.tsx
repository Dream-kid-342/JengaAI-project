import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowRight, Building2, MapPin, Search, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BUSINESS_CATEGORIES } from "@/lib/analytics-engine";
import { usePlatform } from "@/store/platform-context";
import type { BusinessCategory } from "@/types/waste-platform";

export const Route = createFileRoute("/intelligence/")({
  head: () => ({
    meta: [
      { title: "Business Intelligence Directory | Green Intelligence" },
      {
        name: "description",
        content:
          "Browse detailed commercial waste intelligence profiles, verified contact data, and AI opportunity scores.",
      },
    ],
  }),
  component: IntelligenceDirectoryPage,
});

function IntelligenceDirectoryPage() {
  const { businesses, leads } = usePlatform();
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"All" | BusinessCategory>("All");
  const [priorityFilter, setPriorityFilter] = useState<"All" | "High" | "Medium" | "Low">("All");

  const leadMap = useMemo(() => new Map(leads.map((l) => [l.businessId, l])), [leads]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return businesses
      .filter((b) => {
        if (categoryFilter !== "All" && b.category !== categoryFilter) return false;
        if (priorityFilter !== "All" && b.priority !== priorityFilter) return false;
        if (
          q &&
          !b.name.toLowerCase().includes(q) &&
          !b.district.toLowerCase().includes(q) &&
          !b.address.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.scoreBreakdown.totalScore - a.scoreBreakdown.totalScore);
  }, [businesses, query, categoryFilter, priorityFilter]);

  return (
    <AppShell
      title="Business Intelligence Profiles"
      subtitle="Inspect verified public business records alongside AI-estimated waste generation and scoring."
      actions={
        <Button asChild variant="outline" size="sm" className="h-9">
          <Link to="/discovery">Open Map Discovery</Link>
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search business, district, or street..."
              className="h-9 pl-8 text-sm bg-card"
            />
          </div>
          <Select
            value={categoryFilter}
            onValueChange={(v) => setCategoryFilter(v as "All" | BusinessCategory)}
          >
            <SelectTrigger className="h-9 w-[200px] bg-card text-xs">
              <SelectValue placeholder="Category" />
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
          <Select
            value={priorityFilter}
            onValueChange={(v) => setPriorityFilter(v as "All" | "High" | "Medium" | "Low")}
          >
            <SelectTrigger className="h-9 w-[160px] bg-card text-xs">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Priorities</SelectItem>
              <SelectItem value="High">High Priority</SelectItem>
              <SelectItem value="Medium">Medium Priority</SelectItem>
              <SelectItem value="Low">Low Priority</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((biz) => {
            const lead = leadMap.get(biz.id);
            const topStream = [...biz.wasteComposition].sort(
              (a, b) => b.percentage - a.percentage,
            )[0];
            return (
              <Card key={biz.id} className="shadow-xs flex flex-col justify-between">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <Building2 className="h-4 w-4 text-primary shrink-0" />
                        <h3 className="truncate text-sm font-semibold">{biz.name}</h3>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {biz.category} · {biz.size}
                      </p>
                    </div>
                    <Badge
                      variant={biz.priority === "High" ? "default" : "secondary"}
                      className="shrink-0"
                    >
                      {biz.scoreBreakdown.totalScore}/100
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      {biz.district} ({biz.distanceKm} km)
                    </span>
                    {lead ? (
                      <Badge variant="outline" className="text-[10px]">
                        Lead: {lead.stage}
                      </Badge>
                    ) : (
                      <span className="text-[11px]">Unassigned</span>
                    )}
                  </div>

                  <div className="rounded-md bg-muted/60 p-2.5 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Est. Weekly Output:</span>
                      <span className="font-medium">
                        {biz.estimatedWasteKgMin}–{biz.estimatedWasteKgMax} kg
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Primary Stream (Est.):</span>
                      <span className="font-medium">
                        {topStream?.stream} ({topStream?.percentage}%)
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Recommended Pickup:</span>
                      <span className="font-medium">{biz.recommendedFrequency}</span>
                    </div>
                  </div>

                  <Button asChild size="sm" className="w-full h-8 text-xs">
                    <Link to="/intelligence/$businessId" params={{ businessId: biz.id }}>
                      <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                      Open Intelligence Profile
                      <ArrowRight className="ml-auto h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
