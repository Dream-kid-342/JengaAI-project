import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight,
  Building2,
  Lock,
  Mail,
  MapPin,
  Phone,
  Recycle,
  ShieldCheck,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { GreenLedgerLogo } from "@/components/brand/GreenLedgerLogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePlatform } from "@/store/platform-context";
import type { PortalMode, SaasPlanId } from "@/types/waste-platform";

const MOMBASA_DISTRICTS = ["Mombasa CBD", "Nyali", "Changamwe", "Bamburi", "Kisauni", "Likoni"];

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>) => ({
    tab: search.tab === "signup" ? ("signup" as const) : ("signin" as const),
    plan:
      search.plan === "trial" ||
      search.plan === "starter" ||
      search.plan === "pro" ||
      search.plan === "max"
        ? (search.plan as SaasPlanId)
        : ("trial" as SaasPlanId),
  }),
  head: () => ({
    meta: [
      { title: "Sign In & Sign Up | Green Intelligence SaaS" },
      {
        name: "description",
        content: "Sign in or onboard with your Mombasa location and monthly waste volume (kg).",
      },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { tab: initialTab, plan: initialPlan } = Route.useSearch();
  const { saasPlans, setPortalMode, createSaasTenant, onboardCustomer } = usePlatform();

  const [activeTab, setActiveTab] = useState<"signin" | "signup">(initialTab);

  // Sign In state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState<PortalMode>("client");

  // Sign Up / Onboarding state
  const [signupType, setSignupType] = useState<"client" | "customer">("client");
  const [fullName, setFullName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPhone, setSignupPhone] = useState("+254 7");
  const [district, setDistrict] = useState("Nyali");
  const [locationAddress, setLocationAddress] = useState("");
  const [monthlyWasteKg, setMonthlyWasteKg] = useState("4500");
  const [planId, setPlanId] = useState<SaasPlanId>(initialPlan);

  const routeForRole = (role: PortalMode) => {
    if (role === "saas_admin") return "/saas-admin";
    if (role === "customer") return "/customer";
    return "/dashboard";
  };

  const signInWithRole = (role: PortalMode, autoEmail: string, autoPass: string) => {
    setSelectedRole(role);
    setEmail(autoEmail);
    setPassword(autoPass);
    setPortalMode(role);
    const label =
      role === "saas_admin"
        ? "Signed in as SaaS Platform Admin"
        : role === "client"
          ? "Signed in as Client (Pollucare Mombasa)"
          : "Signed in as Customer (Naivas Nyali Centre)";
    toast.success(label);
    navigate({ to: routeForRole(role) });
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    const lower = email.toLowerCase();
    const role: PortalMode = lower.includes("superadmin")
      ? "saas_admin"
      : lower.includes("naivas") || lower.includes("customer")
        ? "customer"
        : selectedRole;
    setPortalMode(role);
    toast.success("Signed in");
    navigate({ to: routeForRole(role) });
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    const kg = Math.max(50, Number(monthlyWasteKg) || 1000);
    const addr = locationAddress.trim() || `${district} Commercial Area, Mombasa`;

    if (signupType === "client") {
      createSaasTenant({
        companyName: fullName.trim(),
        city: `Mombasa · ${district}`,
        locationAddress: addr,
        contactName: fullName.trim(),
        contactEmail: signupEmail.trim(),
        contactPhone: signupPhone.trim(),
        monthlyWasteKg: kg,
        planId,
        status: planId === "trial" ? "Trial" : "Active",
        trialEndsAt:
          planId === "trial"
            ? new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
            : undefined,
        activeCustomersCount: 0,
        activeRoutesCount: 1,
      });
      setPortalMode("client");
      navigate({ to: "/dashboard" });
    } else {
      onboardCustomer({
        businessName: fullName.trim(),
        district,
        address: addr,
        contactName: fullName.trim(),
        contactEmail: signupEmail.trim(),
        contactPhone: signupPhone.trim(),
        monthlyWasteKg: kg,
      });
      setPortalMode("customer");
      navigate({ to: "/customer" });
    }
  };

  const quickSignUp = (type: "client" | "customer") => {
    setSignupType(type);
    if (type === "client") {
      const demo = {
        name: "Pwani Coastal Waste Co.",
        email: "ops@pwanicoastal.co.ke",
        phone: "+254 712 480 220",
        dist: "Nyali",
        addr: "Links Road, near Nyali Cinemax",
        kg: 18500,
        plan: "pro" as SaasPlanId,
      };
      setFullName(demo.name);
      setSignupEmail(demo.email);
      setSignupPhone(demo.phone);
      setDistrict(demo.dist);
      setLocationAddress(demo.addr);
      setMonthlyWasteKg(String(demo.kg));
      setPlanId(demo.plan);
      createSaasTenant({
        companyName: demo.name,
        city: `Mombasa · ${demo.dist}`,
        locationAddress: demo.addr,
        contactName: demo.name,
        contactEmail: demo.email,
        contactPhone: demo.phone,
        monthlyWasteKg: demo.kg,
        planId: demo.plan,
        status: "Active",
        activeCustomersCount: 0,
        activeRoutesCount: 1,
      });
      setPortalMode("client");
      navigate({ to: "/dashboard" });
    } else {
      const demo = {
        name: "Reef Bistro Nyali",
        email: "kitchen@reefbistro.example.ke",
        phone: "+254 722 615 330",
        dist: "Nyali",
        addr: "Cement Silo Rd, Nyali",
        kg: 1600,
      };
      setFullName(demo.name);
      setSignupEmail(demo.email);
      setSignupPhone(demo.phone);
      setDistrict(demo.dist);
      setLocationAddress(demo.addr);
      setMonthlyWasteKg(String(demo.kg));
      onboardCustomer({
        businessName: demo.name,
        district: demo.dist,
        address: demo.addr,
        contactName: demo.name,
        contactEmail: demo.email,
        contactPhone: demo.phone,
        monthlyWasteKg: demo.kg,
      });
      setPortalMode("customer");
      navigate({ to: "/customer" });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-lg space-y-5">
        <div className="flex flex-col items-center text-center space-y-2">
          <Link to="/">
            <GreenLedgerLogo subtitle="Mombasa Waste Intelligence SaaS" />
          </Link>
          <Badge variant="secondary" className="text-[11px] font-medium">
            Demo Access · No Database Required
          </Badge>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "signin" | "signup")}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="signin">Sign In</TabsTrigger>
            <TabsTrigger value="signup">Sign Up (Onboarding)</TabsTrigger>
          </TabsList>

          {/* Sign In Tab */}
          <TabsContent value="signin">
            <Card className="shadow-sm border-border">
              <CardHeader className="space-y-1 pb-4">
                <CardTitle className="text-lg">Sign in to your account</CardTitle>
                <CardDescription className="text-xs">
                  Enter credentials or click a role below to autofill and launch its portal.
                </CardDescription>
              </CardHeader>

              <form onSubmit={handleSignIn}>
                <CardContent className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-xs">
                      Work Email
                    </Label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.co.ke"
                        className="h-9 pl-8 text-sm"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="password" className="text-xs">
                      Password
                    </Label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="h-9 pl-8 text-sm"
                        required
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full h-9 text-xs gap-1.5">
                    Sign In
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </CardContent>
              </form>

              <CardFooter className="flex flex-col gap-3 border-t border-border bg-muted/30 pt-4">
                <p className="text-[11px] font-medium text-muted-foreground">
                  Quick Demo Sign-In (Autofills &amp; Opens Portal)
                </p>
                <div className="grid w-full grid-cols-3 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-9 text-xs gap-1 bg-card px-2"
                    onClick={() =>
                      signInWithRole(
                        "saas_admin",
                        "superadmin@Green Intelligence.co.ke",
                        "saas-admin-2026",
                      )
                    }
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="truncate">SaaS Admin</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-9 text-xs gap-1 bg-card px-2"
                    onClick={() =>
                      signInWithRole("client", "amina.hassan@pollucare.co.ke", "client-demo-2026")
                    }
                  >
                    <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="truncate">Client</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-9 text-xs gap-1 bg-card px-2"
                    onClick={() =>
                      signInWithRole(
                        "customer",
                        "ops.nyali@naivas-demo.example.ke",
                        "customer-demo-2026",
                      )
                    }
                  >
                    <User className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="truncate">Customer</span>
                  </Button>
                </div>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* Sign Up / Onboarding Tab */}
          <TabsContent value="signup">
            <Card className="shadow-sm border-border">
              <CardHeader className="space-y-1 pb-4">
                <CardTitle className="text-lg">Create your Mombasa account</CardTitle>
                <CardDescription className="text-xs">
                  Tell us your name, contact details, exact Mombasa location, and monthly waste
                  volume in kg.
                </CardDescription>
              </CardHeader>

              <form onSubmit={handleSignUp}>
                <CardContent className="space-y-3.5 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      type="button"
                      variant={signupType === "client" ? "default" : "outline"}
                      size="sm"
                      className="h-9 text-xs gap-1.5"
                      onClick={() => setSignupType("client")}
                    >
                      <Building2 className="h-3.5 w-3.5" />
                      Waste Collector (Client)
                    </Button>
                    <Button
                      type="button"
                      variant={signupType === "customer" ? "default" : "outline"}
                      size="sm"
                      className="h-9 text-xs gap-1.5"
                      onClick={() => setSignupType("customer")}
                    >
                      <User className="h-3.5 w-3.5" />
                      Business Customer
                    </Button>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">
                      {signupType === "client"
                        ? "Waste Company / Contact Name"
                        : "Business Name / Contact"}
                    </Label>
                    <Input
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={
                        signupType === "client"
                          ? "e.g. Pwani Waste Haulers"
                          : "e.g. Reef Bistro Nyali"
                      }
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Email</Label>
                      <Input
                        type="email"
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                        placeholder="name@company.co.ke"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs flex items-center gap-1">
                        <Phone className="h-3 w-3 text-primary" />
                        Phone Number
                      </Label>
                      <Input
                        value={signupPhone}
                        onChange={(e) => setSignupPhone(e.target.value)}
                        placeholder="+254 712 345 678"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-primary" />
                        Mombasa Area / District
                      </Label>
                      <Select value={district} onValueChange={setDistrict}>
                        <SelectTrigger className="h-9 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {MOMBASA_DISTRICTS.map((d) => (
                            <SelectItem key={d} value={d}>
                              {d}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs flex items-center gap-1">
                        <Recycle className="h-3 w-3 text-primary" />
                        Monthly Waste (kg/month)
                      </Label>
                      <Input
                        type="number"
                        min={50}
                        value={monthlyWasteKg}
                        onChange={(e) => setMonthlyWasteKg(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">Exact Street / Landmark Location</Label>
                    <Input
                      value={locationAddress}
                      onChange={(e) => setLocationAddress(e.target.value)}
                      placeholder="e.g. Links Road, near Nyali Cinemax"
                      required
                    />
                  </div>

                  {signupType === "client" && (
                    <div className="space-y-1">
                      <Label className="text-xs">Subscription Plan</Label>
                      <Select value={planId} onValueChange={(v) => setPlanId(v as SaasPlanId)}>
                        <SelectTrigger className="h-9 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {saasPlans.map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                              {p.name} ({p.billingLabel})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <Button type="submit" className="w-full h-9 text-xs gap-1.5">
                    {signupType === "client"
                      ? "Create Client Account & Launch Workspace"
                      : "Register Business Location & Open Portal"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </CardContent>
              </form>

              <CardFooter className="flex flex-col gap-3 border-t border-border bg-muted/30 pt-4">
                <p className="text-[11px] font-medium text-muted-foreground">
                  Quick Demo Sign-Up (Autofills All Fields &amp; Opens Portal)
                </p>
                <div className="grid w-full grid-cols-2 gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-9 text-xs gap-1.5 bg-card"
                    onClick={() => quickSignUp("client")}
                  >
                    <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span>Client (Collector)</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-9 text-xs gap-1.5 bg-card"
                    onClick={() => quickSignUp("customer")}
                  >
                    <User className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span>Customer</span>
                  </Button>
                </div>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
