import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Filter, 
  ArrowUpRight, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Globe,
  Calendar,
  Target,
  Newspaper,
  Lock,
  Info
} from "lucide-react";
import ScoreGauge from "@/components/dashboard/score-gauge";
import { PlanGate, BlurPreviewCard } from "@/components/paywall";
import { useSession } from "@/hooks/useSession";
import { IndexLabel } from "@/components/ui/index-label";
import { EvidenceDisplay } from "@/components/ui/evidence-display";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Portal, Snapshot } from "@shared/schema";

interface PortalWithSnapshot extends Portal {
  latestSnapshot?: Snapshot;
  trend?: 'up' | 'down' | 'stable';
  gppiScore?: number;
}

export default function Explorer() {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<'name' | 'gppi' | 'updated'>('name');
  const [showUpsell, setShowUpsell] = useState(false);
  const { user, hasFeature } = useSession();

  const { data: portals = [], isLoading } = useQuery<PortalWithSnapshot[]>({
    queryKey: ['/api/portals/with-snapshots'],
  });

  const { data: globalStats } = useQuery<any>({
    queryKey: ['/api/dashboard/global-stats'],
  });

  // Determine how many portals to show based on plan
  // Show user's portal (1) + maxCompetitors allowed by their plan
  const maxCompetitors = user?.features?.maxCompetitors || 0;
  const maxVisiblePortals = 1 + maxCompetitors;

  const filteredPortals = portals
    .filter(portal => 
      portal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      portal.countryCode.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'gppi':
          return (b.gppiScore || 0) - (a.gppiScore || 0);
        case 'updated':
          const aDate = a.latestSnapshot?.asOf ? new Date(a.latestSnapshot.asOf) : new Date(0);
          const bDate = b.latestSnapshot?.asOf ? new Date(b.latestSnapshot.asOf) : new Date(0);
          return bDate.getTime() - aDate.getTime();
        default:
          return a.name.localeCompare(b.name);
      }
    });

  const getTrendIcon = (trend?: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-emerald-500" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-red-500" />;
      default: return <Minus className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getLastUpdated = (asOf?: string | Date) => {
    if (!asOf) return 'Never';
    const date = typeof asOf === 'string' ? new Date(asOf) : asOf;
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  const getPortalLogo = (portalName: string) => {
    const name = portalName.toLowerCase();
    
    if (name.includes('property finder')) {
      return 'https://fintechnews.ae/wp-content/uploads/2025/03/Property-Finder.png';
    }
    if (name.includes('bayut')) {
      return 'https://cdnap.gandalf.tech/agentportal/wp-content/uploads/2020/08/bayut-logo-green.png';
    }
    if (name.includes('olx')) {
      return 'https://www.olxgroup.com/content/uploads/2020/11/logo_OLX_BRASIL.png';
    }
    
    // Fallback to original logoUrl if available, or Property Finder as default
    return 'https://fintechnews.ae/wp-content/uploads/2025/03/Property-Finder.png';
  };

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-48 bg-muted rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6" data-testid="explorer-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="text-explorer-title">
            Portal Explorer
          </h1>
          <p className="text-muted-foreground">
            All portals you track across regions and verticals
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" data-testid="button-filter">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
        </div>
      </div>

      {/* Global Stats */}
      {globalStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Total Portals</span>
              </div>
              <p className="text-2xl font-bold" data-testid="text-total-portals">
                {globalStats?.totalPortals || portals.length}
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Avg GPPI</span>
              </div>
              <p className="text-2xl font-bold" data-testid="text-avg-gppi">
                {globalStats?.avgGppiScore || '79.8'}
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Last Scan</span>
              </div>
              <p className="text-2xl font-bold" data-testid="text-last-scan">
                {globalStats?.lastScan || 'Today'}
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                <span className="text-sm text-muted-foreground">Trending Up</span>
              </div>
              <p className="text-2xl font-bold text-emerald-600" data-testid="text-trending-up">
                {globalStats?.trendingUp || '3'}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Search and Sort */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search portals..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-portals"
          />
        </div>
        
        <select 
          value={sortBy} 
          onChange={(e) => setSortBy(e.target.value as any)}
          className="px-3 py-2 border border-input bg-background rounded-md text-sm"
          data-testid="select-sort-by"
        >
          <option value="name">Sort by Name</option>
          <option value="gppi">Sort by GPPI Score</option>
          <option value="updated">Sort by Last Updated</option>
        </select>
      </div>

      {/* Portal Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPortals.slice(0, maxVisiblePortals).map((portal) => (
          <Card key={portal.id} className="hover:shadow-md transition-shadow" data-testid={`card-portal-${portal.id}`}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <img 
                    src={getPortalLogo(portal.name)} 
                    alt={portal.name}
                    className="w-10 h-10 rounded-lg object-cover"
                  />
                  <div>
                    <CardTitle className="text-lg" data-testid={`text-portal-name-${portal.id}`}>
                      {portal.name}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {portal.countryCode}
                      </Badge>
                      {getTrendIcon(portal.trend)}
                    </div>
                  </div>
                </div>
                
                {portal.gppiScore && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="text-right cursor-help">
                        <div className="text-2xl font-bold" data-testid={`score-gppi-${portal.id}`}>
                          {portal.gppiScore.toFixed(1)}
                        </div>
                        <div className="text-xs text-muted-foreground">GPPI</div>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Global Property Portal Index</p>
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>
            </CardHeader>
            
            <CardContent className="pt-0">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Last Updated</span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="flex items-center gap-1 cursor-help" data-testid={`text-last-updated-${portal.id}`}>
                        {getLastUpdated(portal.latestSnapshot?.asOf)}
                        <Info className="w-3 h-3 text-muted-foreground" />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{portal.latestSnapshot?.asOf ? new Date(portal.latestSnapshot.asOf).toLocaleString() : 'No data'}</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                
                <EvidenceDisplay 
                  count={(portal.latestSnapshot as any)?.evidenceCount || 0}
                  isLocked={!hasFeature('evidence')}
                />
              </div>
              
              <div className="flex gap-2 mt-4">
                <Button asChild className="flex-1" variant="outline" size="sm">
                  <Link href={`/portal/${portal.id}`} data-testid={`link-portal-detail-${portal.id}`}>
                    View Portal
                    <ArrowUpRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
                <PlanGate feature="news" fallback={
                  <Button variant="outline" size="sm" disabled data-testid={`link-portal-news-locked-${portal.id}`}>
                    <Lock className="w-4 h-4" />
                  </Button>
                }>
                  <Button asChild variant="outline" size="sm" data-testid={`link-portal-news-${portal.id}`}>
                    <Link href={`/explorer/${portal.id}/news`}>
                      <Newspaper className="w-4 h-4" />
                    </Link>
                  </Button>
                </PlanGate>
              </div>
            </CardContent>
          </Card>
        ))}
        
        {/* Locked Portal Cards for Free Users */}
        {filteredPortals.length > maxVisiblePortals && (
          <>
            {filteredPortals.slice(maxVisiblePortals, maxVisiblePortals + 2).map((portal) => (
              <BlurPreviewCard
                key={`locked-${portal.id}`}
                competitorName={portal.name}
                score={portal.gppiScore || 0}
                trend={portal.trend}
                onUpgrade={() => setShowUpsell(true)}
              />
            ))}
            {filteredPortals.length > maxVisiblePortals + 2 && (
              <Card className="border-2 border-dashed border-primary/50 bg-primary/5" data-testid="card-upgrade-prompt">
                <CardContent className="flex flex-col items-center justify-center h-full min-h-[200px] text-center p-6">
                  <Lock className="w-12 h-12 text-primary mb-4" />
                  <h3 className="font-semibold text-lg mb-2">
                    {filteredPortals.length - maxVisiblePortals - 2} More Portals
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Upgrade to Pro to access all {filteredPortals.length} portals in your region
                  </p>
                  <Button onClick={() => setShowUpsell(true)} data-testid="button-upgrade-explorer">
                    Upgrade to Pro
                  </Button>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
      
      {filteredPortals.length === 0 && !isLoading && (
        <div className="text-center py-12" data-testid="text-no-portals">
          <p className="text-muted-foreground">No portals found matching your search.</p>
        </div>
      )}
    </div>
  );
}