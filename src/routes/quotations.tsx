import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { FileText, Plus, Printer, Send, Trash2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { GreenLedgerLogo } from "@/components/brand/GreenLedgerLogo";
import { OfficialWatermark } from "@/components/brand/OfficialWatermark";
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
import type {
  CollectionFrequency,
  Quotation,
  QuotationLineItem,
  QuotationStatus,
  WasteStream,
} from "@/types/waste-platform";

export const Route = createFileRoute("/quotations")({
  head: () => ({
    meta: [
      { title: "Quotations | Green Intelligence" },
      {
        name: "description",
        content:
          "Generate commercial waste collection quotations, manage line items & discounts, and export PDF proposals.",
      },
    ],
  }),
  component: QuotationsPage,
});

const STATUSES: QuotationStatus[] = ["Draft", "Sent", "Accepted", "Rejected", "Expired"];

const FREQUENCIES: CollectionFrequency[] = [
  "Daily",
  "3x Weekly",
  "2x Weekly",
  "Weekly",
  "Bi-weekly",
];

function calcQuotationTotals(q: Quotation) {
  const subtotal = q.lineItems.reduce((sum, li) => sum + li.unitPriceUsd * li.quantity, 0);
  const discountAmount = subtotal * (q.discountPercent / 100);
  const total = subtotal - discountAmount;
  return { subtotal, discountAmount, total };
}

function QuotationsPage() {
  const { quotations, businesses, settings, createQuotation, updateQuotationStatus } =
    usePlatform();

  const [statusFilter, setStatusFilter] = useState<"All" | QuotationStatus>("All");
  const [selectedId, setSelectedId] = useState<string>(quotations[0]?.id ?? "");
  const [builderOpen, setBuilderOpen] = useState(false);

  // Builder state
  const [bizId, setBizId] = useState(businesses[0]?.id ?? "");
  const [contactName, setContactName] = useState("Facilities Manager");
  const [discountPercent, setDiscountPercent] = useState("5");
  const [validUntil, setValidUntil] = useState("2026-12-31");
  const [notes, setNotes] = useState(
    "Includes bin placement, scheduled collection, and monthly diversion reporting.",
  );
  const [lineItems, setLineItems] = useState<QuotationLineItem[]>([
    {
      id: "new-li-1",
      serviceName: "Commercial Organic Collection",
      stream: "Organic waste",
      frequency: "3x Weekly",
      estimatedKgPerMonth: 2400,
      unitPriceUsd: 95000,
      quantity: 1,
    },
  ]);

  const filtered = useMemo(
    () => quotations.filter((q) => statusFilter === "All" || q.status === statusFilter),
    [quotations, statusFilter],
  );

  const selectedQuote = quotations.find((q) => q.id === selectedId) ?? filtered[0] ?? null;

  const builderTotals = useMemo(() => {
    const sub = lineItems.reduce((s, li) => s + li.unitPriceUsd * li.quantity, 0);
    const disc = sub * ((Number(discountPercent) || 0) / 100);
    return { sub, disc, total: sub - disc };
  }, [lineItems, discountPercent]);

  const handleCreateQuote = () => {
    const biz = businesses.find((b) => b.id === bizId);
    if (!biz || lineItems.length === 0) return;
    const created = createQuotation({
      businessId: biz.id,
      businessName: biz.name,
      contactName: contactName.trim() || "Facilities Manager",
      contactEmail: biz.verifiedEmail ?? `ops@${biz.id}.example`,
      status: "Draft",
      validUntil,
      discountPercent: Math.min(50, Math.max(0, Number(discountPercent) || 0)),
      lineItems,
      notes,
    });
    setSelectedId(created.id);
    setBuilderOpen(false);
  };

  return (
    <AppShell
      title="Quotations"
      subtitle="Build commercial waste service proposals, apply discounts, track statuses, and export PDFs."
      actions={
        <Button size="sm" className="h-9 gap-1.5" onClick={() => setBuilderOpen(true)}>
          <Plus className="h-4 w-4" />
          New Quotation
        </Button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left List */}
        <Card className="lg:col-span-5 shadow-xs print:hidden">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-base">Quotation Pipeline</CardTitle>
              <Select
                value={statusFilter}
                onValueChange={(v) => setStatusFilter(v as "All" | QuotationStatus)}
              >
                <SelectTrigger className="h-8 w-[125px] text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Statuses</SelectItem>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {filtered.map((q) => {
              const { total } = calcQuotationTotals(q);
              return (
                <div
                  key={q.id}
                  onClick={() => setSelectedId(q.id)}
                  className={`cursor-pointer rounded-md border p-3 transition-colors ${
                    selectedQuote?.id === q.id
                      ? "border-primary bg-secondary/40"
                      : "border-border hover:bg-muted/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-primary">{q.quoteNumber}</p>
                      <p className="text-sm font-semibold">{q.businessName}</p>
                    </div>
                    <Badge
                      variant={
                        q.status === "Accepted"
                          ? "default"
                          : q.status === "Sent"
                            ? "secondary"
                            : "outline"
                      }
                      className="text-[11px]"
                    >
                      {q.status}
                    </Badge>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                    <span>Valid until {q.validUntil}</span>
                    <span className="font-semibold text-foreground">
                      {formatCurrency(total, settings.currency)}/mo
                    </span>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Right Preview */}
        <Card className="lg:col-span-7 relative overflow-hidden shadow-xs border-2 border-border print:border print:shadow-none">
          {selectedQuote && (
            <OfficialWatermark
              label="Green Intelligence MOMBASA"
              sublabel={`QUOTATION · ${selectedQuote.status.toUpperCase()}`}
            />
          )}
          {selectedQuote ? (
            (() => {
              const { subtotal, discountAmount, total } = calcQuotationTotals(selectedQuote);
              return (
                <>
                  <CardHeader className="pb-3 border-b border-border">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <FileText className="h-4 w-4 text-primary" />
                          {selectedQuote.quoteNumber}
                        </CardTitle>
                        <CardDescription className="text-xs">
                          Prepared for {selectedQuote.businessName} · Created{" "}
                          {selectedQuote.createdAt}
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2 print:hidden">
                        <Select
                          value={selectedQuote.status}
                          onValueChange={(v) =>
                            updateQuotationStatus(selectedQuote.id, v as QuotationStatus)
                          }
                        >
                          <SelectTrigger className="h-8 w-[120px] text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {STATUSES.map((s) => (
                              <SelectItem key={s} value={s}>
                                {s}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {selectedQuote.status === "Draft" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 text-xs gap-1"
                            onClick={() => updateQuotationStatus(selectedQuote.id, "Sent")}
                          >
                            <Send className="h-3.5 w-3.5" />
                            Mark Sent
                          </Button>
                        )}
                        <Button
                          size="sm"
                          className="h-8 text-xs gap-1"
                          onClick={() => window.print()}
                        >
                          <Printer className="h-3.5 w-3.5" />
                          Export PDF
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6 space-y-6">
                    <div className="flex flex-wrap justify-between gap-4 text-xs">
                      <div className="space-y-1.5">
                        <GreenLedgerLogo subtitle="Commercial Proposal" />
                        <p className="font-semibold text-foreground pt-1">{settings.companyName}</p>
                        <p className="text-muted-foreground">{settings.depotAddress}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-foreground">Prepared For</p>
                        <p>{selectedQuote.businessName}</p>
                        <p className="text-muted-foreground">
                          Attn: {selectedQuote.contactName} ({selectedQuote.contactEmail})
                        </p>
                      </div>
                    </div>

                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-xs">Service</TableHead>
                          <TableHead className="text-xs">Stream</TableHead>
                          <TableHead className="text-xs">Frequency</TableHead>
                          <TableHead className="text-xs">Est. kg/mo</TableHead>
                          <TableHead className="text-right text-xs">Monthly Fee</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedQuote.lineItems.map((li) => (
                          <TableRow key={li.id}>
                            <TableCell className="text-xs font-medium">{li.serviceName}</TableCell>
                            <TableCell className="text-xs">{li.stream}</TableCell>
                            <TableCell className="text-xs">{li.frequency}</TableCell>
                            <TableCell className="text-xs">
                              {li.estimatedKgPerMonth.toLocaleString()} kg
                            </TableCell>
                            <TableCell className="text-right text-xs font-medium">
                              {formatCurrency(li.unitPriceUsd * li.quantity, settings.currency)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>

                    <div className="flex flex-col items-end space-y-1 text-xs border-t border-border pt-4">
                      <div className="flex w-56 justify-between">
                        <span className="text-muted-foreground">Subtotal:</span>
                        <span>{formatCurrency(subtotal, settings.currency)}</span>
                      </div>
                      <div className="flex w-56 justify-between">
                        <span className="text-muted-foreground">
                          Discount ({selectedQuote.discountPercent}%):
                        </span>
                        <span>-{formatCurrency(discountAmount, settings.currency)}</span>
                      </div>
                      <div className="flex w-56 justify-between border-t border-border pt-1.5 text-sm font-bold">
                        <span>Monthly Total:</span>
                        <span className="text-primary">
                          {formatCurrency(total, settings.currency)}
                        </span>
                      </div>
                    </div>

                    <div className="rounded-md bg-muted/50 p-3 text-xs text-muted-foreground">
                      <strong className="text-foreground">Terms & Notes:</strong>{" "}
                      {selectedQuote.notes} Valid until {selectedQuote.validUntil}.
                    </div>
                  </CardContent>
                </>
              );
            })()
          ) : (
            <CardContent className="p-8 text-center text-sm text-muted-foreground">
              Select a quotation to preview or export.
            </CardContent>
          )}
        </Card>
      </div>

      {/* Quotation Builder Dialog */}
      <Dialog open={builderOpen} onOpenChange={setBuilderOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Commercial Quotation</DialogTitle>
            <DialogDescription>
              Configure waste collection services, frequencies, estimated volumes, and pricing.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Target Business</Label>
                <Select value={bizId} onValueChange={setBizId}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {businesses.map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Contact Name</Label>
                <Input value={contactName} onChange={(e) => setContactName(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold">Service Line Items</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs gap-1"
                  onClick={() =>
                    setLineItems((prev) => [
                      ...prev,
                      {
                        id: `li-${Date.now()}`,
                        serviceName: "Cardboard & Packaging Recovery",
                        stream: "Paper and cardboard",
                        frequency: "2x Weekly",
                        estimatedKgPerMonth: 1200,
                        unitPriceUsd: 480,
                        quantity: 1,
                      },
                    ])
                  }
                >
                  <Plus className="h-3 w-3" />
                  Add Service
                </Button>
              </div>

              {lineItems.map((li, idx) => (
                <div
                  key={li.id}
                  className="grid grid-cols-12 gap-2 items-end rounded-md border border-border p-2.5"
                >
                  <div className="col-span-4 space-y-1">
                    <Label className="text-[11px]">Service</Label>
                    <Input
                      className="h-8 text-xs"
                      value={li.serviceName}
                      onChange={(e) =>
                        setLineItems((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, serviceName: e.target.value } : item,
                          ),
                        )
                      }
                    />
                  </div>
                  <div className="col-span-3 space-y-1">
                    <Label className="text-[11px]">Stream</Label>
                    <Select
                      value={li.stream}
                      onValueChange={(v) =>
                        setLineItems((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, stream: v as WasteStream } : item,
                          ),
                        )
                      }
                    >
                      <SelectTrigger className="h-8 text-xs">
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
                  <div className="col-span-2 space-y-1">
                    <Label className="text-[11px]">Freq.</Label>
                    <Select
                      value={li.frequency}
                      onValueChange={(v) =>
                        setLineItems((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  frequency: v as CollectionFrequency,
                                }
                              : item,
                          ),
                        )
                      }
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {FREQUENCIES.map((f) => (
                          <SelectItem key={f} value={f}>
                            {f}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-2 space-y-1">
                    <Label className="text-[11px]">Price ($)</Label>
                    <Input
                      type="number"
                      className="h-8 text-xs"
                      value={li.unitPriceUsd}
                      onChange={(e) =>
                        setLineItems((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  unitPriceUsd: Number(e.target.value) || 0,
                                }
                              : item,
                          ),
                        )
                      }
                    />
                  </div>
                  <div className="col-span-1">
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-muted-foreground"
                      disabled={lineItems.length <= 1}
                      onClick={() => setLineItems((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Discount (%)</Label>
                <Input
                  type="number"
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Valid Until</Label>
                <Input
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Notes & Terms</Label>
              <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>

            <div className="rounded-md bg-secondary/60 p-3 flex items-center justify-between font-semibold">
              <span>Calculated Monthly Total (after {discountPercent}% discount):</span>
              <span className="text-base text-primary">
                {formatCurrency(builderTotals.total, settings.currency)}
              </span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBuilderOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateQuote}>Save Quotation</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
