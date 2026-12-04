import type { CollectionRoute } from "@/types/waste-platform";

interface RouteTrackerMapProps {
  route: CollectionRoute;
  depotLat: number;
  depotLng: number;
}

export function RouteTrackerMap({ route, depotLat, depotLng }: RouteTrackerMapProps) {
  const project = (lat: number, lng: number) => {
    const cx = 400;
    const cy = 220;
    const scale = 4200;
    const x = cx + (lng - depotLng) * scale;
    const y = cy - (lat - depotLat) * scale;
    return { x, y };
  };

  const projectedStops = route.stops.map((stop) => ({
    ...stop,
    ...project(stop.latitude, stop.longitude),
  }));

  // Compute live truck marker position between previous completed stop and current En Route stop
  const activeIdx = Math.min(route.currentSegmentIndex, projectedStops.length - 1);
  const prevIdx = Math.max(0, activeIdx - 1);
  const fromStop = projectedStops[prevIdx];
  const toStop = projectedStops[activeIdx];
  const truckX =
    route.status === "Completed" ? toStop.x : fromStop.x + (toStop.x - fromStop.x) * 0.58;
  const truckY =
    route.status === "Completed" ? toStop.y : fromStop.y + (toStop.y - fromStop.y) * 0.58;

  return (
    <div className="relative h-[320px] w-full overflow-hidden rounded-lg border border-border bg-[#eef3f0]">
      <div className="absolute left-3 top-3 z-10 rounded-md border border-border bg-card/95 px-3 py-1.5 text-xs shadow-xs backdrop-blur">
        <span className="font-semibold text-primary">{route.vehiclePlate}</span>
        <span className="mx-1.5 text-muted-foreground">·</span>
        <span className="text-foreground">
          {route.status === "Completed"
            ? "Route Completed"
            : `Moving: ${route.fromArea} → ${route.toArea}`}
        </span>
      </div>

      <svg viewBox="0 0 800 440" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="routeGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#dce5e0" strokeWidth="1" />
          </pattern>
        </defs>

        <rect width="800" height="440" fill="#eef3f0" />
        <rect width="800" height="440" fill="url(#routeGrid)" />

        {/* Indian Ocean & Creeks */}
        <path
          d="M 590 -40 C 610 80, 620 220, 650 480 L 850 480 L 850 -40 Z"
          fill="#dbeafe"
          opacity="0.65"
        />

        {/* District Labels */}
        <text x="530" y="160" fontSize="10" fill="#64748b" fontWeight="600">
          NYALI
        </text>
        <text x="565" y="70" fontSize="10" fill="#64748b" fontWeight="600">
          BAMBURI
        </text>
        <text x="385" y="295" fontSize="10" fill="#64748b" fontWeight="600">
          MOMBASA CBD
        </text>
        <text x="190" y="185" fontSize="10" fill="#64748b" fontWeight="600">
          CHANGAMWE
        </text>
        <text x="445" y="115" fontSize="10" fill="#64748b" fontWeight="600">
          KISAUNI
        </text>

        {/* Route Segments */}
        {projectedStops.map((stop, idx) => {
          if (idx === 0) return null;
          const prev = projectedStops[idx - 1];
          const isCompleted = stop.status === "Completed";
          const isEnRoute = stop.status === "En Route";
          return (
            <line
              key={`seg-${stop.id}`}
              x1={prev.x}
              y1={prev.y}
              x2={stop.x}
              y2={stop.y}
              stroke={isCompleted ? "#154734" : isEnRoute ? "#10b981" : "#94a3b8"}
              strokeWidth={isEnRoute ? 4 : 3}
              strokeDasharray={isCompleted ? undefined : "7 5"}
            />
          );
        })}

        {/* Stop Markers */}
        {projectedStops.map((stop) => {
          const fill =
            stop.status === "Completed"
              ? "#154734"
              : stop.status === "En Route"
                ? "#059669"
                : "#64748b";
          return (
            <g key={stop.id} transform={`translate(${stop.x}, ${stop.y})`}>
              <circle r="10" fill={fill} stroke="#ffffff" strokeWidth="2.5" />
              <text y="3.5" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff">
                {stop.order}
              </text>
              <text y="21" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#0f172a">
                {stop.district}
              </text>
            </g>
          );
        })}

        {/* Live Vehicle Marker */}
        {route.status !== "Completed" && (
          <g transform={`translate(${truckX}, ${truckY})`}>
            <circle r="14" fill="#10b981" fillOpacity="0.25" />
            <circle r="8" fill="#0f172a" stroke="#34d399" strokeWidth="2.5" />
            <text y="-14" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0f172a">
              {route.vehiclePlate}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
