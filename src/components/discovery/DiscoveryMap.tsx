import React, { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Building2, LocateFixed, MapPin, Minus, Plus, Sparkles, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Business } from "@/types/waste-platform";

interface DiscoveryMapProps {
  businesses: Business[];
  selectedBusinessId: string | null;
  onSelectBusiness: (id: string) => void;
  onSaveLead: (id: string) => void;
  savedBusinessIds: Set<string>;
  depotLat: number;
  depotLng: number;
  depotName: string;
  radiusKm: number;
}

const PRIORITY_COLORS = {
  High: { bg: "#155e42", ring: "#a7f3d0", label: "High Priority (80+)" },
  Medium: { bg: "#b45309", ring: "#fde68a", label: "Medium Priority (65-79)" },
  Low: { bg: "#475569", ring: "#cbd5e1", label: "Low Priority (<65)" },
};

export function DiscoveryMap({
  businesses,
  selectedBusinessId,
  onSelectBusiness,
  onSaveLead,
  savedBusinessIds,
  depotLat,
  depotLng,
  depotName,
  radiusKm,
}: DiscoveryMapProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  // Project lat/lng to SVG 800x520 coordinate space centered at Mombasa depot
  const project = (lat: number, lng: number) => {
    const cx = 400;
    const cy = 260;
    const scale = 4200; // ~1km ≈ 38px
    const x = cx + (lng - depotLng) * scale;
    const y = cy - (lat - depotLat) * scale;
    return { x, y };
  };

  const radiusPx = radiusKm * 38;
  const selectedBusiness = businesses.find((b) => b.id === selectedBusinessId) ?? null;

  return (
    <div className="relative flex h-[540px] w-full flex-col overflow-hidden rounded-lg border border-border bg-[#f1f5f3]">
      {/* Map Controls */}
      <div className="absolute right-3 top-3 z-20 flex flex-col gap-1.5">
        <Button
          size="icon"
          variant="secondary"
          className="h-8 w-8 bg-card shadow-sm border border-border"
          onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.25).toFixed(2))))}
          aria-label="Zoom in"
        >
          <Plus className="h-4 w-4" />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          className="h-8 w-8 bg-card shadow-sm border border-border"
          onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.25).toFixed(2))))}
          aria-label="Zoom out"
        >
          <Minus className="h-4 w-4" />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          className="h-8 w-8 bg-card shadow-sm border border-border"
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
          }}
          aria-label="Reset map view"
        >
          <LocateFixed className="h-4 w-4" />
        </Button>
      </div>

      {/* Legend */}
      <div className="absolute left-3 top-3 z-20 rounded-md border border-border bg-card/95 px-3 py-2 text-[11px] shadow-xs backdrop-blur">
        <p className="font-semibold text-foreground mb-1">Lead Priority</p>
        <div className="space-y-1">
          {(["High", "Medium", "Low"] as const).map((p) => (
            <div key={p} className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: PRIORITY_COLORS[p].bg }}
              />
              <span className="text-muted-foreground">{PRIORITY_COLORS[p].label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive SVG Map Canvas */}
      <div
        className="flex-1 cursor-grab active:cursor-grabbing select-none"
        onMouseDown={(e) => {
          setDragging(true);
          dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
        }}
        onMouseMove={(e) => {
          if (!dragging) return;
          setPan({
            x: e.clientX - dragStart.current.x,
            y: e.clientY - dragStart.current.y,
          });
        }}
        onMouseUp={() => setDragging(false)}
        onMouseLeave={() => setDragging(false)}
      >
        <svg viewBox="0 0 800 520" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <pattern id="cityGrid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#dce5e0" strokeWidth="1" />
            </pattern>
          </defs>

          <g
            transform={`translate(${400 + pan.x}, ${260 + pan.y}) scale(${zoom}) translate(-400, -260)`}
          >
            {/* Base Land & Grid */}
            <rect x="-400" y="-400" width="1600" height="1400" fill="#eef3f0" />
            <rect x="-400" y="-400" width="1600" height="1400" fill="url(#cityGrid)" />

            {/* Indian Ocean & Creeks */}
            <path
              d="M 590 -200 C 610 60, 620 220, 650 540 L 1100 540 L 1100 -200 Z"
              fill="#dbeafe"
              opacity="0.65"
            />
            <path
              d="M 280 420 C 360 390, 440 400, 600 440 L 600 540 L 280 540 Z"
              fill="#dbeafe"
              opacity="0.45"
            />

            {/* Arterial Roads (Nairobi Hwy, Malindi Rd, Links Rd, Likoni) */}
            <line x1="60" y1="180" x2="430" y2="290" stroke="#cbd5e1" strokeWidth="5" />
            <line x1="400" y1="260" x2="640" y2="60" stroke="#cbd5e1" strokeWidth="5" />
            <line x1="400" y1="290" x2="390" y2="470" stroke="#d1dbd6" strokeWidth="3.5" />
            <line x1="450" y1="230" x2="610" y2="180" stroke="#d1dbd6" strokeWidth="3" />

            {/* Mombasa District Labels */}
            <text x="530" y="195" fontSize="11" fill="#64748b" fontWeight="600">
              NYALI
            </text>
            <text x="565" y="95" fontSize="11" fill="#64748b" fontWeight="600">
              BAMBURI
            </text>
            <text x="385" y="335" fontSize="11" fill="#64748b" fontWeight="600">
              MOMBASA CBD
            </text>
            <text x="190" y="215" fontSize="11" fill="#64748b" fontWeight="600">
              CHANGAMWE
            </text>
            <text x="445" y="145" fontSize="11" fill="#64748b" fontWeight="600">
              KISAUNI
            </text>
            <text x="355" y="455" fontSize="11" fill="#64748b" fontWeight="600">
              LIKONI
            </text>

            {/* Search Area Boundary Circle */}
            <circle
              cx="400"
              cy="260"
              r={radiusPx}
              fill="#155e42"
              fillOpacity="0.06"
              stroke="#155e42"
              strokeWidth="1.8"
              strokeDasharray="6 4"
            />

            {/* Collection Depot Center Marker */}
            <g transform="translate(400, 260)">
              <circle r="11" fill="#0f172a" stroke="#ffffff" strokeWidth="2.5" />
              <circle r="4" fill="#34d399" />
              <text y="22" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">
                {depotName}
              </text>
            </g>

            {/* Business Markers */}
            {businesses.map((biz) => {
              const { x, y } = project(biz.latitude, biz.longitude);
              const isSelected = biz.id === selectedBusinessId;
              const palette = PRIORITY_COLORS[biz.priority];
              return (
                <g
                  key={biz.id}
                  transform={`translate(${x}, ${y})`}
                  className="cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectBusiness(biz.id);
                  }}
                >
                  {isSelected && (
                    <circle
                      r="17"
                      fill={palette.ring}
                      fillOpacity="0.65"
                      stroke={palette.bg}
                      strokeWidth="1.5"
                    />
                  )}
                  <circle
                    r={isSelected ? 10 : 8}
                    fill={palette.bg}
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                  <text y="3" textAnchor="middle" fontSize="8" fontWeight="700" fill="#ffffff">
                    {biz.scoreBreakdown.totalScore}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Selected Business Floating Card */}
      {selectedBusiness && (
        <div className="absolute bottom-3 left-3 right-3 z-20 rounded-lg border border-border bg-card p-3.5 shadow-md sm:left-auto sm:w-80">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />
                <p className="truncate text-sm font-semibold">{selectedBusiness.name}</p>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {selectedBusiness.category} · {selectedBusiness.district}
              </p>
            </div>
            <Badge className="shrink-0">Score {selectedBusiness.scoreBreakdown.totalScore}</Badge>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {selectedBusiness.distanceKm} km away
            </span>
            <span>
              Est. {selectedBusiness.estimatedWasteKgMin}–{selectedBusiness.estimatedWasteKgMax}{" "}
              kg/wk
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <Button asChild size="sm" variant="outline" className="h-8 flex-1 text-xs">
              <Link to="/intelligence/$businessId" params={{ businessId: selectedBusiness.id }}>
                <Sparkles className="mr-1 h-3.5 w-3.5" />
                Intelligence Profile
              </Link>
            </Button>
            <Button
              size="sm"
              className="h-8 flex-1 text-xs"
              disabled={savedBusinessIds.has(selectedBusiness.id)}
              onClick={() => onSaveLead(selectedBusiness.id)}
            >
              <UserPlus className="mr-1 h-3.5 w-3.5" />
              {savedBusinessIds.has(selectedBusiness.id) ? "Saved Lead" : "Save as Lead"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
