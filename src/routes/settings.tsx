import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { RotateCcw, Save, Sliders, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { usePlatform } from "@/store/platform-context";
import type { PlatformSettings } from "@/types/waste-platform";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings | Green Intelligence" },
      {
        name: "description",
        content:
          "Configure collection depot coordinates, AI lead scoring weights, team members, and demonstration data.",
      },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { settings, updateSettings, resetDemoData } = usePlatform();

  const [companyName, setCompanyName] = useState(settings.companyName);
  const [depotName, setDepotName] = useState(settings.depotName);
  const [depotAddress, setDepotAddress] = useState(settings.depotAddress);
  const [defaultRadiusKm, setDefaultRadiusKm] = useState(String(settings.defaultRadiusKm));
  const [currency, setCurrency] = useState<PlatformSettings["currency"]>(settings.currency);
  const [weights, setWeights] = useState(settings.aiScoringWeights);
  const [demoBanner, setDemoBanner] = useState(settings.demoModeBannerVisible);
  const [newMember, setNewMember] = useState("");

  const weightSum =
    weights.businessType +
    weights.businessSize +
    weights.wasteCompatibility +
    weights.distance +
    weights.collectionPotential;

  const handleSave = () => {
    updateSettings({
      companyName,
      depotName,
      depotAddress,
      defaultRadiusKm: Math.max(1, Number(defaultRadiusKm) || 12),
      currency,
      aiScoringWeights: weights,
      demoModeBannerVisible: demoBanner,
    });
  };

  return (
    <AppShell
      title="Workspace Settings"
      subtitle="Configure depot parameters, AI lead scoring weights, team roster, and demonstration dataset."
      actions={
        <Button size="sm" className="h-9 gap-1.5" onClick={handleSave}>
          <Save className="h-4 w-4" />
          Save Changes
        </Button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Organization & Depot */}
        <Card className="lg:col-span-6 shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Organization & Collection Depot</CardTitle>
            <CardDescription className="text-xs">
              Used for distance scoring and quotation headers
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <Label className="text-xs">Company Name</Label>
              <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Primary Depot Name</Label>
              <Input value={depotName} onChange={(e) => setDepotName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Depot Address</Label>
              <Input value={depotAddress} onChange={(e) => setDepotAddress(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Default Discovery Radius (km)</Label>
                <Input
                  type="number"
                  value={defaultRadiusKm}
                  onChange={(e) => setDefaultRadiusKm(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Currency</Label>
                <Select
                  value={currency}
                  onValueChange={(v) => setCurrency(v as PlatformSettings["currency"])}
                >
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="KES">KES (Kenyan Shilling)</SelectItem>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="EUR">EUR (€)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center justify-between rounded-md border border-border p-3">
              <div>
                <p className="font-medium">Show Demonstration Dataset Badge</p>
                <p className="text-[11px] text-muted-foreground">
                  Displays indicator in top navigation bar
                </p>
              </div>
              <Switch checked={demoBanner} onCheckedChange={setDemoBanner} />
            </div>
          </CardContent>
        </Card>

        {/* AI Scoring Weights */}
        <Card className="lg:col-span-6 shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Sliders className="h-4 w-4 text-primary" />
              AI Lead Scoring Weights
            </CardTitle>
            <CardDescription className="text-xs">
              Saving recalculates all business opportunity scores (Current sum: {weightSum}%)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            {(
              [
                ["businessType", "Business Type Weight (%)"],
                ["businessSize", "Business Size Weight (%)"],
                ["wasteCompatibility", "Waste Compatibility Weight (%)"],
                ["distance", "Depot Distance Weight (%)"],
                ["collectionPotential", "Collection Potential Weight (%)"],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="grid grid-cols-3 items-center gap-3">
                <Label className="col-span-2 text-xs">{label}</Label>
                <Input
                  type="number"
                  value={weights[key]}
                  onChange={(e) =>
                    setWeights((prev) => ({
                      ...prev,
                      [key]: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Team Members */}
        <Card className="lg:col-span-6 shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              Commercial Collectors & Team
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex flex-wrap gap-2">
              {settings.teamMembers.map((member) => (
                <div
                  key={member}
                  className="rounded-md border border-border bg-secondary/40 px-3 py-1.5 font-medium"
                >
                  {member}
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={newMember}
                onChange={(e) => setNewMember(e.target.value)}
                placeholder="Add team member name..."
                className="h-8 text-xs"
              />
              <Button
                size="sm"
                variant="outline"
                className="h-8 text-xs"
                onClick={() => {
                  if (!newMember.trim()) return;
                  updateSettings({
                    teamMembers: [...settings.teamMembers, newMember.trim()],
                  });
                  setNewMember("");
                }}
              >
                Add
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card className="lg:col-span-6 shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Demonstration Data Management</CardTitle>
            <CardDescription className="text-xs">
              Restore the initial demonstration dataset if you want a clean slate after testing
              scans, leads, or quotations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={resetDemoData}>
              <RotateCcw className="h-4 w-4" />
              Reset Demonstration Dataset
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
