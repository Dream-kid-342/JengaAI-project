import React, { useMemo, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  BarChart3,
  Bell,
  Building2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileSpreadsheet,
  FileText,
  Kanban,
  LayoutDashboard,
  Menu,
  Search,
  Settings,
  Sparkles,
  Truck,
  Users,
  X,
} from "lucide-react";
import { GreenLedgerLogo } from "@/components/brand/GreenLedgerLogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { usePlatform } from "@/store/platform-context";

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  matchPrefix?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard },
  { label: "Business Discovery", to: "/discovery", icon: Compass },
  {
    label: "Business Intelligence",
    to: "/intelligence",
    icon: Building2,
    matchPrefix: "/intelligence",
  },
  { label: "Lead Management", to: "/leads", icon: Kanban },
  { label: "AI Intelligence", to: "/ai", icon: Sparkles },
  { label: "CRM / Customers", to: "/customers", icon: Users },
  { label: "Collection Routes", to: "/collection-routes", icon: Truck },
  { label: "Quotations", to: "/quotations", icon: FileText },
  { label: "Reports & Analytics", to: "/reports", icon: BarChart3 },
  { label: "Settings", to: "/settings", icon: Settings },
];

const CLIENT_NAV_ITEMS: NavItem[] = [
  { label: "Client Portal & Route", to: "/client", icon: Truck },
];

