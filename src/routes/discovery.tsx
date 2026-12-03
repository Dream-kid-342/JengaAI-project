import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ArrowUpDown,
  Building2,
  Compass,
  FilterX,
  Loader2,
  MapPin,
  Search,
  UserPlus,
} from "lucide-react";
import { DiscoveryMap } from "@/components/discovery/DiscoveryMap";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { BUSINESS_CATEGORIES, WASTE_STREAMS } from "@/lib/analytics-engine";
import { usePlatform } from "@/store/platform-context";
import type { BusinessCategory, BusinessSize, WasteStream } from "@/types/waste-platform";

export const Route = createFileRoute("/discovery")({
  head: () => ({
    meta: [
      { title: "Business Discovery | GreenLedger" },
      {
        name: "description",
        content:
          "Geospatial commercial waste business discovery with interactive map, radius scanning, and lead capture.",
      },
    ],
  }),
  component: DiscoveryPage,
});

const DISTRICTS = [
  "All Districts",
  "Harbour District",
  "Downtown Core",
  "Mission Corridor",
  "South Industrial",
  "Civic West",
  "Financial Quarter",
];

function DiscoveryPage() {
  const { businesses, leads, settings, scanArea, saveBusinessAsLead } = usePlatform();

  const [locationQuery, setLocationQuery] = useState("All Districts");
  const [textQuery, setTextQuery] = useState("");
  const [radiusKm, setRadiusKm] = useState(settings.defaultRadiusKm);
  const [selectedCategories, setSelectedCategories] = useState<BusinessCategory[]>([]);
  const [selectedSize, setSelectedSize] = useState<"All" | BusinessSize>("All");
  const [selectedWaste, setSelectedWaste] = useState<"All" | WasteStream>("All");
  const [minScore, setMinScore] = useState(0);
  const [sortBy, setSortBy] = useState<"score" | "waste" | "distance">("score");
  const [page, setPage] = useState(1);
  const [scanning, setScanning] = useState(false);
  const [selectedBusinessId, setSelectedBusinessId] = useState<string | null>(
    businesses[0]?.id ?? null,
  );

  const savedBusinessIds = useMemo(() => new Set(leads.map((l) => l.businessId)), [leads]);

  const filteredBusinesses = useMemo(() => {
    const q = textQuery.trim().toLowerCase();
    const list = businesses.filter((b) => {
      if (locationQuery !== "All Districts" && b.district !== locationQuery) {
        return false;
      }
      if (b.distanceKm > radiusKm) return false;
      if (selectedCategories.length > 0 && !selectedCategories.includes(b.category)) {
        return false;
      }
      if (selectedSize !== "All" && b.size !== selectedSize) return false;
      if (selectedWaste !== "All" && !b.wasteComposition.some((w) => w.stream === selectedWaste)) {
        return false;
      }
      if (b.scoreBreakdown.totalScore < minScore) return false;
      if (
        q &&
        !b.name.toLowerCase().includes(q) &&
        !b.address.toLowerCase().includes(q) &&
        !b.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "score") return b.scoreBreakdown.totalScore - a.scoreBreakdown.totalScore;
      if (sortBy === "waste") return b.estimatedWasteKgMid - a.estimatedWasteKgMid;
      return a.distanceKm - b.distanceKm;
    });
  }, [
    businesses,
    locationQuery,
    textQuery,
    radiusKm,
    selectedCategories,
    selectedSize,
    selectedWaste,
    minScore,
    sortBy,
  ]);

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filteredBusinesses.length / pageSize));
  const pagedBusinesses = filteredBusinesses.slice((page - 1) * pageSize, page * pageSize);

  const handleScan = async () => {
    setScanning(true);
    try {
      await scanArea({
        district: locationQuery,
        radiusKm,
        categories: selectedCategories,
      });
    } finally {
      setScanning(false);
    }
  };

  const toggleCategory = (cat: BusinessCategory) => {
    setPage(1);
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  };

  const resetFilters = () => {
    setLocationQuery("All Districts");
    setTextQuery("");
    setRadiusKm(12);
    setSelectedCategories([]);
    setSelectedSize("All");
    setSelectedWaste("All");
    setMinScore(0);
    setPage(1);
  };

  return (
    <AppShell
      title="Business Discovery"
      subtitle="Geospatial business prospecting, AI opportunity scoring, and simulated area scanning."
      actions={
        <Button onClick={handleScan} disabled={scanning} className="h-9 gap-2">
          {scanning ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Compass className="h-4 w-4" />
          )}
          {scanning ? "Scanning Area..." : "Scan Area"}
        </Button>
      }
    >
      <div className="grid gap-4 xl:grid-cols-12">
        {/* Left Panel: Search & Filters */}
        <Card className="xl:col-span-3 shadow-xs">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold">Discovery Filters</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs text-muted-foreground"
                onClick={resetFilters}
              >
                <FilterX className="mr-1 h-3.5 w-3.5" />
                Reset
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Search Keyword</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  value={textQuery}
                  onChange={(e) => {
                    setTextQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Name or street..."
                  className="h-8 pl-8 text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Location / District</Label>
              <Select
                value={locationQuery}
                onValueChange={(v) => {
                  setLocationQuery(v);
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DISTRICTS.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <Label className="text-xs">Search Radius</Label>
                <span className="font-medium text-primary">{radiusKm} km</span>
              </div>
              <Slider
                value={[radiusKm]}
                min={1}
                max={15}
                step={1}
                onValueChange={([v]) => {
                  setRadiusKm(v);
                  setPage(1);
                }}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <Label className="text-xs">Min. Opportunity Score</Label>
                <span className="font-medium text-primary">{minScore}+</span>
              </div>
              <Slider
                value={[minScore]}
                min={0}
                max={90}
                step={5}
                onValueChange={([v]) => {
                  setMinScore(v);
                  setPage(1);
                }}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Business Size</Label>
              <Select
                value={selectedSize}
                onValueChange={(v) => {
                  setSelectedSize(v as "All" | BusinessSize);
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Sizes</SelectItem>
                  <SelectItem value="Small (1-19)">Small (1-19)</SelectItem>
                  <SelectItem value="Medium (20-99)">Medium (20-99)</SelectItem>
                  <SelectItem value="Large (100+)">Large (100+)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Estimated Waste Stream</Label>
              <Select
                value={selectedWaste}
                onValueChange={(v) => {
                  setSelectedWaste(v as "All" | WasteStream);
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Waste Streams</SelectItem>
                  {WASTE_STREAMS.map((w) => (
                    <SelectItem key={w} value={w}>
                      {w}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs">Business Categories</Label>
              <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
                {BUSINESS_CATEGORIES.map((cat) => (
                  <label
                    key={cat}
                    className="flex items-center gap-2 text-xs text-foreground cursor-pointer"
                  >
                    <Checkbox
                      checked={selectedCategories.includes(cat)}
                      onCheckedChange={() => toggleCategory(cat)}
                    />
                    <span className="truncate">{cat}</span>
                  </label>
                ))}
              </div>
            </div>

            <Button onClick={handleScan} disabled={scanning} className="w-full h-9 text-xs gap-1.5">
              {scanning ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Compass className="h-3.5 w-3.5" />
              )}
              {scanning ? "Scanning..." : "Scan Selected Area"}
            </Button>
          </CardContent>
        </Card>

        {/* Center Panel: Interactive Map */}
        <div className="xl:col-span-5 space-y-3">
          <DiscoveryMap
            businesses={filteredBusinesses}
            selectedBusinessId={selectedBusinessId}
            onSelectBusiness={setSelectedBusinessId}
            onSaveLead={(id) => saveBusinessAsLead(id)}
            savedBusinessIds={savedBusinessIds}
            depotLat={settings.depotLatitude}
            depotLng={settings.depotLongitude}
            depotName={settings.depotName}
            radiusKm={radiusKm}
          />
          <p className="text-[11px] text-muted-foreground">
            Showing {filteredBusinesses.length} of {businesses.length} businesses within {radiusKm}{" "}
            km of {settings.depotName}. Waste quantities are model-generated estimates, not verified
            weighbridge measurements.
          </p>
        </div>

        {/* Right Panel: Business Results */}
        <Card className="xl:col-span-4 shadow-xs flex flex-col">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-sm font-semibold">
                Discovered Businesses ({filteredBusinesses.length})
              </CardTitle>
              <Select
                value={sortBy}
                onValueChange={(v) => setSortBy(v as "score" | "waste" | "distance")}
              >
                <SelectTrigger className="h-7 w-[130px] text-xs">
                  <ArrowUpDown className="mr-1 h-3 w-3" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="score">Highest Score</SelectItem>
                  <SelectItem value="waste">Waste Volume</SelectItem>
                  <SelectItem value="distance">Nearest Depot</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-between gap-3">
            {pagedBusinesses.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center rounded-md border border-dashed border-border p-8 text-center">
                <Building2 className="h-8 w-8 text-muted-foreground/60" />
                <p className="mt-2 text-sm font-medium">No businesses match filters</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Try widening your search radius or resetting category filters.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3 h-8 text-xs"
                  onClick={resetFilters}
                >
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {pagedBusinesses.map((biz) => {
                  const isSaved = savedBusinessIds.has(biz.id);
                  const isSelected = biz.id === selectedBusinessId;
                  return (
                    <div
                      key={biz.id}
                      onClick={() => setSelectedBusinessId(biz.id)}
                      className={`cursor-pointer rounded-md border p-3 transition-colors ${
                        isSelected
                          ? "border-primary bg-secondary/40"
                          : "border-border hover:bg-muted/40"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{biz.name}</p>
                          <p className="truncate text-xs text-muted-foreground">
                            {biz.category} · {biz.district}
                          </p>
                        </div>
                        <Badge
                          variant={
                            biz.priority === "High"
                              ? "default"
                              : biz.priority === "Medium"
                                ? "secondary"
                                : "outline"
                          }
                          className="shrink-0 text-[11px]"
                        >
                          {biz.scoreBreakdown.totalScore}/100
                        </Badge>
                      </div>

                      <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {biz.distanceKm} km
                        </span>
                        <span>
                          Est. {biz.estimatedWasteKgMin}–{biz.estimatedWasteKgMax} kg/wk
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center gap-2">
                        <Button
                          asChild
                          size="sm"
                          variant="outline"
                          className="h-7 flex-1 text-xs"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Link to="/intelligence/$businessId" params={{ businessId: biz.id }}>
                            View Profile
                          </Link>
                        </Button>
                        <Button
                          size="sm"
                          className="h-7 flex-1 text-xs"
                          disabled={isSaved}
                          onClick={(e) => {
                            e.stopPropagation();
                            saveBusinessAsLead(biz.id);
                          }}
                        >
                          <UserPlus className="mr-1 h-3 w-3" />
                          {isSaved ? "Lead Saved" : "Save Lead"}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
                <span className="text-muted-foreground">
                  Page {page} of {totalPages}
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 px-2.5 text-xs"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Prev
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 px-2.5 text-xs"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
