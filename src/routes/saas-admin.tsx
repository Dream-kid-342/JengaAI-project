import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Crown,
  DollarSign,
  Plus,
  ShieldCheck,
  Sparkles,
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
import { formatCurrency } from "@/lib/analytics-engine";
import { usePlatform } from "@/store/platform-context";
import type { SaasPlanId, SaasTenant } from "@/types/waste-platform";

export const Route = createFileRoute("/saas-admin")({
  head: () => ({
    meta: [
      { title: "SaaS Admin & Plans | Green Intelligence" },
      {
        name: "description",
        content:
          "Platform owner console for managing Green Intelligence subscription tiers and waste collection company clients.",
      },
    ],
  }),
  component: SaasAdminPage,
});

function SaasAdminPage() {
  const {
    saasPlans,
    saasTenants,
    settings,
    updateTenantPlan,
    updateTenantStatus,
    createSaasTenant,
  } = usePlatform();

  const [onboardOpen, setOnboardOpen] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [city, setCity] = useState("Mombasa · Nyali");
  const [locationAddress, setLocationAddress] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("+254 7");
  const [monthlyWasteKg, setMonthlyWasteKg] = useState("15000");
  const [planId, setPlanId] = useState<SaasPlanId>("trial");

  const planMap = useMemo(() => new Map(saasPlans.map((p) => [p.id, p])), [saasPlans]);

  const saasMetrics = useMemo(() => {
    const mrr = saasTenants.reduce((sum, t) => {
      if (t.status !== "Active") return sum;
      return sum + (planMap.get(t.planId)?.priceKes ?? 0);
    }, 0);
    const activeCount = saasTenants.filter((t) => t.status === "Active").length;
    const trialCount = saasTenants.filter((t) => t.status === "Trial").length;
    const totalRoutes = saasTenants.reduce((s, t) => s + t.activeRoutesCount, 0);
    return { mrr, activeCount, trialCount, totalRoutes };
  }, [saasTenants, planMap]);

  const handleOnboard = () => {
    if (!companyName.trim() || !contactName.trim()) return;
    createSaasTenant({
      companyName: companyName.trim(),
      city: city.trim() || "Mombasa",
      locationAddress: locationAddress.trim() || "Mombasa Industrial Zone",
      contactName: contactName.trim(),
      contactEmail: contactEmail.trim() || "admin@wasteco.example.ke",
      contactPhone: contactPhone.trim() || "+254 712 000 000",
      monthlyWasteKg: Math.max(100, Number(monthlyWasteKg) || 10000),
      planId,
      status: planId === "trial" ? "Trial" : "Active",
      trialEndsAt:
        planId === "trial"
          ? new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
          : undefined,
      activeCustomersCount: 0,
      activeRoutesCount: 1,
    });
    setCompanyName("");
    setContactName("");
    setContactEmail("");
    setOnboardOpen(false);
  };

  return (
    <AppShell
      title="SaaS Platform Admin"
      subtitle="Manage Green Intelligence subscription plans and onboarded waste-collection company clients."
      actions={
        <Button size="sm" className="h-9 gap-1.5" onClick={() => setOnboardOpen(true)}>
          <Plus className="h-4 w-4" />
          Onboard Client Company
        </Button>
      }
    >
      <div className="space-y-6">
        {/* SaaS KPI Strip */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="shadow-xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">SaaS Monthly Revenue</p>
                <p className="mt-1 text-2xl font-bold text-primary">
                  {formatCurrency(saasMetrics.mrr, settings.currency)}
                </p>
              </div>
              <DollarSign className="h-5 w-5 text-primary" />
            </CardContent>
          </Card>
          <Card className="shadow-xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Paid Client Companies</p>
                <p className="mt-1 text-2xl font-bold">{saasMetrics.activeCount}</p>
              </div>
              <Building2 className="h-5 w-5 text-primary" />
            </CardContent>
          </Card>
          <Card className="shadow-xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">1-Month Free Trials</p>
                <p className="mt-1 text-2xl font-bold">{saasMetrics.trialCount}</p>
              </div>
              <Sparkles className="h-5 w-5 text-primary" />
            </CardContent>
          </Card>
          <Card className="shadow-xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Subscribed Fleet Routes</p>
                <p className="mt-1 text-2xl font-bold">{saasMetrics.totalRoutes}</p>
              </div>
              <ShieldCheck className="h-5 w-5 text-primary" />
            </CardContent>
          </Card>
        </div>

        {/* 4 Subscription Tiers */}
        <div>
          <h2 className="text-sm font-semibold mb-3">Subscription Plans</h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {saasPlans.map((plan) => {
              const subscriberCount = saasTenants.filter((t) => t.planId === plan.id).length;
              return (
                <Card
                  key={plan.id}
                  className={`shadow-xs ${
                    plan.id === "pro" ? "border-primary/50 bg-secondary/20" : ""
                  }`}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base flex items-center gap-1.5">
                        {plan.id === "max" && <Crown className="h-4 w-4 text-primary" />}
                        {plan.name}
                      </CardTitle>
                      <Badge variant="secondary" className="text-[10px]">
                        {subscriberCount} client{subscriberCount !== 1 ? "s" : ""}
                      </Badge>
                    </div>
                    <p className="text-xl font-bold text-primary pt-1">{plan.billingLabel}</p>
                  </CardHeader>
                  <CardContent className="space-y-2 text-xs text-muted-foreground">
                    <p>{plan.description}</p>
                    <ul className="space-y-1 pt-1 text-[11px]">
                      <li className="flex items-center gap-1.5 text-foreground">
                        <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                        Up to {plan.maxDiscoveredBusinesses} businesses
                      </li>
                      <li className="flex items-center gap-1.5 text-foreground">
                        <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                        Up to {plan.maxFleetRoutes} fleet route(s)
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Subscribing Client Companies */}
        <Card className="shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">
              Client Waste Companies ({saasTenants.length})
            </CardTitle>
            <CardDescription className="text-xs">
              Assign subscription tiers, manage 1-month trials, and control account status
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Waste Company (Client)</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Mombasa Location</TableHead>
                  <TableHead>Monthly Waste</TableHead>
                  <TableHead>Subscription Plan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Customers / Routes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {saasTenants.map((tenant) => (
                  <TableRow key={tenant.id}>
                    <TableCell className="font-medium text-xs">
                      {tenant.companyName}
                      {tenant.trialEndsAt && tenant.status === "Trial" && (
                        <p className="text-[10px] text-muted-foreground">
                          Trial ends {tenant.trialEndsAt}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="text-xs">
                      <p>{tenant.contactName}</p>
                      <p className="text-[11px] text-muted-foreground">{tenant.contactEmail}</p>
                      <p className="text-[11px] text-muted-foreground">{tenant.contactPhone}</p>
                    </TableCell>
                    <TableCell className="text-xs">
                      <p className="font-medium text-foreground">{tenant.city}</p>
                      <p className="text-[11px] text-muted-foreground">{tenant.locationAddress}</p>
                    </TableCell>
                    <TableCell className="text-xs font-medium">
                      {(tenant.monthlyWasteKg ?? 0).toLocaleString()} kg/mo
                    </TableCell>
                    <TableCell>
                      <Select
                        value={tenant.planId}
                        onValueChange={(v) => updateTenantPlan(tenant.id, v as SaasPlanId)}
                      >
                        <SelectTrigger className="h-8 w-[170px] text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {saasPlans.map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                              {p.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={tenant.status}
                        onValueChange={(v) =>
                          updateTenantStatus(tenant.id, v as SaasTenant["status"])
                        }
                      >
                        <SelectTrigger className="h-8 w-[115px] text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Active">Active</SelectItem>
                          <SelectItem value="Trial">Trial</SelectItem>
                          <SelectItem value="Past Due">Past Due</SelectItem>
                          <SelectItem value="Suspended">Suspended</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-right text-xs">
                      {tenant.activeCustomersCount} customers · {tenant.activeRoutesCount} routes
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Onboard New Client Dialog */}
      <Dialog open={onboardOpen} onOpenChange={setOnboardOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Onboard Waste Company Client</DialogTitle>
            <DialogDescription>
              Create a new subscribing waste-collection organization on Green Intelligence.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2 text-xs">
            <div className="space-y-1">
              <Label className="text-xs">Company Name</Label>
              <Input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Mombasa Green Haulers"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">City / Region</Label>
                <Input value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Starting Plan</Label>
                <Select value={planId} onValueChange={(v) => setPlanId(v as SaasPlanId)}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {saasPlans.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Contact Person</Label>
                <Input
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Full name"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Work Email</Label>
                <Input
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="ops@company.co.ke"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Phone</Label>
                <Input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Monthly Waste (kg/mo)</Label>
                <Input
                  type="number"
                  value={monthlyWasteKg}
                  onChange={(e) => setMonthlyWasteKg(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Street / Depot Location</Label>
              <Input
                value={locationAddress}
                onChange={(e) => setLocationAddress(e.target.value)}
                placeholder="e.g. Links Road, Nyali"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOnboardOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleOnboard}>Onboard Client</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
