import { useState } from "react";
import { useTheme } from "@/hooks/use-theme";
import { useSession } from "@/hooks/useSession";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import UpsellModal from "@/components/paywall/UpsellModal";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Sun, 
  Moon, 
  Calendar, 
  Filter, 
  ChevronRight,
  Sparkles,
  User,
  LogOut,
  Settings
} from "lucide-react";

interface TopbarProps {
  breadcrumbs?: { name: string; href?: string }[];
}

export default function Topbar({ breadcrumbs = [{ name: "Overview" }] }: TopbarProps) {
  const { theme, toggleTheme } = useTheme();
  const { user } = useSession();
  const [isUpsellOpen, setIsUpsellOpen] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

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

  const handleLogout = async () => {
    try {
      await apiRequest("POST", "/api/auth/logout");
      window.location.href = "/auth";
    } catch (error) {
      toast({
        title: "Logout failed",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  const getUserInitials = () => {
    if (!user?.username) return "U";
    return user.username.substring(0, 2).toUpperCase();
  };

  return (
    <header className="bg-card border-b border-border px-6 py-4" data-testid="topbar">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Breadcrumbs */}
          <nav className="flex items-center space-x-2 text-sm" data-testid="breadcrumbs">
            <span className="text-muted-foreground">Dashboard</span>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
            {breadcrumbs.map((crumb, index) => (
              <span key={index} className="font-medium text-foreground">
                {crumb.name}
              </span>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {/* Date Range */}
          <div className="flex items-center gap-2">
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
          <Button variant="outline" size="sm" data-testid="filters-button">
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
                  <Sparkles className="w-4 h-4 mr-2" />
                  {user.plan === 'free' ? 'Unlock Pro' : 'Upgrade Plan'}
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

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="relative h-8 w-8 rounded-full" data-testid="button-user-menu">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{user?.username}</p>
                  <p className="text-xs leading-none text-muted-foreground capitalize">
                    {user?.plan?.replace(/_/g, ' ')} Plan
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setLocation("/profile")} data-testid="menu-item-profile">
                <User className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLocation("/settings")} data-testid="menu-item-settings">
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} data-testid="menu-item-logout">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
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
