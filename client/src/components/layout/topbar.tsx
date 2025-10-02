import { useState } from "react";
import { useTheme } from "@/hooks/use-theme";
import { useSession } from "@/hooks/useSession";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import UpsellModal from "@/components/paywall/UpsellModal";
import { useMobileSidebar } from "./app-layout";
import { 
  Sun, 
  Moon, 
  Calendar, 
  Filter, 
  ChevronRight,
  Sparkles,
  Menu
} from "lucide-react";

interface TopbarProps {
  breadcrumbs?: { name: string; href?: string }[];
}

export default function Topbar({ breadcrumbs = [{ name: "Overview" }] }: TopbarProps) {
  const { theme, toggleTheme } = useTheme();
  const { user } = useSession();
  const [isUpsellOpen, setIsUpsellOpen] = useState(false);
  const { setIsMobileSidebarOpen } = useMobileSidebar();

  // Show upgrade CTA for Free and Pro users only (pro_single and pro_country)
  const showUpgradeCTA = user && (user.plan === 'free' || user.plan === 'pro_single' || user.plan === 'pro_country');
  
  const handleUpgradeClick = () => {
    console.log('Upgrade CTA clicked - source: header, variant: compare, plan:', user?.plan);
    setIsUpsellOpen(true);
  };

  const handleUpgrade = (planKey: string) => {
    console.log('Upgrade intent - source: header, variant: compare, from:', user?.plan, 'to:', planKey);
    // Future: POST /api/telemetry/upgrade-intent { source: 'header', variant: 'compare', currentPlan: user.plan, targetPlan: planKey }
    // Future: route to /checkout or /contact-sales
  };

  return (
    <header className="bg-card border-b border-border px-4 sm:px-6 py-3 sm:py-4" data-testid="topbar">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden"
            onClick={() => setIsMobileSidebarOpen(true)}
            data-testid="mobile-menu-button"
          >
            <Menu className="w-5 h-5" />
          </Button>

          {/* Breadcrumbs */}
          <nav className="flex items-center space-x-2 text-sm" data-testid="breadcrumbs">
            <span className="text-muted-foreground hidden sm:inline">Dashboard</span>
            <ChevronRight className="w-4 h-4 text-muted-foreground hidden sm:inline" />
            {breadcrumbs.map((crumb, index) => (
              <span key={index} className="font-medium text-foreground truncate">
                {crumb.name}
              </span>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          {/* Date Range */}
          <div className="hidden md:flex items-center gap-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <Select defaultValue="30d" data-testid="date-range-select">
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
                <SelectItem value="180d">Last 180 days</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Filters */}
          <Button variant="outline" size="sm" className="hidden sm:flex" data-testid="filters-button">
            <Filter className="w-4 h-4 mr-1" />
            Filters
          </Button>

          {/* Upgrade CTA - Only for Free/Pro users */}
          {showUpgradeCTA && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="default"
                  size="sm"
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium"
                  onClick={handleUpgradeClick}
                  data-testid="button-upgrade-cta"
                >
                  <Sparkles className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline">{user.plan === 'free' ? 'Unlock Pro' : 'Upgrade Plan'}</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>
                  {user.plan === 'free' 
                    ? 'Unlock full benchmarking, competitor analysis, and evidence access' 
                    : 'Upgrade to Regional or Global for expanded cohorts, exports, and API access'}
                </p>
              </TooltipContent>
            </Tooltip>
          )}

          {/* Theme Toggle */}
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={toggleTheme}
            data-testid="theme-toggle"
          >
            {theme === "light" ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>

      <UpsellModal
        isOpen={isUpsellOpen}
        onClose={() => setIsUpsellOpen(false)}
        variant="compare"
        currentPlan={user?.plan as any}
        onUpgrade={handleUpgrade}
      />
    </header>
  );
}
