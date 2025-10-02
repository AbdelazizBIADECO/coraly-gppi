import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building, MapPin, Calendar, Users, DollarSign, TrendingUp, Globe, Star, Shield, AlertTriangle } from "lucide-react";
import { MarketplaceProfile, Portal } from "@shared/schema";
import EvidenceInline from "@/components/dashboard/evidence-inline";
import EvidenceChip from "@/components/marketplace/EvidenceChip";
import EvidenceDrawer from "@/components/marketplace/EvidenceDrawer";
import UncertaintyBanner from "@/components/marketplace/UncertaintyBanner";
import AssumptionBadge from "@/components/marketplace/AssumptionBadge";
import TAMWaterfall from "@/components/marketplace/TAMWaterfall";
import { EvidenceItem, TamModel, AreaStat } from "@/types/marketplace";

export default function MarketplaceProfilePage() {
  const [evidenceDrawerOpen, setEvidenceDrawerOpen] = useState(false);
  const [selectedEvidence, setSelectedEvidence] = useState<EvidenceItem[]>([]);
  const [evidenceTitle, setEvidenceTitle] = useState("");
  
  // Check if we're on a specific portal route
  const [match, params] = useRoute("/portals/:portalId/profile");
  const [, setLocation] = useLocation();
  
  // Get current portal from URL or default to first portal
  const { data: portals } = useQuery<Portal[]>({
    queryKey: ['/api/portals'],
  });
  
  const currentPortalId = match ? params?.portalId : (portals?.[0]?.id || 'portal-1');
  
  const { data: profile, isLoading } = useQuery<MarketplaceProfile>({
    queryKey: ['/api/portals', currentPortalId, 'profile'],
    enabled: !!currentPortalId,
  });
  
  const handlePortalChange = (portalId: string) => {
    setLocation(`/portals/${portalId}/profile`);
  };

  const handleEvidenceClick = (items: EvidenceItem[], title: string) => {
    setSelectedEvidence(items);
    setEvidenceTitle(title);
    setEvidenceDrawerOpen(true);
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6 animate-pulse" data-testid="marketplace-profile-loading">
        <div className="h-32 bg-muted rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 bg-muted rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="p-6" data-testid="marketplace-profile-not-found">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-muted-foreground">Marketplace Profile Not Found</h2>
          <p className="text-muted-foreground mt-2">No marketplace profile found for this portal.</p>
        </div>
      </div>
    );
  }

  const profileData = profile;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" data-testid="marketplace-profile-page">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-2" data-testid="marketplace-profile-title">
            Marketplace Profile
          </h1>
          <p className="text-muted-foreground">
            Comprehensive business overview and market positioning analysis
          </p>
        </div>
        
        {/* Portal Selector */}
        {portals && portals.length > 1 && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Portal:</span>
            <Select 
              value={currentPortalId} 
              onValueChange={handlePortalChange}
              data-testid="portal-selector"
            >
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Select a portal" />
              </SelectTrigger>
              <SelectContent>
                {portals.map((portal) => (
                  <SelectItem key={portal.id} value={portal.id}>
                    {portal.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {/* Company Overview Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="flex-shrink-0">
              <div className="w-20 h-20 bg-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-2xl">PF</span>
              </div>
            </div>
            
            <div className="flex-1">
              <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
                <h2 className="text-2xl font-bold text-foreground" data-testid="company-name">
                  {profileData.generalInfo?.name || 'N/A'}
                </h2>
                <div className="flex gap-2">
                  <Badge variant="secondary">Growth Stage</Badge>
                  <Badge variant="outline">Public</Badge>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground" data-testid="company-location">
                    {profileData.generalInfo?.country || 'N/A'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground" data-testid="company-founded">
                    Founded {profileData.generalInfo?.yearFounded || 'N/A'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground" data-testid="company-domains">
                    {profileData.generalInfo?.domains?.length || 0} domains
                  </span>
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-3xl font-bold text-foreground mb-1" data-testid="company-valuation">
                $2.0B
              </div>
              <div className="text-sm text-muted-foreground">Current Valuation</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Users className="w-8 h-8 mx-auto mb-2 text-blue-500" />
            <div className="text-2xl font-bold text-foreground" data-testid="employee-count">
              {profileData.employees?.size || 'N/A'}
            </div>
            <div className="text-sm text-muted-foreground">Employees</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <DollarSign className="w-8 h-8 mx-auto mb-2 text-green-500" />
            <div className="text-2xl font-bold text-foreground" data-testid="funding-raised">
              <EvidenceInline claimKey={`marketplaceProfile:${currentPortalId}:funding.raisedToDate`}>
                ${(profileData.funding?.raisedToDate ? profileData.funding.raisedToDate / 1000000 : 0).toFixed(0)}M
              </EvidenceInline>
            </div>
            <div className="text-sm text-muted-foreground">Total Raised</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <TrendingUp className="w-8 h-8 mx-auto mb-2 text-purple-500" />
            <div className="text-2xl font-bold text-foreground">
              ${(profileData.funding?.lastRound?.amount ? profileData.funding.lastRound.amount / 1000000 : 0).toFixed(0)}M
            </div>
            <div className="text-sm text-muted-foreground">Last Round</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <Star className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
            <div className="text-2xl font-bold text-foreground" data-testid="glassdoor-rating">
              {profileData.employees?.glassdoorScore || 'N/A'}
            </div>
            <div className="text-sm text-muted-foreground">Glassdoor Rating</div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analysis */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="funding" data-testid="tab-funding">Funding</TabsTrigger>
          <TabsTrigger value="employees" data-testid="tab-employees">Employees</TabsTrigger>
          <TabsTrigger value="business" data-testid="tab-business">Business</TabsTrigger>
          <TabsTrigger value="technology" data-testid="tab-technology">Technology</TabsTrigger>
          <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
          <TabsTrigger value="risks" data-testid="tab-risks">Risks</TabsTrigger>
          <TabsTrigger value="ownership" data-testid="tab-ownership">Ownership</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Company Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm text-muted-foreground">Headquarters</div>
                  <div className="font-medium">{profileData.generalInfo?.country || 'N/A'}</div>
                </div>
                
                <div>
                  <div className="text-sm text-muted-foreground">Primary Domains</div>
                  <div className="space-y-1">
                    {(profileData.generalInfo?.domains || []).map((domain, index) => (
                      <div key={index} className="text-sm font-mono bg-muted px-2 py-1 rounded">
                        {domain}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-sm text-muted-foreground">Languages Supported</div>
                  <div className="flex gap-2 mt-1">
                    {(profileData.generalInfo?.languages || []).map((lang, index) => (
                      <Badge key={index} variant="outline">{lang}</Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Market Position</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm text-muted-foreground">Brand Perception</div>
                  <div className="text-sm">{profileData.businessModel?.brandPerception || 'N/A'}</div>
                </div>

                <div>
                  <div className="text-sm text-muted-foreground">Geographic Presence</div>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {(profileData.businessModel?.geography || []).map((country, index) => (
                      <Badge key={index} variant="secondary">{country}</Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-sm text-muted-foreground">Total Addressable Market</div>
                  <div className="text-xl font-bold text-green-600" data-testid="tam-size">
                    ${(profileData.businessModel?.tam ? profileData.businessModel.tam / 1000000000 : 0).toFixed(1)}B
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="funding" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Funding History</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center mb-6">
                  <div className="text-4xl font-bold text-foreground mb-2">
                    <EvidenceInline claimKey={`marketplaceProfile:${currentPortalId}:funding.raisedToDate`}>
                      ${(profileData.funding?.raisedToDate ? profileData.funding.raisedToDate / 1000000 : 0).toFixed(0)}M
                    </EvidenceInline>
                  </div>
                  <div className="text-lg text-muted-foreground">Total Funding Raised</div>
                </div>

                <div>
                  <div className="text-sm text-muted-foreground">Latest Round</div>
                  <div className="font-medium">{profileData.funding?.lastRound?.date || 'N/A'}</div>
                  <div className="text-2xl font-bold text-green-600">
                    ${(profileData.funding?.lastRound?.amount ? profileData.funding.lastRound.amount / 1000000 : 0).toFixed(0)}M
                  </div>
                </div>

                <div>
                  <div className="text-sm text-muted-foreground">Funding Stage</div>
                  <Badge variant="secondary" className="mt-1">{profileData.funding?.stage || 'N/A'}</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Key Investors</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm text-muted-foreground mb-3">Latest Round Participants</div>
                  <div className="space-y-2">
                    {(profileData.funding?.lastRound?.investors || []).map((investor, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="font-medium">{investor}</div>
                        <Badge variant="outline">Lead</Badge>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="text-sm text-muted-foreground">Current Valuation</div>
                  <div className="text-3xl font-bold text-foreground" data-testid="current-valuation">
                    <EvidenceInline claimKey={`marketplaceProfile:${currentPortalId}:funding.valuation`}>
                      ${(profileData.funding?.valuation ? profileData.funding.valuation / 1000000000 : 0).toFixed(1)}B
                    </EvidenceInline>
                  </div>
                  <div className="text-sm text-green-600 mt-1">+25% vs previous round</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="employees" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Employee Satisfaction</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center mb-6">
                  <div className="text-4xl font-bold text-foreground mb-2">
                    {profileData.employees?.glassdoorScore || 'N/A'}/5.0
                  </div>
                  <div className="text-lg text-muted-foreground">Overall Glassdoor Rating</div>
                  <div className="text-sm text-muted-foreground">Based on 234 reviews</div>
                </div>

                <div>
                  <div className="text-sm text-muted-foreground mb-2">Company Size</div>
                  <div className="font-medium">{profileData.employees?.size || 'N/A'} employees</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Culture Ratings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(profileData.employees?.cultureRatings || {}).map(([category, rating]) => (
                  <div key={category}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted-foreground">{category}</span>
                      <span className="font-medium" data-testid={`culture-rating-${category.toLowerCase().replace(/\s+/g, '-')}`}>
                        {rating}/5.0
                      </span>
                    </div>
                    <Progress value={(rating / 5) * 100} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="business" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Streams</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm text-muted-foreground mb-3">Monetization Methods</div>
                  <div className="space-y-2">
                    {(profileData.businessModel?.monetization || []).map((method, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span className="font-medium">{method}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Market Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm text-muted-foreground">Total Addressable Market</div>
                  <div className="text-2xl font-bold text-green-600 mb-1">
                    ${(profileData.businessModel?.tam ? profileData.businessModel.tam / 1000000000 : 0).toFixed(1)}B
                  </div>
                  <div className="text-xs text-muted-foreground">{profileData.businessModel?.assumptionNotes || profileData.businessModel?.geography?.join(', ') + ' market' || 'Market data'}</div>
                </div>

                <div>
                  <div className="text-sm text-muted-foreground">Market Share</div>
                  <div className="text-xl font-bold text-foreground">
                    {profileData.insights?.tamModel?.pfSharePct ? `${profileData.insights.tamModel.pfSharePct}%` : '[VERIFY] Market share data required'}
                  </div>
                  <div className="text-xs text-muted-foreground">Estimated in core markets</div>
                </div>

                <div>
                  <div className="text-sm text-muted-foreground">Competitive Position</div>
                  <div className="space-y-1">
                    <div className="text-sm font-medium">{profileData.businessModel?.brandPerception || '[VERIFY] Competitive position data required'}</div>
                    <div className="text-xs text-muted-foreground">Based on market analysis</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="ownership" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Corporate Structure</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm text-muted-foreground">Parent Company</div>
                  <div className="font-medium" data-testid="parent-company">
                    {profileData.ownership?.parentGroup || 'N/A'}
                  </div>
                </div>

                <div>
                  <div className="text-sm text-muted-foreground mb-2">Subsidiaries</div>
                  <div className="space-y-1">
                    {(profileData.ownership?.subsidiaries || []).map((subsidiary, index) => (
                      <div key={index} className="text-sm p-2 bg-muted rounded">
                        {subsidiary}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>M&A Activity</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm text-muted-foreground mb-2">Recent Acquisitions & Mergers</div>
                  <div className="space-y-2">
                    {(profileData.ownership?.mergers || []).map((merger, index) => (
                      <div key={index} className="p-3 border rounded-lg">
                        <div className="text-sm font-medium">{merger}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="text-sm text-muted-foreground">Strategic Focus</div>
                  <div className="text-sm mt-1">
                    Consolidating market position through strategic acquisitions and partnerships in MENA region
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="technology" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Technology Stack</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm text-muted-foreground mb-2">Frontend</div>
                  <div className="font-medium">{profileData.productTechnology?.techStack?.frontend || 'N/A'}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground mb-2">Backend</div>
                  <div className="font-medium">{profileData.productTechnology?.techStack?.backend || 'N/A'}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground mb-2">Infrastructure</div>
                  <div className="font-medium">{profileData.productTechnology?.techStack?.infra || 'N/A'}</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Product Features</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm text-muted-foreground mb-3">Core Features</div>
                  <div className="space-y-2">
                    {(profileData.productTechnology?.featureSetSummary || []).map((feature, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="font-medium">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4" data-testid="analytics-content">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-6">
              <TAMWaterfall 
                tamModel={profileData.insights?.tamModel} 
                actualTam={profileData.businessModel?.tam}
                interactive={true}
                data-testid="analytics-tam-waterfall"
              />
            </div>
            <div className="space-y-6">
              {/* Synthetic data cards removed */}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="risks" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Risk Assessment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm text-muted-foreground mb-3">Regulatory Risks</div>
                  <div className="space-y-2">
                    {(profileData.risksDetail?.regulatory || []).map((risk, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 border rounded-lg border-red-200 bg-red-50 dark:bg-red-950 dark:border-red-800">
                        <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5" />
                        <span className="text-sm">{risk}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <div className="text-sm text-muted-foreground mb-3">Technical Risks</div>
                  <div className="space-y-2">
                    {(profileData.risksDetail?.technical || []).map((risk, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 border rounded-lg border-orange-200 bg-orange-50 dark:bg-orange-950 dark:border-orange-800">
                        <AlertTriangle className="w-4 h-4 text-orange-500 mt-0.5" />
                        <span className="text-sm">{risk}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Opportunities</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm text-muted-foreground mb-3">Growth Levers</div>
                  <div className="space-y-2">
                    {(profileData.opportunitiesDetail?.growthLevers || []).map((opportunity, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 border rounded-lg border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800">
                        <TrendingUp className="w-4 h-4 text-green-500 mt-0.5" />
                        <span className="text-sm">{opportunity}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <div className="text-sm text-muted-foreground mb-3">Competitive Moats</div>
                  <div className="space-y-2">
                    {(profileData.opportunitiesDetail?.moats || []).map((moat, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 border rounded-lg border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800">
                        <Shield className="w-4 h-4 text-blue-500 mt-0.5" />
                        <span className="text-sm">{moat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
