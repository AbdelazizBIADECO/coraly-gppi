import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useRoute } from "wouter";
import PortfolioCard from "@/components/dashboard/portfolio-card";
import ActionCard from "@/components/dashboard/action-card";
import TrendChart from "@/components/dashboard/trend-chart";
import Heatmap from "@/components/dashboard/heatmap";
import EvidenceDrawer from "@/components/dashboard/evidence-drawer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Lock, TrendingUp, Building2 } from "lucide-react";
import { Brand, Portal, Snapshot, ActionItem } from "@shared/schema";
import LQI from "@/pages/lqi";
import MEI from "@/pages/mei";
import DSHI from "@/pages/dshi";
import PFOS from "@/pages/pfos";
import MarketplaceProfile from "@/pages/marketplace-profile";
import { PlanGate } from "@/components/paywall";
import { useSession } from "@/hooks/useSession";
import { ConfidenceBadge } from "@/components/ui/confidence-badge";
import InvestorRiskCard from "@/components/investor/InvestorRiskCard";
import { getPlanMetadata } from "@shared/planConfig";

interface DashboardOverviewData {
  portfolioSummary: {
    portalsMonitored: number;
    markets: number;
    listingsTracked: number;
  };
  aggregateScores: {
    lqi: { score: number; trend: number; percentile: number; confidence?: 'low' | 'medium' | 'high'; cohortLabel?: string };
    mei: { score: number; trend: number; percentile: number; confidence?: 'low' | 'medium' | 'high'; cohortLabel?: string };
    dshi: { score: number; trend: number; percentile: number; confidence?: 'low' | 'medium' | 'high'; cohortLabel?: string };
    pfos: { score: number; trend: number; percentile: number; confidence?: 'low' | 'medium' | 'high'; cohortLabel?: string };
  };
  portfolios: any[];
  snapshots: Snapshot[];
}

