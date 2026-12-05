import { cn } from "@/lib/utils";

interface OfficialWatermarkProps {
  label?: string;
  sublabel?: string;
  className?: string;
}

export function OfficialWatermark({
  label = "Green Intelligence MOMBASA",
  sublabel = "OFFICIAL STATEMENT",
  className,
}: OfficialWatermarkProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none select-none absolute inset-0 overflow-hidden flex items-center justify-center z-0",
        className,
      )}
    >
      <div className="-rotate-30 flex flex-col items-center justify-center text-center opacity-[0.065]">
        <span className="text-4xl sm:text-5xl font-black tracking-[0.18em] text-primary whitespace-nowrap">
          {label}
        </span>
        <span className="mt-1 text-sm sm:text-base font-bold tracking-[0.35em] text-primary whitespace-nowrap">
          {sublabel}
        </span>
      </div>
    </div>
  );
}
