import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import ScoreGauge from "@/components/dashboard/score-gauge";
import { ExternalLink, Monitor, Navigation, MousePointer, Eye, Search, Image, Copy, AlertTriangle } from "lucide-react";
import { Snapshot } from "@shared/schema";

export default function PFOS() {
  const { data: snapshot, isLoading, isError, error } = useQuery<Snapshot>({
    queryKey: ['/api/portals/portal-1/snapshots/latest'],
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6 animate-pulse" data-testid="pfos-loading">
        <div className="h-32 bg-muted rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 bg-muted rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6" data-testid="pfos-error">
        <Card className="text-center py-12">
          <CardContent>
            <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-red-500" />
            <h2 className="text-lg font-semibold mb-2">Failed to Load PFOS Data</h2>
            <p className="text-muted-foreground mb-4">
              {error instanceof Error ? error.message : 'Unable to fetch portal frontend optimization insights.'}
            </p>
            <Button onClick={() => window.location.reload()} data-testid="retry-pfos">
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const pfosData = snapshot?.pfos;
  if (!pfosData) {
    return (
      <div className="p-6" data-testid="pfos-no-data">
        <Card className="text-center py-12">
          <CardContent>
            <h2 className="text-lg font-semibold mb-2">No PFOS data available</h2>
            <p className="text-muted-foreground">Please check back later for portal frontend optimization insights.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const facetData = [
    { 
      key: 'navigationClarity', 
      label: 'Navigation Clarity', 
      icon: Navigation, 
      score: pfosData.facets.navigationClarity,
      description: 'Menu structure and wayfinding effectiveness'
    },
    { 
      key: 'leadCtas', 
      label: 'Lead CTAs', 
      icon: MousePointer, 
      score: pfosData.facets.leadCtas,
      description: 'Contact and inquiry button prominence'
    },
    { 
      key: 'accessibility', 
      label: 'Accessibility', 
      icon: Eye, 
      score: pfosData.facets.accessibility,
      description: 'WCAG compliance and inclusive design'
    },
    { 
      key: 'mobileResponsiveness', 
      label: 'Mobile Responsiveness', 
      icon: Monitor, 
      score: pfosData.facets.mobileResponsiveness,
      description: 'Cross-device experience optimization'
    },
    { 
      key: 'searchInnovation', 
      label: 'Search Innovation', 
      icon: Search, 
      score: pfosData.facets.searchInnovation,
      description: 'Advanced search and filtering capabilities'
    },
    { 
      key: 'mediaRichness', 
      label: 'Media Richness', 
      icon: Image, 
      score: pfosData.facets.mediaRichness,
      description: 'Image galleries and virtual tours'
    },
    { 
      key: 'duplicationHandling', 
      label: 'Duplication Handling', 
      icon: Copy, 
      score: pfosData.facets.duplicationHandling,
      description: 'Prevention of duplicate listings'
    }
  ];

  const getScoreColor = (score: number) => {
    if (score >= 4) return "text-green-600";
    if (score >= 3) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBadge = (score: number) => {
    if (score >= 4) return { variant: "secondary" as const, label: "Good" };
    if (score >= 3) return { variant: "outline" as const, label: "Fair" };
    return { variant: "destructive" as const, label: "Poor" };
  };

  const FacetCard = ({ facet }: { facet: typeof facetData[0] }) => {
    const badge = getScoreBadge(facet.score);
    
    return (
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <facet.icon className="w-5 h-5" />
              {facet.label}
            </div>
            <div className="text-right">
              <div className={`text-2xl font-bold ${getScoreColor(facet.score)}`} data-testid={`${facet.key}-score`}>
                {facet.score}/5
              </div>
              <Badge variant={badge.variant} className="mt-1">
                {badge.label}
              </Badge>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Progress value={(facet.score / 5) * 100} className="h-3" />
          </div>
          <div className="text-sm text-muted-foreground">
            {facet.description}
          </div>
          <Button variant="outline" size="sm" className="w-full" data-testid={`view-${facet.key}-evidence`}>
            <ExternalLink className="w-4 h-4 mr-2" />
            View Evidence
          </Button>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" data-testid="pfos-page">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-2" data-testid="pfos-title">
          PFOS - Portal Frontend Optimization Score
        </h1>
        <p className="text-muted-foreground">
          Comparable UX capability assessment across portal interfaces and user experience patterns
        </p>
      </div>

      {/* Top Strip - Overall Score */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="flex items-center justify-center">
              <ScoreGauge
                title=""
                subtitle=""
                score={pfosData.score}
                trend={pfosData.trend}
                percentile={pfosData.percentile}
                vsMarketAvg={8}
                className="border-0 p-0"
              />
            </div>
            <div className="space-y-4">
              <div>
                <div className="text-sm text-muted-foreground">Overall Score</div>
                <div className="text-2xl font-bold text-foreground" data-testid="pfos-overall-score">
                  {pfosData.score}/100
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Reliability</div>
                <div className="text-sm font-medium">Inter-rater κ: 0.82</div>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <div className="text-sm text-muted-foreground">Market Percentile</div>
                <div className="text-2xl font-bold text-foreground">
                  {pfosData.percentile}th
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Trend vs Last Scan</div>
                <div className="text-sm font-medium">
                  {pfosData.trend === 0 ? 'Stable' : `${pfosData.trend > 0 ? '+' : ''}${pfosData.trend.toFixed(1)}`}
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Badge variant="secondary">User-Friendly</Badge>
              <Badge variant="outline">Mobile Issues</Badge>
              <Badge variant="destructive">Duplication Problem</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Facet Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {facetData.map((facet) => (
          <FacetCard key={facet.key} facet={facet} />
        ))}
      </div>

      {/* Monetization Signals */}
      <Card>
        <CardHeader>
          <CardTitle>Monetization Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-3 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
                {pfosData.monetizationSignals.displayAds ? (
                  <Badge variant="secondary">Active</Badge>
                ) : (
                  <Badge variant="outline">Inactive</Badge>
                )}
              </div>
              <div className="font-medium">Display Ads</div>
              <div className="text-sm text-muted-foreground">
                {pfosData.monetizationSignals.displayAds ? 'Visible on listings' : 'Not detected'}
              </div>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-3 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                {pfosData.monetizationSignals.featuredBadges ? (
                  <Badge variant="secondary">Active</Badge>
                ) : (
                  <Badge variant="outline">Inactive</Badge>
                )}
              </div>
              <div className="font-medium">Featured Badges</div>
              <div className="text-sm text-muted-foreground">
                {pfosData.monetizationSignals.featuredBadges ? 'Premium listings marked' : 'Not implemented'}
              </div>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-3 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center">
                {pfosData.monetizationSignals.accountPromos ? (
                  <Badge variant="secondary">Active</Badge>
                ) : (
                  <Badge variant="outline">Inactive</Badge>
                )}
              </div>
              <div className="font-medium">Account Promos</div>
              <div className="text-sm text-muted-foreground">
                {pfosData.monetizationSignals.accountPromos ? 'Sign-up incentives shown' : 'Not detected'}
              </div>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-3 bg-orange-100 dark:bg-orange-900/20 rounded-full flex items-center justify-center">
                {pfosData.monetizationSignals.leadActionsGated ? (
                  <Badge variant="destructive">Gated</Badge>
                ) : (
                  <Badge variant="secondary">Open</Badge>
                )}
              </div>
              <div className="font-medium">Lead Actions</div>
              <div className="text-sm text-muted-foreground">
                {pfosData.monetizationSignals.leadActionsGated ? 'Registration required' : 'Freely accessible'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Analysis */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="navigation" data-testid="tab-navigation">Navigation</TabsTrigger>
          <TabsTrigger value="accessibility" data-testid="tab-accessibility">Accessibility</TabsTrigger>
          <TabsTrigger value="mobile" data-testid="tab-mobile">Mobile UX</TabsTrigger>
          <TabsTrigger value="benchmarks" data-testid="tab-benchmarks">Benchmarks</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Facet Performance Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {facetData.map((facet) => (
                  <div key={facet.key} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <facet.icon className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">{facet.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Progress value={(facet.score / 5) * 100} className="w-20 h-2" />
                      <span className={`text-sm font-medium ${getScoreColor(facet.score)}`}>
                        {facet.score}/5
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Priority Improvements</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-3 border rounded-lg border-red-200 bg-red-50/50 dark:border-red-800 dark:bg-red-950/50">
                    <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                    <div>
                      <div className="font-medium">Fix Duplication Handling</div>
                      <div className="text-sm text-muted-foreground">Score: 1/5 - Critical gap in duplicate prevention</div>
                      <Badge variant="destructive" className="mt-1">Critical</Badge>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 border rounded-lg border-yellow-200 bg-yellow-50/50 dark:border-yellow-800 dark:bg-yellow-950/50">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                    <div>
                      <div className="font-medium">Improve Mobile Responsiveness</div>
                      <div className="text-sm text-muted-foreground">Score: 2/5 - Poor mobile experience detected</div>
                      <Badge variant="secondary" className="mt-1">High Impact</Badge>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 border rounded-lg border-blue-200 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-950/50">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <div>
                      <div className="font-medium">Enhance Search Innovation</div>
                      <div className="text-sm text-muted-foreground">Score: 3/5 - Missing advanced filtering options</div>
                      <Badge variant="outline" className="mt-1">Medium Impact</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="navigation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Navigation Structure Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-3">Current Score: {pfosData.facets.navigationClarity}/5</h4>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="text-sm">Clear menu hierarchy</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="text-sm">Breadcrumb navigation present</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                      <span className="text-sm">Search prominence could be improved</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <span className="text-sm">Mobile menu needs optimization</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Evidence Screenshots</h4>
                  <div className="space-y-2">
                    <img 
                      src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200" 
                      alt="Navigation menu screenshot" 
                      className="w-full rounded border"
                    />
                    <div className="text-xs text-muted-foreground">Desktop navigation menu structure</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="accessibility" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Accessibility Compliance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600 mb-2">96%</div>
                  <div className="text-sm text-muted-foreground">WCAG AA Compliance</div>
                  <Progress value={96} className="mt-2" />
                </div>

                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-600 mb-2">87%</div>
                  <div className="text-sm text-muted-foreground">Color Contrast Pass</div>
                  <Progress value={87} className="mt-2" />
                </div>

                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600 mb-2">100%</div>
                  <div className="text-sm text-muted-foreground">Keyboard Navigation</div>
                  <Progress value={100} className="mt-2" />
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <h4 className="font-medium">Accessibility Issues</h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <span>3 images missing alt text</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    <span>Form labels could be more descriptive</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    <span>Focus indicators need enhancement</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mobile" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Mobile Experience Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center mb-6">
                <div className="text-4xl font-bold text-red-600 mb-2">
                  {pfosData.facets.mobileResponsiveness}/5
                </div>
                <div className="text-lg text-muted-foreground">Mobile Responsiveness Score</div>
                <div className="text-sm text-red-600 mt-1">Needs significant improvement</div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-3">Issues Detected</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      <span>Touch targets too small (&lt; 44px)</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      <span>Horizontal scrolling on mobile</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                      <span>Text too small to read easily</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                      <span>Mobile menu difficult to navigate</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Recommendations</h4>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div>• Increase button and link sizes to 44px minimum</div>
                    <div>• Implement responsive design for all breakpoints</div>
                    <div>• Optimize mobile menu and navigation</div>
                    <div>• Test on various device sizes</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="benchmarks" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Competitor Benchmarks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <div className="w-16 h-16 bg-muted rounded-full mx-auto mb-4 flex items-center justify-center">
                  <ExternalLink className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Competitor Analysis</h3>
                <p>Compare your PFOS scores against market leaders and regional competitors</p>
                <Button className="mt-4" data-testid="upgrade-for-benchmarks">
                  Upgrade to Pro for Competitor Benchmarks
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
