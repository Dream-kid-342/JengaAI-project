import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Calendar,
  Download,
  Kanban,
  Mail,
  MessageSquarePlus,
  Phone,
  Plus,
  Search,
  Sparkles,
  Table as TableIcon,
  UserCheck,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { BUSINESS_CATEGORIES, exportToCsv, formatCurrency } from "@/lib/analytics-engine";
import { usePlatform } from "@/store/platform-context";
import type {
  ActivityItem,
  BusinessCategory,
  Lead,
  LeadPriority,
  LeadStage,
} from "@/types/waste-platform";

export const Route = createFileRoute("/leads")({
  head: () => ({
    meta: [
      { title: "Lead Management | Green Intelligence" },
      {
        name: "description",
        content:
          "B2B waste collection CRM pipeline with Kanban stages, table view, follow-ups, and activity history.",
      },
    ],
  }),
  component: LeadsPage,
});

const STAGES: LeadStage[] = ["New", "Qualified", "Contacted", "Negotiation", "Converted", "Lost"];

function LeadsPage() {
  const {
    leads,
    businesses,
    activities,
    settings,
    moveLeadStage,
    createLead,
    updateLead,
    addActivity,
    convertLeadToCustomer,
  } = usePlatform();

  const [viewMode, setViewMode] = useState<"kanban" | "table">("kanban");
  const [searchQuery, setSearchQuery] = useState("");
  const [stageFilter, setStageFilter] = useState<"All" | LeadStage>("All");
  const [priorityFilter, setPriorityFilter] = useState<"All" | LeadPriority>("All");
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);

  // Selected lead detail sheet
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const selectedLead = leads.find((l) => l.id === selectedLeadId) ?? null;

  // Create Lead modal
  const [createOpen, setCreateOpen] = useState(false);
  const [newBizName, setNewBizName] = useState("");
  const [newCategory, setNewCategory] = useState<BusinessCategory>("Food & Beverage");
  const [newContactName, setNewContactName] = useState("");
  const [newContactEmail, setNewContactEmail] = useState("");
  const [newContactPhone, setNewContactPhone] = useState("");
  const [newEstKg, setNewEstKg] = useState("950");
  const [newScore, setNewScore] = useState("82");
  const [newOwner, setNewOwner] = useState(settings.teamMembers[0] ?? "Amina Hassan");

  // Activity form in detail sheet
  const [actType, setActType] = useState<ActivityItem["type"]>("Call");
  const [actSummary, setActSummary] = useState("");

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((l) => {
      if (stageFilter !== "All" && l.stage !== stageFilter) return false;
      if (priorityFilter !== "All" && l.priority !== priorityFilter) return false;
      if (
        q &&
        !l.businessName.toLowerCase().includes(q) &&
        !l.contactName.toLowerCase().includes(q) &&
        !l.assignedCollector.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [leads, searchQuery, stageFilter, priorityFilter]);

  const selectedActivities = useMemo(() => {
    if (!selectedLead) return [];
    return activities.filter(
      (a) => a.leadId === selectedLead.id || a.businessId === selectedLead.businessId,
    );
  }, [activities, selectedLead]);

  const handleCreateLead = () => {
    if (!newBizName.trim() || !newContactName.trim()) return;
    const score = Math.min(100, Math.max(10, Number(newScore) || 75));
    const kg = Math.max(50, Number(newEstKg) || 800);
    createLead({
      businessId: businesses[0]?.id ?? "biz-custom",
      businessName: newBizName.trim(),
      category: newCategory,
      contactName: newContactName.trim(),
      contactEmail: newContactEmail.trim() || "contact@business.example.ke",
      contactPhone: newContactPhone.trim() || "+254 712 000 190",
      opportunityScore: score,
      priority: score >= 80 ? "High" : score >= 65 ? "Medium" : "Low",
      estimatedWasteKgPerWeek: kg,
      estimatedMonthlyValueUsd: Math.round(kg * 115),
      stage: "New",
      assignedCollector: newOwner,
      nextFollowUpAt: new Date(Date.now() + 2 * 86400000).toISOString(),
      notes: "Created manually in Lead Management.",
    });
    setNewBizName("");
    setNewContactName("");
    setNewContactEmail("");
    setNewContactPhone("");
    setCreateOpen(false);
  };

  const handleExport = () => {
    exportToCsv(
      "Green Intelligence-leads.csv",
      filteredLeads.map((l) => ({
        Business: l.businessName,
        Category: l.category,
        Contact: l.contactName,
        Email: l.contactEmail,
        Phone: l.contactPhone,
        Score: l.opportunityScore,
        Priority: l.priority,
        EstWeeklyKg: l.estimatedWasteKgPerWeek,
        Stage: l.stage,
        AssignedTo: l.assignedCollector,
        NextFollowUp: l.nextFollowUpAt ?? "",
      })),
    );
  };

  return (
    <AppShell
      title="Lead Management"
      subtitle="Manage commercial waste leads across Kanban pipeline stages, team assignments, and follow-ups."
      actions={
        <>
          <div className="flex items-center rounded-md border border-border bg-card p-0.5">
            <Button
              size="sm"
              variant={viewMode === "kanban" ? "default" : "ghost"}
              className="h-8 px-2.5 text-xs gap-1"
              onClick={() => setViewMode("kanban")}
            >
              <Kanban className="h-3.5 w-3.5" />
              Kanban
            </Button>
            <Button
              size="sm"
              variant={viewMode === "table" ? "default" : "ghost"}
              className="h-8 px-2.5 text-xs gap-1"
              onClick={() => setViewMode("table")}
            >
              <TableIcon className="h-3.5 w-3.5" />
              Table
            </Button>
          </div>
          <Button variant="outline" size="sm" className="h-9 gap-1.5" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button size="sm" className="h-9 gap-1.5" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            New Lead
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search business, contact, or collector..."
              className="h-9 pl-8 text-sm bg-card"
            />
          </div>
          <Select value={stageFilter} onValueChange={(v) => setStageFilter(v as "All" | LeadStage)}>
            <SelectTrigger className="h-9 w-[160px] bg-card text-xs">
              <SelectValue placeholder="Stage" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Stages</SelectItem>
              {STAGES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={priorityFilter}
            onValueChange={(v) => setPriorityFilter(v as "All" | LeadPriority)}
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

        {/* Kanban View */}
        {viewMode === "kanban" ? (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 items-start">
            {STAGES.map((stage) => {
              const stageLeads = filteredLeads.filter((l) => l.stage === stage);
              return (
                <div
                  key={stage}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (draggedLeadId) {
                      moveLeadStage(draggedLeadId, stage);
                      setDraggedLeadId(null);
                    }
                  }}
                  className="rounded-lg border border-border bg-muted/40 p-2.5 min-h-[380px]"
                >
                  <div className="mb-2.5 flex items-center justify-between px-1">
                    <span className="text-xs font-semibold text-foreground">{stage}</span>
                    <Badge variant="secondary" className="text-[11px]">
                      {stageLeads.length}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    {stageLeads.map((lead) => (
                      <Card
                        key={lead.id}
                        draggable
                        onDragStart={() => setDraggedLeadId(lead.id)}
                        onClick={() => setSelectedLeadId(lead.id)}
                        className="cursor-pointer shadow-xs transition-shadow hover:shadow-md"
                      >
                        <CardContent className="p-3 space-y-2">
                          <div className="flex items-start justify-between gap-1.5">
                            <p className="text-xs font-semibold leading-snug line-clamp-2">
                              {lead.businessName}
                            </p>
                            <Badge
                              variant={lead.priority === "High" ? "default" : "secondary"}
                              className="shrink-0 text-[10px] px-1.5"
                            >
                              {lead.opportunityScore}
                            </Badge>
                          </div>
                          <p className="text-[11px] text-muted-foreground truncate">
                            {lead.contactName}
                          </p>
                          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                            <span>Est. {lead.estimatedWasteKgPerWeek} kg/wk</span>
                            <span className="font-medium text-foreground">
                              {formatCurrency(lead.estimatedMonthlyValueUsd, settings.currency)}/mo
                            </span>
                          </div>
                          <div
                            className="pt-1 border-t border-border flex items-center justify-between gap-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className="text-[10px] text-muted-foreground truncate">
                              {lead.assignedCollector}
                            </span>
                            <Select
                              value={lead.stage}
                              onValueChange={(v) => moveLeadStage(lead.id, v as LeadStage)}
                            >
                              <SelectTrigger className="h-6 w-[92px] text-[10px] px-1.5">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {STAGES.map((s) => (
                                  <SelectItem key={s} value={s}>
                                    {s}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Table View */
          <Card className="shadow-xs">
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Business Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Est. Waste</TableHead>
                    <TableHead>Stage</TableHead>
                    <TableHead>Assigned Collector</TableHead>
                    <TableHead>Last Contact</TableHead>
                    <TableHead>Next Follow-Up</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLeads.map((lead) => (
                    <TableRow
                      key={lead.id}
                      className="cursor-pointer"
                      onClick={() => setSelectedLeadId(lead.id)}
                    >
                      <TableCell className="font-medium text-xs">{lead.businessName}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {lead.category}
                      </TableCell>
                      <TableCell className="text-xs">
                        <p>{lead.contactName}</p>
                        <p className="text-[11px] text-muted-foreground">{lead.contactEmail}</p>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={lead.priority === "High" ? "default" : "secondary"}
                          className="text-[11px]"
                        >
                          {lead.opportunityScore}/100
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs">
                        {lead.estimatedWasteKgPerWeek.toLocaleString()} kg/wk
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Select
                          value={lead.stage}
                          onValueChange={(v) => moveLeadStage(lead.id, v as LeadStage)}
                        >
                          <SelectTrigger className="h-7 w-[120px] text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {STAGES.map((s) => (
                              <SelectItem key={s} value={s}>
                                {s}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-xs">{lead.assignedCollector}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {lead.lastContactAt
                          ? new Date(lead.lastContactAt).toLocaleDateString()
                          : "—"}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {lead.nextFollowUpAt
                          ? new Date(lead.nextFollowUpAt).toLocaleDateString()
                          : "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Lead Detail Sheet */}
      <Sheet open={Boolean(selectedLead)} onOpenChange={(open) => !open && setSelectedLeadId(null)}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          {selectedLead && (
            <div className="space-y-5">
              <SheetHeader>
                <div className="flex items-center justify-between gap-2 pr-6">
                  <SheetTitle className="text-lg">{selectedLead.businessName}</SheetTitle>
                  <Badge>{selectedLead.opportunityScore}/100</Badge>
                </div>
                <SheetDescription>
                  {selectedLead.category} · Est.{" "}
                  {selectedLead.estimatedWasteKgPerWeek.toLocaleString()} kg/wk
                </SheetDescription>
              </SheetHeader>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="space-y-1">
                  <Label className="text-xs">Pipeline Stage</Label>
                  <Select
                    value={selectedLead.stage}
                    onValueChange={(v) => moveLeadStage(selectedLead.id, v as LeadStage)}
                  >
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STAGES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Assigned Collector</Label>
                  <Select
                    value={selectedLead.assignedCollector}
                    onValueChange={(v) => updateLead(selectedLead.id, { assignedCollector: v })}
                  >
                    <SelectTrigger className="h-8 text-xs">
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

              <div className="rounded-md border border-border p-3 text-xs space-y-1.5">
                <p className="font-semibold">Contact Details</p>
                <p>{selectedLead.contactName}</p>
                <p className="flex items-center gap-1.5 text-muted-foreground">
                  <Mail className="h-3.5 w-3.5" />
                  {selectedLead.contactEmail}
                </p>
                <p className="flex items-center gap-1.5 text-muted-foreground">
                  <Phone className="h-3.5 w-3.5" />
                  {selectedLead.contactPhone}
                </p>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Next Follow-Up Date</Label>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <Input
                    type="date"
                    className="h-8 text-xs"
                    value={
                      selectedLead.nextFollowUpAt ? selectedLead.nextFollowUpAt.slice(0, 10) : ""
                    }
                    onChange={(e) =>
                      updateLead(selectedLead.id, {
                        nextFollowUpAt: e.target.value
                          ? new Date(e.target.value).toISOString()
                          : undefined,
                      })
                    }
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Lead Notes</Label>
                <Textarea
                  rows={3}
                  className="text-xs"
                  value={selectedLead.notes}
                  onChange={(e) => updateLead(selectedLead.id, { notes: e.target.value })}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {selectedLead.stage !== "Converted" && (
                  <Button
                    size="sm"
                    className="h-8 text-xs gap-1.5"
                    onClick={() => convertLeadToCustomer(selectedLead.id)}
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    Convert to Customer
                  </Button>
                )}
                <Button asChild size="sm" variant="outline" className="h-8 text-xs">
                  <Link
                    to="/intelligence/$businessId"
                    params={{ businessId: selectedLead.businessId }}
                  >
                    View Intelligence Profile
                  </Link>
                </Button>
                <Button asChild size="sm" variant="secondary" className="h-8 text-xs gap-1.5">
                  <Link
                    to="/ai"
                    search={{
                      q: `What waste types, weight in kg, and estimated monthly KES cost does ${selectedLead.businessName} have?`,
                    }}
                  >
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                    Ask Gemini AI (Waste &amp; Cost)
                  </Link>
                </Button>
              </div>

              {/* Log Interaction */}
              <div className="border-t border-border pt-4 space-y-2.5">
                <p className="text-xs font-semibold">Record Interaction</p>
                <div className="flex gap-2">
                  <Select
                    value={actType}
                    onValueChange={(v) => setActType(v as ActivityItem["type"])}
                  >
                    <SelectTrigger className="h-8 w-[120px] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Call">Call</SelectItem>
                      <SelectItem value="Email">Email</SelectItem>
                      <SelectItem value="Site Visit">Site Visit</SelectItem>
                      <SelectItem value="Note">Note</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    value={actSummary}
                    onChange={(e) => setActSummary(e.target.value)}
                    placeholder="Summary of interaction..."
                    className="h-8 text-xs flex-1"
                  />
                  <Button
                    size="sm"
                    className="h-8 px-2.5"
                    onClick={() => {
                      if (!actSummary.trim()) return;
                      addActivity({
                        leadId: selectedLead.id,
                        businessId: selectedLead.businessId,
                        type: actType,
                        summary: actSummary.trim(),
                        author: selectedLead.assignedCollector,
                      });
                      setActSummary("");
                    }}
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5" />
                  </Button>
                </div>

                <div className="space-y-2 pt-2">
                  <p className="text-xs font-semibold">Activity History</p>
                  {selectedActivities.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No activities logged yet.</p>
                  ) : (
                    selectedActivities.map((act) => (
                      <div key={act.id} className="rounded-md border border-border p-2.5 text-xs">
                        <div className="flex justify-between">
                          <Badge variant="outline" className="text-[10px]">
                            {act.type}
                          </Badge>
                          <span className="text-[10px] text-muted-foreground">
                            {new Date(act.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="mt-1 text-muted-foreground">{act.summary}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Create Lead Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Commercial Lead</DialogTitle>
            <DialogDescription>
              Add a new B2B waste collection prospect directly into your pipeline.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 py-2 text-xs">
            <div className="space-y-1">
              <Label className="text-xs">Business Name</Label>
              <Input
                value={newBizName}
                onChange={(e) => setNewBizName(e.target.value)}
                placeholder="e.g. Bayview Organic Grocers"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Category</Label>
                <Select
                  value={newCategory}
                  onValueChange={(v) => setNewCategory(v as BusinessCategory)}
                >
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BUSINESS_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Assigned Collector</Label>
                <Select value={newOwner} onValueChange={setNewOwner}>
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
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Contact Name</Label>
                <Input
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  placeholder="Full name"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Contact Email</Label>
                <Input
                  value={newContactEmail}
                  onChange={(e) => setNewContactEmail(e.target.value)}
                  placeholder="ops@company.com"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Phone</Label>
                <Input
                  value={newContactPhone}
                  onChange={(e) => setNewContactPhone(e.target.value)}
                  placeholder="+254 712..."
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Est. kg/week</Label>
                <Input
                  type="number"
                  value={newEstKg}
                  onChange={(e) => setNewEstKg(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Score (0-100)</Label>
                <Input
                  type="number"
                  value={newScore}
                  onChange={(e) => setNewScore(e.target.value)}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateLead}>Create Lead</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
