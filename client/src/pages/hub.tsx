import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Eye, 
  Activity, 
  BarChart3,
  Users,
  Building,
  Zap,
  ArrowRight,
  Plus,
  Filter,
  Search,
  Globe,
  Target,
  Calendar,
  Clock,
  Award,
  Lock
} from "lucide-react";
import { Link } from "wouter";
import type { Portal, Snapshot, GPPIScore } from "@shared/schema";
import { IndexLabel } from "@/components/ui/index-label";
import { PercentileBadge } from "@/components/ui/percentile-badge";
import { EvidenceDisplay } from "@/components/ui/evidence-display";
import { TimestampDisplay } from "@/components/ui/timestamp-display";
import { useSession } from "@/contexts/SessionContext";

interface DashboardStats {
  portfolioSummary: {
    portalsMonitored: number;
    totalSnapshots: number;
    avgGppiScore: number;
    trendsPositive: number;
  };
  recentSnapshots: Array<{
    id: string;
    portalName: string;
    portalId: string;
    logoUrl: string;
    asOf: string;
    gppiScore?: number;
    gppiTrend?: number;
    evidenceCount: number;
  }>;
  alerts: Array<{
    id: string;
    type: 'improvement' | 'decline' | 'threshold';
    message: string;
    portalName: string;
    portalId: string;
    metric: string;
    change: number;
    severity: 'low' | 'medium' | 'high';
  }>;
}

