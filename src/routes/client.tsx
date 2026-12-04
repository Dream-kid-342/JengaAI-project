import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Navigation,
  Printer,
  Recycle,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { GreenLedgerLogo } from "@/components/brand/GreenLedgerLogo";
import { OfficialWatermark } from "@/components/brand/OfficialWatermark";
import { AppShell } from "@/components/layout/AppShell";
import { RouteTrackerMap } from "@/components/routes/RouteTrackerMap";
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

export const Route = createFileRoute("/client")({
  head: () => ({
    meta: [
      { title: "Client Portal | GreenLedger Mombasa" },
      {
        name: "description",
        content:
          "Client portal for live Mombasa waste collection route tracking, verified diversion records, and PDF receipts.",
      },
    ],
  }),
  component: ClientPortalPage,
});

function ClientPortalPage() {
  const { customers, routes, settings } = usePlatform();
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id ?? "");

  const customer = customers.find((c) => c.id === selectedCustomerId) ?? customers[0];

  const activeRoute = useMemo(() => {
    if (!customer) return routes[0];
    return routes.find((r) => r.stops.some((s) => s.customerId === customer.id)) ?? routes[0];
  }, [routes, customer]);

  const totalCollected = customer?.wasteRecords.reduce((s, r) => s + r.collectedKg, 0) ?? 0;
  const totalDiverted =
    customer?.wasteRecords.reduce((s, r) => s + r.divertedToRecyclingKg, 0) ?? 0;
  const diversionRate = totalCollected ? Math.round((totalDiverted / totalCollected) * 100) : 0;

  return (
    <AppShell
      title="Client Service Portal"
      subtitle="Live collection truck movement, pickup schedule, verified diversion metrics, and official PDF receipts."
      actions={
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <Select value={customer?.id} onValueChange={setSelectedCustomerId}>
            <SelectTrigger className="h-9 w-[240px] bg-card text-xs">
              <SelectValue placeholder="Preview Client Account" />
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
          {/* Live Route Movement Card */}
          {activeRoute && (
            <Card className="shadow-xs print:hidden">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Truck className="h-4 w-4 text-primary" />
                      Live Collection Route Tracker ({activeRoute.code})
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Vehicle {activeRoute.vehiclePlate} · Driver {activeRoute.driverName} ·{" "}
                      {activeRoute.status === "Completed"
                        ? "All pickups completed today"
                        : `Currently moving from ${activeRoute.fromArea} → ${activeRoute.toArea}`}
                    </CardDescription>
                  </div>
                  <Badge className="text-xs">
                    <Navigation className="mr-1 h-3 w-3" />
                    {activeRoute.status} ({activeRoute.progressPercent}%)
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="grid gap-5 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <RouteTrackerMap
                    route={activeRoute}
                    depotLat={settings.depotLatitude}
                    depotLng={settings.depotLongitude}
                  />
                </div>
                <div className="lg:col-span-5 space-y-2.5">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium">Route Progress</span>
                      <span className="text-primary font-semibold">
                        {activeRoute.progressPercent}%
                      </span>
                    </div>
                    <Progress value={activeRoute.progressPercent} className="h-2" />
                  </div>
                  <div className="space-y-2 pt-1">
                    {activeRoute.stops.map((stop) => {
                      const isClientStop = stop.customerId === customer.id;
                      return (
                        <div
                          key={stop.id}
                          className={`flex items-center justify-between rounded-md border p-2.5 text-xs ${
                            isClientStop ? "border-primary bg-secondary/40" : "border-border"
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <p className="font-semibold truncate">
                              {stop.order}. {stop.locationName}
                              {isClientStop && " (Your Location)"}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              {stop.district} · {stop.etaTime}
                            </p>
                          </div>
                          <Badge
                            variant={
                              stop.status === "Completed"
                                ? "default"
                                : stop.status === "En Route"
                                  ? "secondary"
                                  : "outline"
                            }
                            className="shrink-0 text-[10px]"
                          >
                            {stop.status === "Completed" && (
                              <CheckCircle2 className="mr-1 h-3 w-3" />
                            )}
                            {stop.status === "En Route" && <Truck className="mr-1 h-3 w-3" />}
                            {stop.status === "Scheduled" && <Clock className="mr-1 h-3 w-3" />}
                            {stop.status}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Client-Ready Watermarked Receipt / Statement */}
          <Card className="relative overflow-hidden border-2 border-border bg-card shadow-sm print:border print:shadow-none">
            <OfficialWatermark label="GREENLEDGER MOMBASA" sublabel="CLIENT SERVICE RECEIPT" />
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
                  Verified Collection & Recycling Records
                </p>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Waste Stream</TableHead>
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
