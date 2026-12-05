import { useMemo, useState } from "react";
import { Printer, Recycle, ShieldCheck } from "lucide-react";
import { GreenLedgerLogo } from "@/components/brand/GreenLedgerLogo";
import { OfficialWatermark } from "@/components/brand/OfficialWatermark";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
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
import { formatCurrency } from "@/lib/analytics-engine";
import { usePlatform } from "@/store/platform-context";

export function CustomerPortalView() {
  const { customers, settings } = usePlatform();
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id ?? "");

  const customer = customers.find((c) => c.id === selectedCustomerId) ?? customers[0];

  const totalCollected = customer?.wasteRecords.reduce((s, r) => s + r.collectedKg, 0) ?? 0;
  const totalDiverted =
    customer?.wasteRecords.reduce((s, r) => s + r.divertedToRecyclingKg, 0) ?? 0;
  const diversionRate = totalCollected ? Math.round((totalDiverted / totalCollected) * 100) : 0;

  const streamSummary = useMemo(() => {
    if (!customer) return [];
    const map = new Map<string, { stream: string; collectedKg: number; divertedKg: number }>();
    for (const s of customer.agreement.streams) {
      map.set(s, { stream: s, collectedKg: 0, divertedKg: 0 });
    }
    for (const r of customer.wasteRecords) {
      const cur = map.get(r.stream) ?? { stream: r.stream, collectedKg: 0, divertedKg: 0 };
      cur.collectedKg += r.collectedKg;
      cur.divertedKg += r.divertedToRecyclingKg;
      map.set(r.stream, cur);
    }
    return Array.from(map.values());
  }, [customer]);

  return (
    <AppShell
      title="Customer Service Portal"
      subtitle="Track your collected waste materials, recycling diversion, and official PDF service receipts."
      actions={
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <Select value={customer?.id} onValueChange={setSelectedCustomerId}>
            <SelectTrigger className="h-9 w-[240px] bg-card text-xs">
              <SelectValue placeholder="Preview Customer Account" />
            </SelectTrigger>
            <SelectContent>
              {customers.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button size="sm" className="h-9 gap-1.5" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Download PDF Receipt
          </Button>
        </div>
      }
    >
      {customer ? (
        <div className="space-y-6">
          {/* Waste Objects / Streams Tracker */}
          <Card className="shadow-xs print:hidden">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Recycle className="h-4 w-4 text-primary" />
                Waste Objects &amp; Material Stream Tracker
              </CardTitle>
              <CardDescription className="text-xs">
                Breakdown of waste materials collected and diverted for recycling
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {streamSummary.map((item) => {
                const pct = item.collectedKg
                  ? Math.round((item.divertedKg / item.collectedKg) * 100)
                  : 0;
                return (
                  <div
                    key={item.stream}
                    className="rounded-md border border-border p-3 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-foreground">{item.stream}</span>
                      <Badge variant="secondary" className="text-[10px]">
                        {pct}% diverted
                      </Badge>
                    </div>
                    <p className="text-muted-foreground">
                      Collected:{" "}
                      <span className="font-medium text-foreground">
                        {item.collectedKg.toLocaleString()} kg
                      </span>
                    </p>
                    <Progress value={pct} className="h-1.5" />
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Client-Ready Watermarked Receipt / Statement */}
          <Card className="relative overflow-hidden border-2 border-border bg-card shadow-sm print:border print:shadow-none">
            <OfficialWatermark label="Green Intelligence MOMBASA" sublabel="CLIENT SERVICE RECEIPT" />
            <CardHeader className="relative z-10 border-b border-dashed border-border pb-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <GreenLedgerLogo subtitle="Client Waste Service Receipt" />
                  <p className="text-xs font-medium pt-1">{settings.companyName}</p>
                  <p className="text-[11px] text-muted-foreground">{settings.depotAddress}</p>
                </div>
                <div className="text-right text-xs space-y-1">
                  <Badge>Account #{customer.id.toUpperCase()}</Badge>
                  <p className="font-semibold text-foreground pt-1">{customer.name}</p>
                  <p className="text-muted-foreground">
                    {customer.address} ({customer.district})
                  </p>
                </div>
              </div>
            </CardHeader>

            <CardContent className="relative z-10 p-6 space-y-5">
              <div className="grid gap-3 sm:grid-cols-4 text-xs">
                <div className="rounded-md border border-border bg-background/80 p-3">
                  <p className="text-muted-foreground">Service Plan</p>
                  <p className="mt-1 font-semibold">{customer.agreement.planName}</p>
                </div>
                <div className="rounded-md border border-border bg-background/80 p-3">
                  <p className="text-muted-foreground">Pickup Frequency</p>
                  <p className="mt-1 font-semibold">{customer.agreement.frequency}</p>
                </div>
                <div className="rounded-md border border-border bg-background/80 p-3">
                  <p className="text-muted-foreground flex items-center gap-1">
                    <Recycle className="h-3.5 w-3.5 text-primary" />
                    Diversion Rate
                  </p>
                  <p className="mt-1 text-lg font-bold text-primary">{diversionRate}%</p>
                </div>
                <div className="rounded-md border border-primary/30 bg-secondary/50 p-3">
                  <p className="text-muted-foreground">Monthly Fee</p>
                  <p className="mt-1 text-lg font-bold text-primary">
                    {formatCurrency(customer.agreement.monthlyFeeUsd, settings.currency)}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold mb-2 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  Verified Collection &amp; Recycling Records
                </p>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Waste Material</TableHead>
                      <TableHead className="text-right">Collected (kg)</TableHead>
                      <TableHead className="text-right">Diverted (kg)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {customer.wasteRecords.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell className="text-xs">{r.date}</TableCell>
                        <TableCell className="text-xs">{r.stream}</TableCell>
                        <TableCell className="text-right text-xs">
                          {r.collectedKg.toLocaleString()} kg
                        </TableCell>
                        <TableCell className="text-right text-xs font-medium text-primary">
                          {r.divertedToRecyclingKg.toLocaleString()} kg
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            No customer records available.
          </CardContent>
        </Card>
      )}
    </AppShell>
  );
}