export default function Hub() {
  const [selectedPortals, setSelectedPortals] = useState<string[]>([]);
  const [timeRange, setTimeRange] = useState<'30d' | '90d'>('30d');
  const { hasFeature } = useSession();

  const { data: dashboardData, isLoading } = useQuery<DashboardStats>({
    queryKey: ['/api/dashboard/hub'],
    retry: false
  });

  const { data: portals } = useQuery<Portal[]>({
    queryKey: ['/api/portals'],
  });

  const { data: userPortal } = useQuery<Portal | null>({
    queryKey: ['/api/user/portal'],
    retry: false
  });

  const calculateGPPIScore = (snapshot: any): number => {
    if (snapshot.gppi?.score) {
      return snapshot.gppi.score;
    }
    
    // Fallback calculation: GPPI = 0.30*LQI + 0.30*MEI + 0.25*DSHI + 0.15*PFOS
    const lqi = snapshot.lqi?.score || 0;
    const mei = snapshot.mei?.score || 0;
    const dshi = snapshot.dshi?.score || 0;
    const pfos = snapshot.pfos?.score || 0;
    
    return Math.round((0.30 * lqi + 0.30 * mei + 0.25 * dshi + 0.15 * pfos) * 100) / 100;
  };

  const getGPPITrend = (snapshot: any): number => {
    return snapshot.gppi?.trend30d || 0;
  };

  const getScoreColor = (score: number): string => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getTrendIcon = (trend: number) => {
    if (trend > 0) return <TrendingUp className="w-4 h-4 text-green-500" />;
    if (trend < 0) return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <Activity className="w-4 h-4 text-gray-400" />;
  };

  const getSeverityColor = (severity: string): string => {
    switch (severity) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'outline';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Activity className="w-8 h-8 mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading your hub...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6" data-testid="hub-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Portal Hub</h1>
          <p className="text-muted-foreground">
            Welcome to your Coraly GPPI Platform dashboard
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
          <Button variant="outline" size="sm">
            <Search className="w-4 h-4 mr-2" />
            Search
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* My Portal Card */}
        {userPortal && (
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Building className="w-5 h-5" />
                My Portal
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <img 
                  src={userPortal.logoUrl || "https://via.placeholder.com/40x40/3B82F6/FFFFFF?text=P"}
                  alt={userPortal.name}
                  className="w-10 h-10 rounded-lg"
                />
                <div>
                  <div className="font-medium" data-testid="my-portal-name">
                    {userPortal.name}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Last scan: Today
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <IndexLabel type="gppi" size="sm" />
                  <span className="font-bold text-lg text-green-600" data-testid="my-portal-gppi">
                    85.2
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">vs market</span>
                  <div className="flex items-center gap-1">
                    <TrendingUp className="w-3 h-3 text-green-500" />
                    <PercentileBadge percentile={78} cohortLabel="UK" />
                  </div>
                </div>
                <TimestampDisplay 
                  lastRefreshed={new Date(Date.now() - 2 * 60 * 60 * 1000)} 
                  nextRefresh={new Date(Date.now() + 22 * 60 * 60 * 1000)}
                />
              </div>

              <Button asChild className="w-full" size="sm" data-testid="button-view-my-portal">
                <Link href={`/portal/${userPortal?.id || 'portal-1'}`}>
                  View Details
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Portfolio Summary & Global GPPI Trend */}
        <div className={`${userPortal ? 'lg:col-span-3' : 'lg:col-span-4'} grid grid-cols-1 md:grid-cols-2 gap-4`}>
          {/* Portfolio Summary */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-muted-foreground" />
                <CardTitle className="text-base">Portfolio Summary</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <p className="text-xl font-bold text-foreground" data-testid="portals-monitored">
                    {dashboardData?.portfolioSummary.portalsMonitored || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">Portals</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-foreground" data-testid="total-snapshots">
                    {dashboardData?.portfolioSummary.totalSnapshots || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">Snapshots</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Coverage</span>
                  <span className="font-medium">3 regions</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Positive Trends</span>
                  <span className="text-emerald-600 font-medium">
                    {dashboardData?.portfolioSummary.trendsPositive || 0}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Global GPPI Trend */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-muted-foreground" />
                <CardTitle className="text-base">Global GPPI Trend</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-center">
                <p className="text-2xl font-bold" data-testid="avg-gppi">
                  {dashboardData?.portfolioSummary.avgGppiScore?.toFixed(1) || '79.8'}
                </p>
                <p className="text-xs text-muted-foreground">Portfolio weighted avg</p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">vs. Market Median</span>
                  <span className="text-emerald-600 font-medium">+4.2</span>
                </div>
                <div className="flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-emerald-500" />
                  <span className="text-xs text-emerald-600">+1.8 this month</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="recent" className="space-y-4">
        <TabsList>
          <TabsTrigger value="recent">Recent Analyses</TabsTrigger>
          <TabsTrigger value="alerts">Alerts & Deltas</TabsTrigger>
          <TabsTrigger value="compare">Quick Compare</TabsTrigger>
          <TabsTrigger value="movements">Top Movements</TabsTrigger>
        </TabsList>

        {/* Recent Analyses */}
        <TabsContent value="recent" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recent Analyses</h2>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setTimeRange(timeRange === '30d' ? '90d' : '30d')}>
                {timeRange === '30d' ? '30 days' : '90 days'}
              </Button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {dashboardData?.recentSnapshots?.map((snapshot) => (
              <Card key={snapshot.id} className="hover:shadow-md transition-shadow cursor-pointer" data-testid={`portal-card-${snapshot.portalId}`}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <img 
                      src={snapshot.logoUrl || "https://via.placeholder.com/32x32/6B7280/FFFFFF?text=P"}
                      alt={snapshot.portalName}
                      className="w-8 h-8 rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate" data-testid={`portal-name-${snapshot.portalId}`}>
                        {snapshot.portalName}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(snapshot.asOf).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <IndexLabel type="gppi" size="sm" showTooltip={false} />
                      <div className="flex items-center gap-1">
                        <span className={`font-bold ${getScoreColor(snapshot.gppiScore || 0)}`} data-testid={`gppi-score-${snapshot.portalId}`}>
                          {snapshot.gppiScore?.toFixed(1) || '0.0'}
                        </span>
                        {getTrendIcon(snapshot.gppiTrend || 0)}
                      </div>
                    </div>

                    <EvidenceDisplay 
                      count={snapshot.evidenceCount}
                      isLocked={!hasFeature('evidence')}
                    />
                  </div>

                  <Button asChild className="w-full mt-3" size="sm" variant="outline" data-testid={`button-view-portal-${snapshot.portalId}`}>
                    <Link href={`/portal/${snapshot.portalId}`}>
                      View Details
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            )) || []}
          </div>
        </TabsContent>

        {/* Alerts & Deltas */}
        <TabsContent value="alerts" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Alerts & Deltas</h2>
            <Button size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Create Action Item
            </Button>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {dashboardData?.alerts?.map((alert) => (
              <Card key={alert.id} className="border-l-4 border-l-blue-500" data-testid={`alert-${alert.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-yellow-500" />
                      <span className="font-medium text-sm">{alert.portalName}</span>
                    </div>
                    <Badge variant={getSeverityColor(alert.severity) as any} className="text-xs">
                      {alert.severity}
                    </Badge>
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-2" data-testid={`alert-message-${alert.id}`}>
                    {alert.message}
                  </p>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      {alert.metric}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-medium ${alert.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {alert.change > 0 ? '+' : ''}{alert.change.toFixed(1)}
                      </span>
                      <Button size="sm" variant="outline">
                        Create Action
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )) || []}
          </div>
        </TabsContent>

        {/* Quick Compare */}
        <TabsContent value="compare" className="space-y-4">
          <h2 className="text-xl font-semibold">Quick Compare</h2>
          <p className="text-muted-foreground">Select 2-4 portals to compare their GPPI scores and sub-indices.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {portals?.slice(0, 8).map((portal) => (
              <Card 
                key={portal.id} 
                className={`cursor-pointer transition-all ${selectedPortals.includes(portal.id) ? 'ring-2 ring-blue-500' : 'hover:shadow-md'}`}
                onClick={() => {
                  if (selectedPortals.includes(portal.id)) {
                    setSelectedPortals(selectedPortals.filter(id => id !== portal.id));
                  } else if (selectedPortals.length < 4) {
                    setSelectedPortals([...selectedPortals, portal.id]);
                  }
                }}
                data-testid={`compare-portal-${portal.id}`}
              >
                <CardContent className="p-4 text-center">
                  <img 
                    src={portal.logoUrl || "https://via.placeholder.com/40x40/6B7280/FFFFFF?text=P"}
                    alt={portal.name}
                    className="w-10 h-10 mx-auto mb-2 rounded"
                  />
                  <div className="font-medium text-sm">{portal.name}</div>
                  <div className="text-xs text-muted-foreground">{portal.countryCode}</div>
                </CardContent>
              </Card>
            )) || []}
          </div>
          
          {selectedPortals.length >= 2 && (
            <Button className="mt-4">
              Compare Selected Portals ({selectedPortals.length})
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
        </TabsContent>

        {/* Top Movements */}
        <TabsContent value="movements" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Top Movements</h2>
            <p className="text-sm text-muted-foreground">Week-over-week winners and decliners</p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Winners */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  <CardTitle className="text-base text-emerald-600">Top Gainers</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { name: "Property Finder UAE", logo: "https://via.placeholder.com/32x32/3B82F6/FFFFFF?text=PF", change: +5.8, current: 85.2 },
                  { name: "Bayut UAE", logo: "https://via.placeholder.com/32x32/10B981/FFFFFF?text=B", change: +3.4, current: 78.9 },
                  { name: "OLX Brasil", logo: "https://via.placeholder.com/32x32/FF6B35/FFFFFF?text=OLX", change: +2.1, current: 74.3 }
                ].map((portal, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-emerald-50 dark:bg-emerald-950 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-6 h-6 bg-emerald-600 text-white text-xs font-bold rounded">
                        #{index + 1}
                      </div>
                      <img 
                        src={portal.logo}
                        alt={portal.name}
                        className="w-8 h-8 rounded"
                      />
                      <div>
                        <div className="font-medium text-sm">{portal.name}</div>
                        <div className="text-xs text-muted-foreground">Current: {portal.current}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1">
                        <TrendingUp className="w-3 h-3 text-emerald-500" />
                        <span className="text-emerald-600 font-bold">+{portal.change}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">7 days</div>
                    </div>
                  </div>
                ))}
                
                <div className="pt-2">
                  <Button variant="outline" size="sm" className="w-full">
                    View All Winners
                    <ArrowRight className="w-3 h-3 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Decliners */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-red-500" />
                  <CardTitle className="text-base text-red-600">Top Decliners</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { name: "Portal Example 1", logo: "https://via.placeholder.com/32x32/9333EA/FFFFFF?text=P1", change: -2.8, current: 68.4 },
                  { name: "Portal Example 2", logo: "https://via.placeholder.com/32x32/F59E0B/FFFFFF?text=P2", change: -1.9, current: 71.2 },
                  { name: "Portal Example 3", logo: "https://via.placeholder.com/32x32/EF4444/FFFFFF?text=P3", change: -1.2, current: 66.8 }
                ].map((portal, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-6 h-6 bg-red-600 text-white text-xs font-bold rounded">
                        #{index + 1}
                      </div>
                      <img 
                        src={portal.logo}
                        alt={portal.name}
                        className="w-8 h-8 rounded"
                      />
                      <div>
                        <div className="font-medium text-sm">{portal.name}</div>
                        <div className="text-xs text-muted-foreground">Current: {portal.current}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1">
                        <TrendingDown className="w-3 h-3 text-red-500" />
                        <span className="text-red-600 font-bold">{portal.change}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">7 days</div>
                    </div>
                  </div>
                ))}
                
                <div className="pt-2">
                  <Button variant="outline" size="sm" className="w-full">
                    View All Decliners
                    <ArrowRight className="w-3 h-3 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}