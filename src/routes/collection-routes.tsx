import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, CheckCircle2, Clock, Navigation, Truck } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { RouteTrackerMap } from "@/components/routes/RouteTrackerMap";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { usePlatform } from "@/store/platform-context";

export const Route = createFileRoute("/collection-routes")({
  head: () => ({
    meta: [
      { title: "Collection Routes | Green Intelligence" },
      {
        name: "description",
        content:
          "Track live Mombasa waste collection routes moving between districts, vehicles, and stop ETAs.",
      },
    ],
  }),
  component: CollectionRoutesPage,
});

function CollectionRoutesPage() {
  const { routes, settings, advanceRouteProgress } = usePlatform();
  const [selectedRouteId, setSelectedRouteId] = useState(routes[0]?.id ?? "");

  const selectedRoute = routes.find((r) => r.id === selectedRouteId) ?? routes[0];

  return (
    <AppShell
      title="Collection Routes & Fleet Movement"
      subtitle="Monitor Mombasa collection vehicles moving between districts and update stop progress for clients."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Route List */}
        <Card className="lg:col-span-4 shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Active Mombasa Routes</CardTitle>
            <CardDescription className="text-xs">
              Select a route to inspect movement & advance stops
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {routes.map((rt) => (
              <div
                key={rt.id}
                onClick={() => setSelectedRouteId(rt.id)}
                className={`cursor-pointer rounded-md border p-3 transition-colors ${
                  selectedRoute?.id === rt.id
                    ? "border-primary bg-secondary/40"
                    : "border-border hover:bg-muted/40"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-primary">
                      {rt.code} · {rt.vehiclePlate}
                    </p>
                    <p className="text-sm font-semibold">{rt.name}</p>
                  </div>
                  <Badge
                    variant={
                      rt.status === "Completed"
                        ? "default"
                        : rt.status === "In Transit"
                          ? "secondary"
                          : "outline"
                    }
                    className="text-[11px]"
                  >
                    {rt.status}
                  </Badge>
                </div>

                <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Navigation className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span>
                    {rt.status === "Completed"
                      ? "All stops completed"
                      : `${rt.fromArea} → ${rt.toArea}`}
                  </span>
                </div>

                <div className="mt-2.5 space-y-1">
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>Driver: {rt.driverName}</span>
                    <span>{rt.progressPercent}%</span>
                  </div>
                  <Progress value={rt.progressPercent} className="h-1.5" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Selected Route Map & Stop Timeline */}
        <Card className="lg:col-span-8 shadow-xs">
          {selectedRoute && (
            <>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Truck className="h-4 w-4 text-primary" />
                      {selectedRoute.name} ({selectedRoute.code})
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Vehicle {selectedRoute.vehiclePlate} · Driver {selectedRoute.driverName} ·
                      Currently: {selectedRoute.fromArea} → {selectedRoute.toArea}
                    </CardDescription>
                  </div>
                  <Button
                    size="sm"
                    className="h-8 text-xs gap-1.5"
                    disabled={selectedRoute.status === "Completed"}
                    onClick={() => advanceRouteProgress(selectedRoute.id)}
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                    {selectedRoute.status === "Completed"
                      ? "Route Completed"
                      : "Simulate Next Stop"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <RouteTrackerMap
                  route={selectedRoute}
                  depotLat={settings.depotLatitude}
                  depotLng={settings.depotLongitude}
                />

                <div className="space-y-2.5">
                  <p className="text-xs font-semibold">
                    Route Stop Sequence (Area-to-Area Movement)
                  </p>
                  {selectedRoute.stops.map((stop) => (
                    <div
                      key={stop.id}
                      className="flex items-center justify-between gap-3 rounded-md border border-border p-3 text-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                            stop.status === "Completed"
                              ? "bg-primary text-primary-foreground"
                              : stop.status === "En Route"
                                ? "bg-emerald-600 text-white"
                                : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {stop.order}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold truncate">{stop.locationName}</p>
                          <p className="text-[11px] text-muted-foreground">
                            Area: {stop.district} · Est.{" "}
                            {stop.estimatedKg > 0
                              ? `${stop.estimatedKg.toLocaleString()} kg`
                              : "Depot Dispatch"}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0 space-y-1">
                        <Badge
                          variant={
                            stop.status === "Completed"
                              ? "default"
                              : stop.status === "En Route"
                                ? "secondary"
                                : "outline"
                          }
                          className="text-[10px]"
                        >
                          {stop.status === "Completed" && <CheckCircle2 className="mr-1 h-3 w-3" />}
                          {stop.status === "En Route" && <Truck className="mr-1 h-3 w-3" />}
                          {stop.status === "Scheduled" && <Clock className="mr-1 h-3 w-3" />}
                          {stop.status}
                        </Badge>
                        <p className="text-[11px] text-muted-foreground">{stop.etaTime}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