interface AppShellProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function AppShell({ title, subtitle, actions, children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const {
    businesses,
    leads,
    customers,
    quotations,
    notifications,
    settings,
    markAllNotificationsRead,
    markNotificationRead,
    setPortalMode,
  } = usePlatform();

  const isClientRoute = pathname.startsWith("/client");
  const activeNavItems = isClientRoute ? CLIENT_NAV_ITEMS : NAV_ITEMS;

  const handleTogglePortal = (isMobile = false) => {
    if (isMobile) setMobileOpen(false);
    if (isClientRoute) {
      setPortalMode("admin");
      navigate({ to: "/" });
    } else {
      setPortalMode("client");
      navigate({ to: "/client" });
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { label: string; sub: string; type: string; to: string }[] = [];

    businesses.forEach((b) => {
      if (
        b.name.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.district.toLowerCase().includes(q)
      ) {
        results.push({
          label: b.name,
          sub: `${b.category} · ${b.district}`,
          type: "Business",
          to: `/intelligence/${b.id}`,
        });
      }
    });

    leads.forEach((l) => {
      if (l.businessName.toLowerCase().includes(q) || l.contactName.toLowerCase().includes(q)) {
        results.push({
          label: l.businessName,
          sub: `Lead (${l.stage}) · ${l.contactName}`,
          type: "Lead",
          to: "/leads",
        });
      }
    });

    customers.forEach((c) => {
      if (c.name.toLowerCase().includes(q)) {
        results.push({
          label: c.name,
          sub: `Customer · ${c.agreement.planName}`,
          type: "Customer",
          to: "/customers",
        });
      }
    });

    quotations.forEach((qt) => {
      if (qt.quoteNumber.toLowerCase().includes(q) || qt.businessName.toLowerCase().includes(q)) {
        results.push({
          label: `${qt.quoteNumber} — ${qt.businessName}`,
          sub: `Quotation (${qt.status})`,
          type: "Quotation",
          to: "/quotations",
        });
      }
    });

    return results.slice(0, 8);
  }, [searchQuery, businesses, leads, customers, quotations]);

  const isNavActive = (item: NavItem) => {
    if (item.to === "/") return pathname === "/";
    if (item.matchPrefix) return pathname.startsWith(item.matchPrefix);
    return pathname === item.to || pathname.startsWith(`${item.to}/`);
  };

  const renderNavLinks = (isMobile = false) => (
    <nav className="flex-1 space-y-1 px-2.5 py-3">
      {activeNavItems.map((item) => {
        const Icon = item.icon;
        const active = isNavActive(item);
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={() => isMobile && setMobileOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold"
                : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
              collapsed && !isMobile && "justify-center px-2",
            )}
            title={collapsed && !isMobile ? item.label : undefined}
          >
            <Icon
              className={cn("h-4 w-4 shrink-0", active ? "text-primary" : "text-muted-foreground")}
            />
            {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col border-r border-sidebar-border bg-sidebar transition-all duration-200 shrink-0 sticky top-0 h-screen",
          collapsed ? "w-[68px]" : "w-64",
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-sidebar-border px-3.5">
          <Link to="/" className="overflow-hidden">
            <GreenLedgerLogo showText={!collapsed} />
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        {renderNavLinks(false)}

        <div className="border-t border-sidebar-border p-3 space-y-2.5">
          {!collapsed ? (
            <div className="rounded-md bg-secondary/70 p-2.5 text-xs">
              <div className="flex items-center justify-between font-medium text-secondary-foreground">
                <span>{isClientRoute ? "Client Mode" : "Central Hub"}</span>
                <span className="h-2 w-2 rounded-full bg-primary" />
              </div>
              <p className="mt-1 truncate text-[11px] text-muted-foreground">
                {settings.depotName}
              </p>
            </div>
          ) : (
            <div className="flex justify-center" title={settings.depotName}>
              <FileSpreadsheet className="h-4 w-4 text-primary" />
            </div>
          )}
          <Button
            variant={isClientRoute ? "default" : "outline"}
            size="sm"
            className={cn("w-full h-8 text-xs gap-1.5", collapsed && "px-0 justify-center")}
            onClick={() => handleTogglePortal(false)}
            title={isClientRoute ? "Switch to Admin View" : "Switch to Client View"}
          >
            <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" />
            {!collapsed && (
              <span className="truncate">
                {isClientRoute ? "Switch to Admin" : "Switch to Client"}
              </span>
            )}
          </Button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 flex w-64 flex-col bg-sidebar border-r border-sidebar-border">
            <div className="flex h-14 items-center justify-between border-b border-sidebar-border px-4">
              <GreenLedgerLogo />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            {renderNavLinks(true)}
            <div className="border-t border-sidebar-border p-3">
              <Button
                variant={isClientRoute ? "default" : "outline"}
                size="sm"
                className="w-full h-9 text-xs gap-1.5"
                onClick={() => handleTogglePortal(true)}
              >
                <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" />
                <span>{isClientRoute ? "Switch to Admin View" : "Switch to Client View"}</span>
              </Button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-card/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-card/85 lg:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden shrink-0"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </Button>

            <Link to="/" className="lg:hidden shrink-0">
              <GreenLedgerLogo showText={false} />
            </Link>

            {/* Global Search */}
            <div className="relative w-56 sm:w-80">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => setTimeout(() => setSearchOpen(false), 180)}
                placeholder="Search businesses, leads, quotes..."
                className="h-9 pl-8 text-sm bg-muted/40"
              />
              {searchOpen && searchResults.length > 0 && (
                <div className="absolute left-0 top-10 z-50 w-full rounded-md border border-border bg-popover p-1 shadow-md">
                  {searchResults.map((res, idx) => (
                    <button
                      key={`${res.to}-${idx}`}
                      type="button"
                      onMouseDown={() => {
                        setSearchQuery("");
                        setSearchOpen(false);
                        navigate({ to: res.to });
                      }}
                      className="flex w-full items-center justify-between rounded-sm px-2.5 py-2 text-left text-xs hover:bg-accent"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="truncate font-medium text-foreground">{res.label}</p>
                        <p className="truncate text-[11px] text-muted-foreground">{res.sub}</p>
                      </div>
                      <Badge variant="outline" className="shrink-0 text-[10px]">
                        {res.type}
                      </Badge>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {settings.demoModeBannerVisible && (
              <Badge
                variant="secondary"
                className="hidden md:inline-flex text-[11px] font-medium border border-primary/20"
              >
                Demonstration Dataset
              </Badge>
            )}

            {/* Notifications */}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative h-9 w-9"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4 text-muted-foreground" />
                  {unreadCount > 0 && (
                    <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-primary" />
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80 p-0">
                <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
                  <span className="text-xs font-semibold">
                    Notifications ({unreadCount} unread)
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs text-primary hover:underline"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-border">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(n.id);
                        navigate({ to: n.href });
                      }}
                      className={cn(
                        "flex w-full flex-col gap-0.5 px-3.5 py-2.5 text-left transition-colors hover:bg-muted/60",
                        !n.read && "bg-secondary/40",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-foreground">{n.title}</span>
                        {!n.read && (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                        )}
                      </div>
                      <span className="text-[11px] text-muted-foreground">{n.description}</span>
                    </button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>

            {/* Profile Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-9 gap-2 px-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                    AH
                  </div>
                  <div className="hidden text-left sm:block">
                    <p className="text-xs font-medium leading-none">
                      {settings.teamMembers[0] ?? "Amina Hassan"}
                    </p>
                    <p className="text-[10px] text-muted-foreground">Commercial Lead</p>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="text-xs">{settings.companyName}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate({ to: "/settings" })}>
                  Workspace Settings
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate({ to: "/reports" })}>
                  Reports & Exports
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate({ to: "/ai" })}>
                  AI Intelligence Centre
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Header & Actions */}
        <div className="border-b border-border bg-card px-4 py-4 lg:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-foreground">{title}</h1>
              {subtitle && <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
        </div>

        {/* Page Body */}
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
