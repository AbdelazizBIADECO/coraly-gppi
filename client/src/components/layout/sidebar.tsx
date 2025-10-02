import { useState } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Briefcase,
  GitCompare,
  Search,
  Target,
  Bell,
  Settings,
  Menu,
  ChevronLeft,
  Compass,
  Newspaper
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface SidebarProps {
  className?: string;
}

const workspace = [
  { name: "Hub", href: "/", icon: LayoutDashboard },
  { name: "Explorer", href: "/explorer", icon: Compass },
  { name: "Portfolios", href: "/portfolios", icon: Briefcase },
  { name: "Compare Studio", href: "/compare", icon: GitCompare },
  { name: "Benchmarks", href: "/benchmarks", icon: Target },
  { name: "Global News", href: "/news/global", icon: Newspaper, fullName: "Global Portal News" },
];

const admin = [
  { name: "Alerts", href: "/alerts", icon: Bell },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar({ className }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [location] = useLocation();

  const NavItem = ({ item, isActive }: { item: any; isActive: boolean }) => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link href={item.href}>
          <div
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-md cursor-pointer transition-colors",
              isActive 
                ? "bg-accent text-accent-foreground" 
                : "hover:bg-accent hover:text-accent-foreground"
            )}
            data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
            aria-label={item.fullName || item.name}
            title={item.fullName || item.name}
          >
            <item.icon className="w-4 h-4 flex-shrink-0" />
            {!isCollapsed && (
              <span className="text-sm font-medium truncate">{item.name}</span>
            )}
          </div>
        </Link>
      </TooltipTrigger>
      <TooltipContent side="right" className="ml-2">
        <p>{item.fullName || item.name}</p>
      </TooltipContent>
    </Tooltip>
  );

  const NavSection = ({ title, items }: { title: string; items: any[] }) => (
    <div className="space-y-1">
      {!isCollapsed && (
        <p className="text-xs font-medium text-muted-foreground px-3 pb-2 uppercase tracking-wider">
          {title}
        </p>
      )}
      {items.map((item) => (
        <NavItem
          key={item.href}
          item={item}
          isActive={location === item.href}
        />
      ))}
    </div>
  );

  return (
    <TooltipProvider>
      <nav
        className={cn(
          "bg-card border-r border-border flex-shrink-0 transition-all duration-300 relative",
          isCollapsed ? "w-16" : "w-60",
          className
        )}
        data-testid="sidebar"
      >
      <div className="flex flex-col h-full">
        {/* Logo & Brand */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-primary-foreground font-bold text-sm">C</span>
            </div>
            {!isCollapsed && (
              <div>
                <h1 className="font-semibold text-sm text-foreground">Coraly GPPI</h1>
                <p className="text-xs text-muted-foreground">Platform</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 p-2 space-y-6 overflow-y-auto custom-scrollbar">
          <NavSection title="Workspace" items={workspace} />
          <NavSection title="Admin" items={admin} />
        </div>

        {/* User Profile */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-secondary rounded-full flex-shrink-0" />
            {!isCollapsed && (
              <div className="truncate">
                <p className="text-sm font-medium text-foreground">John Doe</p>
                <p className="text-xs text-muted-foreground">Enterprise</p>
              </div>
            )}
          </div>
        </div>

        {/* Collapse Toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-20 h-6 w-6 rounded-full border border-border bg-card shadow-md"
          data-testid="sidebar-toggle"
        >
          {isCollapsed ? (
            <Menu className="w-3 h-3" />
          ) : (
            <ChevronLeft className="w-3 h-3" />
          )}
        </Button>
      </div>
    </nav>
    </TooltipProvider>
  );
}
