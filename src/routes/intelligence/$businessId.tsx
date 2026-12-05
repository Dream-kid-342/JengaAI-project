import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Globe,
  Info,
  Mail,
  MapPin,
  MessageSquarePlus,
  Phone,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency } from "@/lib/analytics-engine";
import { usePlatform } from "@/store/platform-context";
import type { ActivityItem } from "@/types/waste-platform";

export const Route = createFileRoute("/intelligence/$businessId")({
  head: () => ({
    meta: [
      { title: "Business Intelligence Profile | Green Intelligence" },
      {
        name: "description",
        content:
          "Detailed commercial waste profile distinguishing verified public records from AI-estimated waste potential.",
      },
    ],
  }),
  component: BusinessProfilePage,
});

const STREAM_COLORS = ["#1b4d3e", "#2e7d5b", "#5a9e78", "#8fc1a3", "#c49a3a", "#64748b"];

function BusinessProfilePage() {
  const { businessId } = Route.useParams();
  const { businesses, leads, activities, settings, saveBusinessAsLead, addActivity } =
    usePlatform();

  const business = businesses.find((b) => b.id === businessId);
  const existingLead = leads.find((l) => l.businessId === businessId);
  const bizActivities = useMemo(
    () => activities.filter((a) => a.businessId === businessId),
    [activities, businessId],
  );

  const [contactOpen, setContactOpen] = useState(false);
  const [contactType, setContactType] = useState<ActivityItem["type"]>("Call");
  const [contactSummary, setContactSummary] = useState("");
  const [contactAuthor, setContactAuthor] = useState(settings.teamMembers[0] ?? "Amina Hassan");

  if (!business) {
    return (
      <AppShell title="Business Not Found">
        <Card className="max-w-md">
          <CardContent className="p-6 space-y-3">
            <p className="text-sm text-muted-foreground">
              The requested business profile could not be located in the current directory.
            </p>
            <Button asChild size="sm">
              <Link to="/intelligence">Back to Directory</Link>
            </Button>
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  const handleLogContact = () => {
    if (!contactSummary.trim()) return;
    addActivity({
      businessId: business.id,
      leadId: existingLead?.id,
      type: contactType,
      summary: contactSummary.trim(),
      author: contactAuthor,
    });
    setContactSummary("");
    setContactOpen(false);
  };

  const scoreFactors = [
    {
      label: "Business Type (25%)",
      value: business.scoreBreakdown.businessTypeScore,
    },
    {
      label: "Business Size (15%)",
      value: business.scoreBreakdown.businessSizeScore,
    },
    {
      label: "Waste Compatibility (30%)",
      value: business.scoreBreakdown.wasteCompatibilityScore,
    },
    {
      label: "Distance Proximity (15%)",
      value: business.scoreBreakdown.distanceScore,
    },
    {
      label: "Collection Potential (15%)",
      value: business.scoreBreakdown.collectionPotentialScore,
    },
  ];

  return (
    <AppShell
      title={business.name}
      subtitle={`${business.category} · ${business.address}, ${business.district}`}
      actions={
        <>
          <Button asChild variant="outline" size="sm" className="h-9">
            <Link to="/intelligence">
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              Directory
            </Link>
          </Button>
          <Dialog open={contactOpen} onOpenChange={setContactOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="h-9 gap-1.5">
                <Phone className="h-4 w-4" />
                Contact Business
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Contact {business.name}</DialogTitle>
                <DialogDescription>
                  Log outreach or record a customer interaction in the activity timeline.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3 py-2">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Interaction Type</Label>
                    <Select
                      value={contactType}
                      onValueChange={(v) => setContactType(v as ActivityItem["type"])}
                    >
                      <SelectTrigger className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Call">Phone Call</SelectItem>
                        <SelectItem value="Email">Email Outreach</SelectItem>
                        <SelectItem value="Site Visit">Site Visit</SelectItem>
                        <SelectItem value="Note">Internal Note</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Team Member</Label>
                    <Select value={contactAuthor} onValueChange={setContactAuthor}>
                      <SelectTrigger className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {settings.teamMembers.map((m) => (
                          <SelectItem key={m} value={m}>
                            {m}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Outreach Summary</Label>
                  <Textarea
                    value={contactSummary}
                    onChange={(e) => setContactSummary(e.target.value)}
                    placeholder="Record call outcome, bin access notes, or next steps..."
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setContactOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleLogContact}>Save Interaction</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button
            size="sm"
            className="h-9 gap-1.5"
            disabled={Boolean(existingLead)}
            onClick={() => saveBusinessAsLead(business.id)}
          >
            <UserPlus className="h-4 w-4" />
            {existingLead ? `Lead (${existingLead.stage})` : "Save as Lead"}
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        {/* Transparency Notice */}
        <div className="flex items-start gap-2.5 rounded-lg border border-primary/20 bg-secondary/50 px-4 py-3 text-xs">
          <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-foreground">
              Verified Registry vs. AI Estimates:
            </span>{" "}
            <span className="text-muted-foreground">
              Address, coordinates, and public contact details are registry fields (
              {business.dataSourceLabel}). Waste quantities, stream splits, and opportunity scores
              are model-generated estimates, not verified weighbridge measurements.
            </span>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column: Verified Business Information */}
          <Card className="lg:col-span-5 shadow-xs">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Verified Business Record</CardTitle>
                <Badge variant="outline" className="text-[11px]">
                  <CheckCircle2 className="mr-1 h-3 w-3 text-primary" />
                  Registry Info
                </Badge>
              </div>
              <CardDescription className="text-xs">
                Location, coordinates, and public contact details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 rounded-md border border-border p-3">
                <div>
                  <p className="text-muted-foreground">Category</p>
                  <p className="font-medium mt-0.5">{business.category}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Size Estimate</p>
                  <p className="font-medium mt-0.5">{business.size}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Coordinates</p>
                  <p className="font-mono text-[11px] mt-0.5">
                    {business.latitude.toFixed(4)}, {business.longitude.toFixed(4)}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Depot Distance</p>
                  <p className="font-medium mt-0.5">
                    {business.distanceKm} km from {settings.depotName}
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span className="text-foreground">
                    {business.address}, {business.district}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                  <span className="text-foreground">
                    {business.verifiedPhone ?? "Not publicly listed"}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span className="text-foreground">
                    {business.verifiedEmail ?? "Not publicly listed"}
                  </span>
                </div>
                {business.verifiedWebsite && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Globe className="h-3.5 w-3.5 shrink-0" />
                    <span className="text-foreground">{business.verifiedWebsite}</span>
                  </div>
                )}
              </div>

              <div className="border-t border-border pt-3 flex items-center justify-between">
                <span className="text-muted-foreground">Lead Status</span>
                {existingLead ? (
                  <Link to="/leads" className="font-semibold text-primary hover:underline">
                    {existingLead.stage} (Owner: {existingLead.assignedCollector})
                  </Link>
                ) : (
                  <span className="text-muted-foreground">Not yet in pipeline</span>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Right Column: AI Opportunity Score & Waste Estimates */}
          <Card className="lg:col-span-7 shadow-xs">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">AI Waste & Opportunity Estimates</CardTitle>
                  <CardDescription className="text-xs">
                    Model-predicted volume range, stream composition, and scoring factors
                  </CardDescription>
                </div>
                <Badge className="text-sm px-2.5 py-0.5">
                  <Sparkles className="mr-1 h-3.5 w-3.5" />
                  {business.scoreBreakdown.totalScore}/100
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-md bg-secondary/60 p-3">
                  <p className="text-[11px] text-muted-foreground">Est. Weekly Quantity</p>
                  <p className="mt-1 text-base font-bold">
                    {business.estimatedWasteKgMin.toLocaleString()}–
                    {business.estimatedWasteKgMax.toLocaleString()} kg
                  </p>
                </div>
                <div className="rounded-md bg-secondary/60 p-3">
                  <p className="text-[11px] text-muted-foreground">Recommended Frequency</p>
                  <p className="mt-1 text-base font-bold">{business.recommendedFrequency}</p>
                </div>
                <div className="rounded-md bg-secondary/60 p-3">
                  <p className="text-[11px] text-muted-foreground">Est. Monthly Value</p>
                  <p className="mt-1 text-base font-bold">
                    {formatCurrency(business.estimatedMonthlyValueUsd, settings.currency)}
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2 items-center">
                <div className="space-y-2.5">
                  {scoreFactors.map((f) => (
                    <div key={f.label} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">{f.label}</span>
                        <span className="font-medium">{f.value}/100</span>
                      </div>
                      <Progress value={f.value} className="h-1.5" />
                    </div>
                  ))}
                </div>

                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={business.wasteComposition}
                        dataKey="percentage"
                        nameKey="stream"
                        cx="50%"
                        cy="50%"
                        innerRadius={38}
                        outerRadius={66}
                        paddingAngle={2}
                      >
                        {business.wasteComposition.map((entry, idx) => (
                          <Cell
                            key={entry.stream}
                            fill={STREAM_COLORS[idx % STREAM_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val: number, name: string) => [`${val}% (Est.)`, name]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-md border border-border p-3 text-xs space-y-1.5">
                <p className="font-semibold text-foreground">Suggested Collection Approach</p>
                <p className="text-muted-foreground">{business.suggestedApproach}</p>
                <ul className="list-disc pl-4 text-[11px] text-muted-foreground space-y-0.5 pt-1">
                  {business.aiInsights.map((insight, i) => (
                    <li key={i}>{insight}</li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Interaction & Notes History */}
        <Card className="shadow-xs">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Notes & Interaction History</CardTitle>
                <CardDescription className="text-xs">
                  Chronological log of calls, emails, site visits, and pipeline updates
                </CardDescription>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="h-8 text-xs gap-1.5"
                onClick={() => setContactOpen(true)}
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                Add Note / Log
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {bizActivities.length === 0 ? (
              <div className="rounded-md border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                No interactions recorded for {business.name} yet. Click{" "}
                <strong>Contact Business</strong> to log the first outreach.
              </div>
            ) : (
              <div className="space-y-2.5">
                {bizActivities.map((act) => (
                  <div
                    key={act.id}
                    className="flex items-start justify-between gap-4 rounded-md border border-border p-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-[10px]">
                          {act.type}
                        </Badge>
                        <span className="font-medium text-foreground">{act.author}</span>
                      </div>
                      <p className="text-muted-foreground">{act.summary}</p>
                    </div>
                    <span className="shrink-0 text-[11px] text-muted-foreground">
                      {new Date(act.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
