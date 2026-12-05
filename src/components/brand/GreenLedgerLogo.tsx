import { cn } from "@/lib/utils";

interface GreenLedgerLogoProps {
  className?: string;
  showText?: boolean;
  subtitle?: string;
}

export function GreenLedgerLogo({
  className,
  showText = true,
  subtitle = "Mombasa Waste SaaS",
}: GreenLedgerLogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5 overflow-hidden", className)}>
      <img
        src="/logo.svg"
        alt="Green Intelligence logo"
        className="h-8 w-8 shrink-0 rounded-md shadow-xs"
      />
      {showText && (
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-tight text-foreground">
            Green Intelligence
          </p>
          {subtitle && <p className="truncate text-[11px] text-muted-foreground">{subtitle}</p>}
        </div>
      )}
    </div>
  );
}