export default function Overview() {
  const [isEvidenceDrawerOpen, setIsEvidenceDrawerOpen] = useState(false);
  const [match, params] = useRoute("/portal/:portalId");
  const { hasFeature, user } = useSession();
  
  // Get portalId - only defined when on /portal/:portalId route
  const portalId = params?.portalId;

  const { data: dashboardData, isLoading } = useQuery<DashboardOverviewData>({
    queryKey: ['/api/dashboard/overview'],
  });

  const { data: brands } = useQuery<Brand[]>({
    queryKey: ['/api/brands'],
  });

  const { data: portals } = useQuery<Portal[]>({
    queryKey: ['/api/portals'],
  });

  // Portal-specific queries - only enabled when portalId exists
  const { data: actionItems } = useQuery<ActionItem[]>({
    queryKey: ['/api/portals', portalId!, 'actions'],
    enabled: !!portalId,
  });

  const { data: riskAssessment } = useQuery<any>({
    queryKey: ['/api/portals', portalId!, 'risk-assessment'],
    enabled: hasFeature('evidence') && !!portalId,
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6 animate-pulse" data-testid="overview-loading">
        <div className="h-32 bg-muted rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-64 bg-muted rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  const portfolioSummary = dashboardData?.portfolioSummary || {
    portalsMonitored: 0,
    markets: 0,
    listingsTracked: 0
  };

  const aggregateScores = dashboardData?.aggregateScores || {
    lqi: { score: 0, trend: 0, percentile: 0 },
    mei: { score: 0, trend: 0, percentile: 0 },
    dshi: { score: 0, trend: 0, percentile: 0 },
    pfos: { score: 0, trend: 0, percentile: 0 }
  };

  // Generate trend data for charts
  const generateTrendData = (score: number, trend: number) => {
    const baseValue = score - trend;
    return Array.from({ length: 30 }, (_, i) => {
      const progress = i / 29;
      return baseValue + (trend * progress) + (Math.random() - 0.5) * 2;
    });
  };

  // Generate heatmap data from snapshots (already filtered to allowed portals by API)
  const heatmapData = (() => {
    if (!dashboardData?.snapshots || !portals) return [];
    
    const countryFlags: Record<string, string> = {
      'AE': '🇦🇪', 'QA': '🇶🇦', 'BH': '🇧🇭', 'SA': '🇸🇦', 
      'EG': '🇪🇬', 'KW': '🇰🇼', 'OM': '🇴🇲', 'US': '🇺🇸',
      'GB': '🇬🇧', 'FR': '🇫🇷', 'DE': '🇩🇪', 'ES': '🇪🇸'
    };
    
    return dashboardData.snapshots
      .map((snapshot: any) => {
        const portal = portals.find(p => p.id === snapshot.portalId);
        if (!portal) return null;
        
        // Calculate composite score from available metrics (simplified GPPI)
        // Treat null/undefined as missing, but 0 as valid
        const lqi = snapshot?.lqi?.score ?? null;
        const mei = snapshot?.mei?.score ?? null;
        const dshi = snapshot?.dshi?.score ?? null;
        const pfos = snapshot?.pfos?.score ?? null;
        
        // Skip if no metrics available at all
        if (lqi === null && mei === null && dshi === null && pfos === null) {
          return null;
        }
        
        // Calculate composite score (0 is a valid score)
        const compositeScore = Math.round(
          ((lqi ?? 0) * 0.3 + (mei ?? 0) * 0.3 + (dshi ?? 0) * 0.2 + (pfos ?? 0) * 0.2)
        );
        
        return {
          label: portal.name,
          value: compositeScore,
          country: countryFlags[portal.countryCode] || '🌍'
        };
      })
      .filter((item): item is { label: string; value: number; country: string } => 
        item !== null
      )
      .sort((a, b) => b.value - a.value)
      .slice(0, 15);
  })();

  // Render the overview content
  const OverviewContent = () => (
    <div className="space-y-6">
      {/* Welcome & Plan Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h1 className="text-2xl font-bold text-foreground" data-testid="welcome-title">
                    Welcome back, {user?.username || 'User'}
                  </h1>
                  <p className="text-muted-foreground">Here's your marketplace performance overview</p>
                </div>
                <div className="text-right">
                  <div className="text-sm text-muted-foreground">Last updated</div>
                  <div className="text-sm font-medium text-foreground">
                    {(() => {
                      const timestamps = dashboardData?.snapshots?.map((s: any) => new Date(s.asOf).getTime()).filter(Boolean) || [];
                      const latest = timestamps.length > 0 ? Math.max(...timestamps) : null;
                      if (!latest) return 'N/A';
                      
                      const now = Date.now();
                      const diff = now - latest;
                      const hours = Math.floor(diff / (1000 * 60 * 60));
                      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                      
                      if (hours < 1) return 'Just now';
                      if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
                      if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
                      return new Date(latest).toLocaleDateString();
                    })()}
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-foreground mb-1">
                    {portfolioSummary.portalsMonitored}
                  </div>
                  <div className="text-sm text-muted-foreground">Portals Monitored</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-foreground mb-1">
                    {portfolioSummary.markets}
                  </div>
                  <div className="text-sm text-muted-foreground">Markets</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-foreground mb-1">
                    {(portfolioSummary.listingsTracked / 1000).toFixed(1)}K
                  </div>
                  <div className="text-sm text-muted-foreground">Listings Tracked</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-foreground">
                  {user?.plan ? getPlanMetadata(user.plan as any).name : 'Free'} Plan
                </h2>
                <Badge variant="secondary" className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800">
                  {user?.subscriptionStatus === 'active' ? 'Active' : user?.subscriptionStatus || 'Active'}
                </Badge>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Portals Monitored</span>
                  <span className="text-foreground">
                    {portfolioSummary.portalsMonitored}/{(user?.features?.maxCompetitors ?? 0) + 1}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Seats</span>
                  <span className="text-foreground">{user?.seatsUsed ?? 0}/{user?.seatsLimit ?? 0}</span>
                </div>
              </div>
              <Progress value={
                (user?.seatsLimit ?? 0) > 0 
                  ? ((user?.seatsUsed ?? 0) / (user?.seatsLimit ?? 0)) * 100 
                  : 0
              } className="mt-4" />
              <div className="flex justify-between text-xs text-muted-foreground mt-2">
                <span>
                  {(user?.seatsLimit ?? 0) > 0 
                    ? Math.round(((user?.seatsUsed ?? 0) / (user?.seatsLimit ?? 0)) * 100) 
                    : 0}% used
                </span>
                <span>Status: {user?.subscriptionStatus ?? 'Active'}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6 text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="text-center">
                <div className="text-5xl font-bold text-foreground mb-2">
                  {aggregateScores.lqi.score.toFixed(1)}
                </div>
                <div className="text-sm text-muted-foreground">LQI Score</div>
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <span>{aggregateScores.lqi.percentile}th percentile</span>
                <ConfidenceBadge level={aggregateScores.lqi.confidence || 'medium'} />
              </div>
              <div className="flex items-center justify-center gap-1 mt-2">
                <TrendingUp className={`w-4 h-4 ${aggregateScores.lqi.trend > 0 ? 'text-green-500' : 'text-red-500'}`} />
                <span className={`text-sm ${aggregateScores.lqi.trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {aggregateScores.lqi.trend > 0 ? '+' : ''}{aggregateScores.lqi.trend.toFixed(1)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="text-center">
                <div className="text-5xl font-bold text-foreground mb-2">
                  {aggregateScores.mei.score.toFixed(1)}
                </div>
                <div className="text-sm text-muted-foreground">MEI Score</div>
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <span>{aggregateScores.mei.percentile}th percentile</span>
                <ConfidenceBadge level={aggregateScores.mei.confidence || 'medium'} />
              </div>
              <div className="flex items-center justify-center gap-1 mt-2">
                <TrendingUp className={`w-4 h-4 ${aggregateScores.mei.trend > 0 ? 'text-green-500' : 'text-red-500'}`} />
                <span className={`text-sm ${aggregateScores.mei.trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {aggregateScores.mei.trend > 0 ? '+' : ''}{aggregateScores.mei.trend.toFixed(1)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="text-center">
                <div className="text-5xl font-bold text-foreground mb-2">
                  {aggregateScores.dshi.score.toFixed(1)}
                </div>
                <div className="text-sm text-muted-foreground">DSHI Score</div>
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <span>{aggregateScores.dshi.percentile}th percentile</span>
                <ConfidenceBadge level={aggregateScores.dshi.confidence || 'medium'} />
              </div>
              <div className="flex items-center justify-center gap-1 mt-2">
                <TrendingUp className={`w-4 h-4 ${aggregateScores.dshi.trend > 0 ? 'text-green-500' : 'text-red-500'}`} />
                <span className={`text-sm ${aggregateScores.dshi.trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {aggregateScores.dshi.trend > 0 ? '+' : ''}{aggregateScores.dshi.trend.toFixed(1)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="text-center">
                <div className="text-5xl font-bold text-foreground mb-2">
                  {aggregateScores.pfos.score.toFixed(1)}
                </div>
                <div className="text-sm text-muted-foreground">PFOS Score</div>
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <span>{aggregateScores.pfos.percentile}th percentile</span>
                <ConfidenceBadge level={aggregateScores.pfos.confidence || 'medium'} />
              </div>
              <div className="flex items-center justify-center gap-1 mt-2">
                <TrendingUp className={`w-4 h-4 ${aggregateScores.pfos.trend > 0 ? 'text-green-500' : 'text-red-500'}`} />
                <span className={`text-sm ${aggregateScores.pfos.trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {aggregateScores.pfos.trend > 0 ? '+' : ''}{aggregateScores.pfos.trend.toFixed(1)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Portfolio Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Portfolio Performance</h3>
            {dashboardData?.portfolios?.length ? (
              <div className="space-y-4">
                {dashboardData.portfolios.slice(0, 3).map((portfolio, index) => (
                  <PortfolioCard key={index} portfolio={portfolio} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Building2 className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">No portfolios found</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Action Items</h3>
            {actionItems?.length ? (
              <div className="space-y-3">
                {actionItems.slice(0, 4).map((action) => (
                  <ActionCard key={action.id} action={action} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm text-muted-foreground">No pending action items</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">30-Day Trend</h3>
            <TrendChart 
              data={generateTrendData(aggregateScores.lqi.score, aggregateScores.lqi.trend)}
              color="#3B82F6"
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Market Heatmap</h3>
            <Heatmap data={heatmapData} />
          </CardContent>
        </Card>
      </div>

      {/* Investor Risk Assessment */}
      <InvestorRiskCard 
        assessment={riskAssessment}
        hasAccess={hasFeature('evidence')}
        userPlan={user?.plan || 'free'}
      />
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" data-testid="overview-page">
      {/* Portal Navigation Tabs - only show when on a specific portal route */}
      {match && params?.portalId && (
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="lqi" data-testid="tab-lqi">LQI</TabsTrigger>
            <TabsTrigger value="mei" data-testid="tab-mei">MEI</TabsTrigger>
            <TabsTrigger value="dshi" data-testid="tab-seoi">DSHI</TabsTrigger>
            <TabsTrigger value="pfos" data-testid="tab-pfos">PFOS</TabsTrigger>
            <TabsTrigger value="profile" data-testid="tab-profile">Profile</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-6 mt-6">
            <OverviewContent />
          </TabsContent>
          
          <TabsContent value="lqi">
            <LQI />
          </TabsContent>
          
          <TabsContent value="mei">
            <MEI />
          </TabsContent>
          
          <TabsContent value="dshi">
            <DSHI />
          </TabsContent>
          
          <TabsContent value="pfos">
            <PFOS />
          </TabsContent>
          
          <TabsContent value="profile">
            <MarketplaceProfile />
          </TabsContent>
        </Tabs>
      )}
      
      {/* If not on a specific portal route, show guidance */}
      {!match && (
        <div className="space-y-6">
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              Please select a portal from the Explorer to view detailed analysis with LQI, MEI, SEOI, PFOS, and Marketplace Profile tabs.
            </p>
          </div>
        </div>
      )}

      <PlanGate feature="evidence">
        <EvidenceDrawer 
          isOpen={isEvidenceDrawerOpen}
          onClose={() => setIsEvidenceDrawerOpen(false)}
        />
      </PlanGate>
    </div>
  );
}