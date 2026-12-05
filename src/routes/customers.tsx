import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  DollarSign,
  Plus,
  Recycle,
  Search,
  ShieldCheck,
} from "lucide-react";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { WASTE_STREAMS, formatCurrency } from "@/lib/analytics-engine";
import { usePlatform } from "@/store/platform-context";
import type { CustomerStatus, WasteStream } from "@/types/waste-platform";

export const Route = createFileRoute("/customers")({
  head: () => ({
    meta: [
      { title: "CRM & Customers | Green Intelligence" },
      {
        name: "description",
        content:
          "Manage converted commercial waste customers, collection agreements, verified waste records, and retention.",
      },
    ],
  }),
  component: CustomersPage,
});

function CustomersPage() {
  const { customers, activities, settings, updateCustomer, addCustomerWasteRecord } = usePlatform();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | CustomerStatus>("All");
  const [selectedId, setSelectedId] = useState<string>(customers[0]?.id ?? "");

  // Log waste record modal
  const [recordOpen, setRecordOpen] = useState(false);
  const [recStream, setRecStream] = useState<WasteStream>("Organic waste");
  const [recCollectedKg, setRecCollectedKg] = useState("650");
  const [recDivertedKg, setRecDivertedKg] = useState("620");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.filter((c) => {
      if (statusFilter !== "All" && c.status !== statusFilter) return false;
      if (
        q &&
        !c.name.toLowerCase().includes(q) &&
        !c.contactName.toLowerCase().includes(q) &&
        !c.district.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [customers, query, statusFilter]);

  const selectedCustomer = customers.find((c) => c.id === selectedId) ?? filtered[0] ?? null;

  const customerMetrics = useMemo(() => {
    const totalMrr = customers.reduce((sum, c) => sum + c.agreement.monthlyFeeUsd, 0);
    const avgRetention = customers.length
      ? Math.round(customers.reduce((sum, c) => sum + c.retentionScore, 0) / customers.length)
      : 0;
    const allRecords = customers.flatMap((c) => c.wasteRecords);
    const totalCollected = allRecords.reduce((s, r) => s + r.collectedKg, 0);
    const totalDiverted = allRecords.reduce((s, r) => s + r.divertedToRecyclingKg, 0);
    const diversionPct = totalCollected ? Math.round((totalDiverted / totalCollected) * 100) : 0;
    return { totalMrr, avgRetention, diversionPct, totalCollected };
  }, [customers]);

  const customerActivities = useMemo(() => {
    if (!selectedCustomer) return [];
    return activities.filter(
      (a) => a.customerId === selectedCustomer.id || a.businessId === selectedCustomer.businessId,
    );
  }, [activities, selectedCustomer]);

  const handleAddRecord = () => {
    if (!selectedCustomer) return;
    const col = Math.max(10, Number(recCollectedKg) || 0);
    const div = Math.min(col, Math.max(0, Number(recDivertedKg) || 0));
    addCustomerWasteRecord(selectedCustomer.id, {
      date: new Date().toISOString().slice(0, 10),
      stream: recStream,
      collectedKg: col,
      divertedToRecyclingKg: div,
      isVerifiedMeasurement: true,
    });
    setRecordOpen(false);
  };

  return (
    <AppShell
      title="CRM & Customers"
      subtitle="Active commercial collection agreements, verified weighbridge records, and retention indicators."
    >
      <div className="space-y-6">
        {/* Customer KPI Row */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="shadow-xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Active Customers</p>
                <p className="mt-1 text-2xl font-bold">{customers.length}</p>
              </div>
              <CheckCircle2 className="h-5 w-5 text-primary" />
            </CardContent>
          </Card>
          <Card className="shadow-xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Monthly Contract Value</p>
                <p className="mt-1 text-2xl font-bold">
                  {formatCurrency(customerMetrics.totalMrr, settings.currency)}
                </p>
              </div>
              <DollarSign className="h-5 w-5 text-primary" />
            </CardContent>
          </Card>
          <Card className="shadow-xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Avg. Retention Score</p>
                <p className="mt-1 text-2xl font-bold">{customerMetrics.avgRetention}%</p>
              </div>
              <ShieldCheck className="h-5 w-5 text-primary" />
            </CardContent>
          </Card>
          <Card className="shadow-xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Verified Diversion Rate</p>
                <p className="mt-1 text-2xl font-bold">{customerMetrics.diversionPct}%</p>
              </div>
              <Recycle className="h-5 w-5 text-primary" />
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Directory */}
          <Card className="lg:col-span-5 shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Customer Directory</CardTitle>
              <div className="flex gap-2 pt-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search customers..."
                    className="h-8 pl-8 text-xs"
                  />
                </div>
                <Select
                  value={statusFilter}
                  onValueChange={(v) => setStatusFilter(v as "All" | CustomerStatus)}
                >
                  <SelectTrigger className="h-8 w-[125px] text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All Statuses</SelectItem>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Onboarding">Onboarding</SelectItem>
                    <SelectItem value="At Risk">At Risk</SelectItem>
                    <SelectItem value="Paused">Paused</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {filtered.map((cust) => (
                <div
                  key={cust.id}
                  onClick={() => setSelectedId(cust.id)}
                  className={`cursor-pointer rounded-md border p-3 transition-colors ${
                    selectedCustomer?.id === cust.id
                      ? "border-primary bg-secondary/40"
                      : "border-border hover:bg-muted/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{cust.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {cust.category} · {cust.district}
                      </p>
                    </div>
                    <Badge
                      variant={cust.status === "Active" ? "default" : "secondary"}
                      className="text-[11px]"
                    >
                      {cust.status}
                    </Badge>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                    <span>{cust.agreement.frequency}</span>
                    <span className="font-medium text-foreground">
                      {formatCurrency(cust.agreement.monthlyFeeUsd, settings.currency)}/mo
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Customer Profile Detail */}
          <Card className="lg:col-span-7 shadow-xs">
            {selectedCustomer ? (
              <>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <CardTitle className="text-lg">{selectedCustomer.name}</CardTitle>
                      <CardDescription className="text-xs">
                        {selectedCustomer.address} · Account Manager:{" "}
                        {selectedCustomer.accountManager}
                      </CardDescription>
                    </div>
                    <Select
                      value={selectedCustomer.status}
                      onValueChange={(v) =>
                        updateCustomer(selectedCustomer.id, {
                          status: v as CustomerStatus,
                        })
                      }
                    >
                      <SelectTrigger className="h-8 w-[130px] text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="Onboarding">Onboarding</SelectItem>
                        <SelectItem value="At Risk">At Risk</SelectItem>
                        <SelectItem value="Paused">Paused</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid gap-3 sm:grid-cols-2 text-xs">
                    <div className="rounded-md border border-border p-3 space-y-1">
                      <p className="font-semibold">Collection Agreement</p>
                      <p className="text-foreground">{selectedCustomer.agreement.planName}</p>
                      <p className="text-muted-foreground">
                        Frequency: {selectedCustomer.agreement.frequency} ·{" "}
                        {formatCurrency(
                          selectedCustomer.agreement.monthlyFeeUsd,
                          settings.currency,
                        )}
                        /mo
                      </p>
                      <p className="text-muted-foreground">
                        Renewal: {selectedCustomer.agreement.renewalDate}
                      </p>
                    </div>
                    <div className="rounded-md border border-border p-3 space-y-1">
                      <p className="font-semibold">Primary Contact</p>
                      <p>{selectedCustomer.contactName}</p>
                      <p className="text-muted-foreground">{selectedCustomer.contactEmail}</p>
                      <p className="text-muted-foreground">
                        {selectedCustomer.contactPhone} · Retention:{" "}
                        {selectedCustomer.retentionScore}%
                      </p>
                    </div>
                  </div>

                  {/* Verified Waste Records */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold flex items-center gap-1.5">
                        <ClipboardList className="h-3.5 w-3.5 text-primary" />
                        Collection History & Verified Waste Records
                      </p>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs gap-1"
                        onClick={() => setRecordOpen(true)}
                      >
                        <Plus className="h-3 w-3" />
                        Log Pickup
                      </Button>
                    </div>
                    {selectedCustomer.wasteRecords.length === 0 ? (
                      <p className="text-xs text-muted-foreground rounded-md border border-dashed p-4 text-center">
                        No verified collection records logged yet.
                      </p>
                    ) : (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs">Date</TableHead>
                            <TableHead className="text-xs">Stream</TableHead>
                            <TableHead className="text-xs">Collected (kg)</TableHead>
                            <TableHead className="text-xs">Diverted (kg)</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {selectedCustomer.wasteRecords.map((r) => (
                            <TableRow key={r.id}>
                              <TableCell className="text-xs">{r.date}</TableCell>
                              <TableCell className="text-xs">{r.stream}</TableCell>
                              <TableCell className="text-xs">
                                {r.collectedKg.toLocaleString()} kg
                              </TableCell>
                              <TableCell className="text-xs font-medium text-primary">
                                {r.divertedToRecyclingKg.toLocaleString()} kg
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    )}
                  </div>

                  {/* Customer Notes */}
                  <div className="space-y-1.5">
                    <Label className="text-xs">Customer Account Notes</Label>
                    <Textarea
                      rows={2}
                      className="text-xs"
                      value={selectedCustomer.notes}
                      onChange={(e) =>
                        updateCustomer(selectedCustomer.id, {
                          notes: e.target.value,
                        })
                      }
                    />
                  </div>

                  {/* Interaction History */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold">Interaction History</p>
                    {customerActivities.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        No recent account interactions.
                      </p>
                    ) : (
                      customerActivities.slice(0, 4).map((act) => (
                        <div
                          key={act.id}
                          className="rounded-md border border-border p-2.5 text-xs flex justify-between gap-2"
                        >
                          <span>{act.summary}</span>
                          <span className="text-[11px] text-muted-foreground shrink-0">
                            {new Date(act.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </>
            ) : (
              <CardContent className="p-8 text-center text-sm text-muted-foreground">
                Select a customer from the directory to view details.
              </CardContent>
            )}
          </Card>
        </div>
      </div>

      {/* Log Pickup Dialog */}
      <Dialog open={recordOpen} onOpenChange={setRecordOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log Verified Waste Collection</DialogTitle>
            <DialogDescription>
              Record weighbridge collection and recycling diversion for {selectedCustomer?.name}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2 text-xs">
            <div className="space-y-1">
              <Label className="text-xs">Waste Stream</Label>
              <Select value={recStream} onValueChange={(v) => setRecStream(v as WasteStream)}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {WASTE_STREAMS.map((w) => (
                    <SelectItem key={w} value={w}>
                      {w}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Collected (kg)</Label>
                <Input
                  type="number"
                  value={recCollectedKg}
                  onChange={(e) => setRecCollectedKg(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Diverted to Recycling (kg)</Label>
                <Input
                  type="number"
                  value={recDivertedKg}
                  onChange={(e) => setRecDivertedKg(e.target.value)}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRecordOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddRecord}>Save Record</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
