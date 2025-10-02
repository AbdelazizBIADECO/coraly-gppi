import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import ScoreGauge from "@/components/dashboard/score-gauge";
import { ExternalLink, TrendingUp, AlertTriangle, CheckCircle, XCircle, Search, BarChart3, Target, Globe, Link2, Shield, Users, Eye } from "lucide-react";
import { Snapshot } from "@shared/schema";

export default function DSHI() {
  const { data: snapshot, isLoading, isError, error } = useQuery<Snapshot>({
    queryKey: ['/api/portals/portal-1/snapshots/latest'],
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6 animate-pulse" data-testid="dshi-loading">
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
      <div className="p-6" data-testid="dshi-error">
        <Card className="text-center py-12">
          <CardContent>
            <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-red-500" />
            <h2 className="text-lg font-semibold mb-2">Failed to Load DSHI Data</h2>
            <p className="text-muted-foreground mb-4">
              {error instanceof Error ? error.message : 'Unable to fetch SEO optimization insights.'}
            </p>
            <Button onClick={() => window.location.reload()} data-testid="retry-dshi">
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const dshiData = snapshot?.dshi;
  if (!dshiData) {
    return (
      <div className="p-6" data-testid="dshi-no-data">
        <Card className="text-center py-12">
          <CardContent>
            <h2 className="text-lg font-semibold mb-2">No DSHI data available</h2>
            <p className="text-muted-foreground">Please check back later for SEO optimization insights.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Mock action cards data
  const actionCards = [
    {
      title: "Reduce INP to ≤200ms",
      description: "Mobile Interaction to Next Paint exceeds Google's threshold",
      impact: "Unlock mobile CWV pass → defend rankings",
      effort: "High",
      priority: "critical",
      roi: "Expected organic lift from historical pass deltas"
    },
    {
      title: "Fix Coverage Errors",
      description: "122K+ 3xx/404 errors affecting crawl budget",
      impact: "Reclaim crawl budget → improve indexability",
      effort: "Medium",
      priority: "high",
      roi: "Estimated +15% impression lift"
    },
    {
      title: "Optimize City SRP Pathing",
      description: "Unify city search result page structure",
      impact: "Strengthen internal links to valuation pages",
      effort: "Low",
      priority: "medium",
      roi: "Better category page rankings"
    }
  ];

  const StatusIndicator = ({ status, label }: { status: boolean; label: string }) => (
    <div className="flex items-center gap-2">
      {status ? (
        <CheckCircle className="w-4 h-4 text-green-500" />
      ) : (
        <XCircle className="w-4 h-4 text-red-500" />
      )}
      <span className={`text-sm ${status ? 'text-green-700' : 'text-red-700'}`}>
        {label}
      </span>
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" data-testid="seoi-page">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-2" data-testid="seoi-title">
          DSHI - Discoverability & SEO Health Index
        </h1>
        <p className="text-muted-foreground">
          Combine technical SEO, performance (CWV), and organic reach into actionable insights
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
                score={dshiData.score}
                trend={dshiData.trend}
                percentile={dshiData.percentile}
                vsMarketAvg={18}
                className="border-0 p-0"
              />
            </div>
            <div className="space-y-4">
              <div>
                <div className="text-sm text-muted-foreground">Overall Score</div>
                <div className="text-2xl font-bold text-foreground" data-testid="seoi-overall-score">
                  {dshiData.score}/100
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Trend vs Last Scan</div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-500" />
                  <span className="text-green-500" data-testid="seoi-trend">
                    +{dshiData.trend.toFixed(1)}
                  </span>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <div className="text-sm text-muted-foreground">CWV Pass Status</div>
                <div className="space-y-1">
                  <StatusIndicator 
                    status={dshiData.components.performance.mobilePassRate > 0}
                    label={`Mobile: ${dshiData.components.performance.mobilePassRate}%`}
                  />
                  <StatusIndicator 
                    status={dshiData.components.performance.desktopPassRate > 75}
                    label={`Desktop: ${dshiData.components.performance.desktopPassRate}%`}
                  />
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Badge variant="secondary">High Authority</Badge>
              <Badge variant="outline">AI Surface Ready</Badge>
              <Badge variant="destructive">Mobile CWV Issues</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Core Web Vitals & Performance */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Core Web Vitals
              <Badge variant={dshiData.components.performance.mobilePassRate > 0 ? "secondary" : "destructive"}>
                {dshiData.components.performance.mobilePassRate > 0 ? "Pass" : "Fail"}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Mobile Pass Rate</span>
                <span className="text-red-600" data-testid="mobile-pass-rate">
                  {dshiData.components.performance.mobilePassRate}%
                </span>
              </div>
              <Progress value={dshiData.components.performance.mobilePassRate} />
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Desktop Pass Rate</span>
                <span className="text-green-600" data-testid="desktop-pass-rate">
                  {dshiData.components.performance.desktopPassRate}%
                </span>
              </div>
              <Progress value={dshiData.components.performance.desktopPassRate} />
            </div>

            <div className="text-sm text-muted-foreground space-y-1">
              <div>• INP: 265ms (needs ≤200ms)</div>
              <div>• CLS: 0.06 (good)</div>
              <div>• LCP: 2.1s (good)</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Organic Reach</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-muted-foreground">Total Keywords</div>
                <div className="font-bold" data-testid="total-keywords">
                  {(dshiData.components.seoMarketing.organicReach.keywordsAll / 1000000).toFixed(1)}M
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Top 3 Rankings</div>
                <div className="font-bold text-green-600" data-testid="top3-keywords">
                  {(dshiData.components.seoMarketing.organicReach.keywordsTop3 / 1000).toFixed(0)}K
                </div>
              </div>
            </div>
            
            <div>
              <div className="text-sm text-muted-foreground">Monthly Traffic</div>
              <div className="text-xl font-bold text-foreground" data-testid="monthly-traffic">
                {(dshiData.components.seoMarketing.organicReach.trafficEstimates / 1000000).toFixed(1)}M
              </div>
            </div>

            <div>
              <div className="text-sm text-muted-foreground">Traffic Value</div>
              <div className="text-xl font-bold text-green-600" data-testid="traffic-value">
                ${(dshiData.components.seoMarketing.organicReach.trafficValue / 1000000).toFixed(1)}M
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Backlink Health</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-foreground" data-testid="domain-rating">
                {dshiData.components.seoMarketing.backlinkHealth.dr}
              </div>
              <div className="text-sm text-muted-foreground">Domain Rating</div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-muted-foreground">Ref Domains</div>
                <div className="font-medium" data-testid="ref-domains">
                  {(dshiData.components.seoMarketing.backlinkHealth.refDomains / 1000).toFixed(1)}K
                </div>
              </div>
              <div>
                <div className="text-muted-foreground">Backlinks</div>
                <div className="font-medium" data-testid="total-backlinks">
                  {(dshiData.components.seoMarketing.backlinkHealth.backlinks / 1000).toFixed(0)}K
                </div>
              </div>
            </div>

            <div className="text-xs text-muted-foreground">
              Strong authority profile with diverse link sources
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analysis Tabs */}
      <Tabs defaultValue="performance" className="space-y-4">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="performance" data-testid="tab-performance">Performance</TabsTrigger>
          <TabsTrigger value="indexability" data-testid="tab-indexability">Indexability</TabsTrigger>
          <TabsTrigger value="organic" data-testid="tab-organic">Organic Reach</TabsTrigger>
          <TabsTrigger value="backlinks" data-testid="tab-backlinks">Backlinks</TabsTrigger>
          <TabsTrigger value="ai-surfaces" data-testid="tab-ai-surfaces">AI Surfaces</TabsTrigger>
          <TabsTrigger value="localization" data-testid="tab-localization">Localization</TabsTrigger>
          <TabsTrigger value="actions" data-testid="tab-actions">Actions</TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Core Web Vitals Deep Dive</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Interaction to Next Paint (INP)</div>
                      <div className="text-sm text-muted-foreground">Mobile homepage</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-red-600">265ms</div>
                      <div className="text-xs text-muted-foreground">Target: ≤200ms</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Cumulative Layout Shift (CLS)</div>
                      <div className="text-sm text-muted-foreground">Mobile homepage</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-green-600">0.06</div>
                      <div className="text-xs text-muted-foreground">Target: ≤0.1</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Time to Interactive (TTI)</div>
                      <div className="text-sm text-muted-foreground">Desktop homepage</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-green-600">3.6s</div>
                      <div className="text-xs text-muted-foreground">Target: ≤3.8s</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-3 border rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5" />
                    <div>
                      <div className="font-medium">Reduce Long Tasks</div>
                      <div className="text-sm text-muted-foreground">
                        Break up main thread work to improve INP
                      </div>
                      <Badge variant="destructive" className="mt-1">Critical</Badge>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 border rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-yellow-500 mt-0.5" />
                    <div>
                      <div className="font-medium">Optimize JavaScript</div>
                      <div className="text-sm text-muted-foreground">
                        Remove unused JS and defer non-critical scripts
                      </div>
                      <Badge variant="secondary" className="mt-1">High Impact</Badge>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 border rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-blue-500 mt-0.5" />
                    <div>
                      <div className="font-medium">Image Optimization</div>
                      <div className="text-sm text-muted-foreground">
                        Implement next-gen formats and proper sizing
                      </div>
                      <Badge variant="outline" className="mt-1">Medium Impact</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="indexability" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Coverage Errors</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">3xx Redirects</span>
                    <span className="font-bold text-yellow-600" data-testid="3xx-errors">
                      {dshiData.components.seoMarketing.indexability.coverageErrors.toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm">404 Not Found</span>
                    <span className="font-bold text-red-600">106,638</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm">4xx Client Errors</span>
                    <span className="font-bold text-red-600">759,498</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm">5xx Server Errors</span>
                    <span className="font-bold text-red-600">11</span>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="text-sm text-muted-foreground mb-2">Impact</div>
                  <div className="text-sm">Wasted crawl budget affecting fresh content discovery</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Robots & Sitemaps</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm font-medium mb-2">Robots.txt Disallows</div>
                  <div className="space-y-1">
                    {dshiData.components.seoMarketing.indexability.robotsDisallows.map((path, index) => (
                      <div key={index} className="text-sm font-mono bg-muted p-2 rounded">
                        Disallow: {path}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-sm font-medium mb-2">Sitemap Status</div>
                  <div className="space-y-2">
                    <StatusIndicator status={true} label="XML Sitemap detected" />
                    <StatusIndicator status={true} label="Sitemap submitted to GSC" />
                    <StatusIndicator status={false} label="Image sitemap missing" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="ai-surfaces" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>AI Surface Citations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-foreground mb-2" data-testid="aio-citations">
                    {dshiData.components.seoMarketing.aiSurfaces.aio.toLocaleString()}
                  </div>
                  <div className="text-sm text-muted-foreground">Google AIO Citations</div>
                  <div className="text-xs text-green-600 mt-1">+12% vs last month</div>
                </div>

                <div className="text-center">
                  <div className="text-3xl font-bold text-foreground mb-2" data-testid="chatgpt-citations">
                    {dshiData.components.seoMarketing.aiSurfaces.chatgpt.toLocaleString()}
                  </div>
                  <div className="text-sm text-muted-foreground">ChatGPT Citations</div>
                  <div className="text-xs text-green-600 mt-1">+8% vs last month</div>
                </div>

                <div className="text-center">
                  <div className="text-3xl font-bold text-foreground mb-2" data-testid="copilot-citations">
                    {dshiData.components.seoMarketing.aiSurfaces.copilot.toLocaleString()}
                  </div>
                  <div className="text-sm text-muted-foreground">Copilot Citations</div>
                  <div className="text-xs text-yellow-600 mt-1">+3% vs last month</div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                <h4 className="font-medium mb-2">AI Readiness Score: 85/100</h4>
                <div className="text-sm text-muted-foreground space-y-1">
                  <div>✓ Structured data markup present</div>
                  <div>✓ FAQ schema implemented</div>
                  <div>✓ Clear content hierarchy</div>
                  <div>⚠ Citation-friendly content format needs improvement</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="organic" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="w-5 h-5" />
                  Keyword Rankings Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-foreground" data-testid="organic-total-keywords">
                      {(dshiData.components.seoMarketing.organicReach.keywordsAll / 1000000).toFixed(1)}M
                    </div>
                    <div className="text-sm text-muted-foreground">Total Keywords</div>
                    <div className="text-xs text-green-600 mt-1">+5.2% vs last month</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-green-600" data-testid="organic-top3-keywords">
                      {(dshiData.components.seoMarketing.organicReach.keywordsTop3 / 1000).toFixed(0)}K
                    </div>
                    <div className="text-sm text-muted-foreground">Top 3 Positions</div>
                    <div className="text-xs text-green-600 mt-1">+12.8% vs last month</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Position 1-3</span>
                      <span data-testid="position-1-3-count">{(dshiData.components.seoMarketing.organicReach.keywordsTop3 / 1000).toFixed(0)}K</span>
                    </div>
                    <Progress value={25} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Position 4-10</span>
                      <span data-testid="position-4-10-count">{((dshiData.components.seoMarketing.organicReach.keywordsAll * 0.15) / 1000).toFixed(0)}K</span>
                    </div>
                    <Progress value={15} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Position 11-20</span>
                      <span data-testid="position-11-20-count">{((dshiData.components.seoMarketing.organicReach.keywordsAll * 0.12) / 1000).toFixed(0)}K</span>
                    </div>
                    <Progress value={12} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Position 21+</span>
                      <span data-testid="position-21-plus-count">{((dshiData.components.seoMarketing.organicReach.keywordsAll * 0.48) / 1000).toFixed(0)}K</span>
                    </div>
                    <Progress value={48} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Traffic & Performance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-3xl font-bold text-foreground" data-testid="organic-monthly-traffic">
                    {(dshiData.components.seoMarketing.organicReach.trafficEstimates / 1000000).toFixed(1)}M
                  </div>
                  <div className="text-sm text-muted-foreground">Monthly Organic Traffic</div>
                  <div className="text-xs text-green-600 mt-1">+8.4% vs last month</div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Traffic Value</div>
                      <div className="text-sm text-muted-foreground">Est. PPC equivalent</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-green-600" data-testid="organic-traffic-value">
                        ${(dshiData.components.seoMarketing.organicReach.trafficValue / 1000000).toFixed(1)}M
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Avg. CTR</div>
                      <div className="text-sm text-muted-foreground">Click-through rate</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-foreground" data-testid="organic-ctr">3.2%</div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Avg. Position</div>
                      <div className="text-sm text-muted-foreground">SERP ranking</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-foreground" data-testid="organic-avg-position">15.8</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Top Opportunities
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium">Position 4-10 Keywords</div>
                    <div className="text-sm text-muted-foreground mb-2">High potential for ranking improvement</div>
                    <Badge variant="secondary" data-testid="opportunity-4-10-count">1,247 keywords</Badge>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium">Featured Snippets</div>
                    <div className="text-sm text-muted-foreground mb-2">Potential zero-click opportunities</div>
                    <Badge variant="outline" data-testid="opportunity-snippets-count">89 targets</Badge>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium">Voice Search</div>
                    <div className="text-sm text-muted-foreground mb-2">Question-based queries</div>
                    <Badge variant="outline" data-testid="opportunity-voice-count">324 opportunities</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Content Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Blog Content</span>
                    <span className="font-medium text-green-600" data-testid="blog-traffic">45.2%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Product Pages</span>
                    <span className="font-medium text-green-600" data-testid="product-traffic">32.1%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Category Pages</span>
                    <span className="font-medium text-yellow-600" data-testid="category-traffic">15.8%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Landing Pages</span>
                    <span className="font-medium text-blue-600" data-testid="landing-traffic">6.9%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Key Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-2">
                    <TrendingUp className="w-4 h-4 text-green-500 mt-0.5" />
                    <div>Strong performance in long-tail keywords driving quality traffic</div>
                  </div>
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5" />
                    <div>Seasonal keywords showing 23% decline - prepare for Q4 boost</div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Target className="w-4 h-4 text-blue-500 mt-0.5" />
                    <div>1,247 keywords in positions 4-10 ready for optimization push</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="backlinks" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Link2 className="w-5 h-5" />
                  Backlink Profile Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-foreground" data-testid="backlinks-domain-rating">
                      {dshiData.components.seoMarketing.backlinkHealth.dr}
                    </div>
                    <div className="text-sm text-muted-foreground">Domain Rating</div>
                    <div className="text-xs text-green-600 mt-1">+2 vs last month</div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-foreground" data-testid="backlinks-ref-domains">
                      {(dshiData.components.seoMarketing.backlinkHealth.refDomains / 1000).toFixed(1)}K
                    </div>
                    <div className="text-sm text-muted-foreground">Ref Domains</div>
                    <div className="text-xs text-green-600 mt-1">+127 vs last month</div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-foreground" data-testid="backlinks-total">
                      {(dshiData.components.seoMarketing.backlinkHealth.backlinks / 1000).toFixed(0)}K
                    </div>
                    <div className="text-sm text-muted-foreground">Total Links</div>
                    <div className="text-xs text-green-600 mt-1">+2.3K vs last month</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Dofollow Links</span>
                      <span data-testid="dofollow-links">87.2%</span>
                    </div>
                    <Progress value={87.2} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>High Authority (DR 70+)</span>
                      <span data-testid="high-authority-links">23.4%</span>
                    </div>
                    <Progress value={23.4} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Brand Mentions</span>
                      <span data-testid="brand-mentions">45.8%</span>
                    </div>
                    <Progress value={45.8} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Link Quality Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-3xl font-bold text-green-600" data-testid="link-health-score">94</div>
                  <div className="text-sm text-muted-foreground">Link Health Score</div>
                  <div className="text-xs text-green-600 mt-1">Excellent quality profile</div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Natural Links</div>
                      <div className="text-sm text-muted-foreground">Editorial & organic</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-green-600" data-testid="natural-links">78%</div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Toxic Links</div>
                      <div className="text-sm text-muted-foreground">Potentially harmful</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-yellow-600" data-testid="toxic-links">2.1%</div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Anchor Diversity</div>
                      <div className="text-sm text-muted-foreground">Keyword distribution</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-green-600" data-testid="anchor-diversity">Good</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Top Linking Domains</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-2 border rounded">
                    <div>
                      <div className="font-medium text-sm">example-news.com</div>
                      <div className="text-xs text-muted-foreground">DR: 89</div>
                    </div>
                    <div className="text-sm font-medium" data-testid="top-domain-1-links">247 links</div>
                  </div>
                  <div className="flex justify-between items-center p-2 border rounded">
                    <div>
                      <div className="font-medium text-sm">industry-blog.org</div>
                      <div className="text-xs text-muted-foreground">DR: 76</div>
                    </div>
                    <div className="text-sm font-medium" data-testid="top-domain-2-links">189 links</div>
                  </div>
                  <div className="flex justify-between items-center p-2 border rounded">
                    <div>
                      <div className="font-medium text-sm">tech-magazine.net</div>
                      <div className="text-xs text-muted-foreground">DR: 82</div>
                    </div>
                    <div className="text-sm font-medium" data-testid="top-domain-3-links">156 links</div>
                  </div>
                  <div className="flex justify-between items-center p-2 border rounded">
                    <div>
                      <div className="font-medium text-sm">partner-site.com</div>
                      <div className="text-xs text-muted-foreground">DR: 71</div>
                    </div>
                    <div className="text-sm font-medium" data-testid="top-domain-4-links">134 links</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Link Acquisition</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium">New Links (30 days)</div>
                    <div className="text-2xl font-bold text-green-600" data-testid="new-links-30-days">+1,247</div>
                    <div className="text-sm text-muted-foreground">From 89 unique domains</div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium">Lost Links (30 days)</div>
                    <div className="text-2xl font-bold text-red-600" data-testid="lost-links-30-days">-234</div>
                    <div className="text-sm text-muted-foreground">From 23 domains</div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium">Net Growth</div>
                    <div className="text-2xl font-bold text-green-600" data-testid="link-growth">+1,013</div>
                    <div className="text-sm text-muted-foreground">Strong upward trend</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Link Building Opportunities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium">Competitor Gaps</div>
                    <div className="text-sm text-muted-foreground mb-2">Domains linking to competitors but not to you</div>
                    <Badge variant="secondary" data-testid="competitor-gaps">847 domains</Badge>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium">Broken Link Prospects</div>
                    <div className="text-sm text-muted-foreground mb-2">Dead links in your niche</div>
                    <Badge variant="outline" data-testid="broken-link-prospects">156 opportunities</Badge>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium">Guest Post Targets</div>
                    <div className="text-sm text-muted-foreground mb-2">High-authority sites accepting content</div>
                    <Badge variant="outline" data-testid="guest-post-targets">73 prospects</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="localization" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="w-5 h-5" />
                  International SEO Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-foreground" data-testid="localization-countries">47</div>
                    <div className="text-sm text-muted-foreground">Active Countries</div>
                    <div className="text-xs text-green-600 mt-1">+3 vs last quarter</div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-foreground" data-testid="localization-languages">12</div>
                    <div className="text-sm text-muted-foreground">Languages</div>
                    <div className="text-xs text-blue-600 mt-1">Stable</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">United States</span>
                      <span className="text-sm font-bold text-green-600" data-testid="traffic-us">45.2%</span>
                    </div>
                    <Progress value={45.2} className="h-2 mt-1" />
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">United Kingdom</span>
                      <span className="text-sm font-bold text-blue-600" data-testid="traffic-uk">18.7%</span>
                    </div>
                    <Progress value={18.7} className="h-2 mt-1" />
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Canada</span>
                      <span className="text-sm font-bold text-purple-600" data-testid="traffic-ca">12.4%</span>
                    </div>
                    <Progress value={12.4} className="h-2 mt-1" />
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Australia</span>
                      <span className="text-sm font-bold text-yellow-600" data-testid="traffic-au">8.9%</span>
                    </div>
                    <Progress value={8.9} className="h-2 mt-1" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Hreflang Implementation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-3xl font-bold text-green-600" data-testid="hreflang-coverage">94%</div>
                  <div className="text-sm text-muted-foreground">Implementation Coverage</div>
                  <div className="text-xs text-green-600 mt-1">Excellent</div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm">Self-referencing hreflang</span>
                    </div>
                    <Badge variant="secondary" data-testid="hreflang-self-ref">Valid</Badge>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm">Return tags present</span>
                    </div>
                    <Badge variant="secondary" data-testid="hreflang-return-tags">Valid</Badge>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-yellow-500" />
                      <span className="text-sm">x-default implementation</span>
                    </div>
                    <Badge variant="outline" data-testid="hreflang-x-default">Missing</Badge>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-2">
                      <XCircle className="w-4 h-4 text-red-500" />
                      <span className="text-sm">Conflicting signals</span>
                    </div>
                    <Badge variant="destructive" data-testid="hreflang-conflicts">23 pages</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Content Localization</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium">Translated Content</div>
                    <div className="text-2xl font-bold text-green-600" data-testid="translated-content">87%</div>
                    <div className="text-sm text-muted-foreground">Of total pages</div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium">Cultural Adaptation</div>
                    <div className="text-2xl font-bold text-yellow-600" data-testid="cultural-adaptation">62%</div>
                    <div className="text-sm text-muted-foreground">Beyond translation</div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium">Local Keywords</div>
                    <div className="text-2xl font-bold text-blue-600" data-testid="local-keywords">156K</div>
                    <div className="text-sm text-muted-foreground">Region-specific</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Geo-targeting Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">US Market</span>
                    <span className="font-medium text-green-600" data-testid="geo-us-performance">Strong</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">EU Markets</span>
                    <span className="font-medium text-yellow-600" data-testid="geo-eu-performance">Moderate</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">APAC Markets</span>
                    <span className="font-medium text-blue-600" data-testid="geo-apac-performance">Growing</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">LATAM Markets</span>
                    <span className="font-medium text-red-600" data-testid="geo-latam-performance">Emerging</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Optimization Opportunities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium">Missing x-default</div>
                    <div className="text-sm text-muted-foreground mb-2">Implement fallback language targeting</div>
                    <Badge variant="secondary" data-testid="opportunity-x-default">High Priority</Badge>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium">Currency Localization</div>
                    <div className="text-sm text-muted-foreground mb-2">Display prices in local currencies</div>
                    <Badge variant="outline" data-testid="opportunity-currency">Medium</Badge>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium">Local Schema Markup</div>
                    <div className="text-sm text-muted-foreground mb-2">Region-specific structured data</div>
                    <Badge variant="outline" data-testid="opportunity-schema">Medium</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Regional Search Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-3">Top Performing Regions</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 p-2 border rounded">
                      <Eye className="w-4 h-4 text-green-500" />
                      <div>
                        <div className="font-medium text-sm">North America</div>
                        <div className="text-xs text-muted-foreground">Strong brand recognition, high CTR</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-2 border rounded">
                      <Eye className="w-4 h-4 text-blue-500" />
                      <div>
                        <div className="font-medium text-sm">Western Europe</div>
                        <div className="text-xs text-muted-foreground">Good performance in UK, France, Germany</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-2 border rounded">
                      <Eye className="w-4 h-4 text-purple-500" />
                      <div>
                        <div className="font-medium text-sm">Australia/NZ</div>
                        <div className="text-xs text-muted-foreground">High engagement, growing traffic</div>
                      </div>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-3">Growth Opportunities</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 p-2 border rounded">
                      <Target className="w-4 h-4 text-yellow-500" />
                      <div>
                        <div className="font-medium text-sm">Scandinavian Markets</div>
                        <div className="text-xs text-muted-foreground">High search volume, low competition</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-2 border rounded">
                      <Target className="w-4 h-4 text-orange-500" />
                      <div>
                        <div className="font-medium text-sm">Japanese Market</div>
                        <div className="text-xs text-muted-foreground">Localization needed for better performance</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-2 border rounded">
                      <Target className="w-4 h-4 text-red-500" />
                      <div>
                        <div className="font-medium text-sm">Latin America</div>
                        <div className="text-xs text-muted-foreground">Spanish/Portuguese content gaps</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="actions" className="space-y-4">
          <div className="space-y-4">
            {actionCards.map((action, index) => (
              <Card key={index} className="border-l-4 border-l-red-500" data-testid={`action-card-${index}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-lg text-foreground">{action.title}</h3>
                      <p className="text-muted-foreground mt-1">{action.description}</p>
                    </div>
                    <Badge variant="destructive">{action.priority}</Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <div className="text-sm text-muted-foreground">Impact</div>
                      <div className="font-medium">{action.impact}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Effort</div>
                      <div className="font-medium">{action.effort}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">ROI</div>
                      <div className="font-medium">{action.roi}</div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" data-testid={`view-evidence-${index}`}>
                      <ExternalLink className="w-4 h-4 mr-2" />
                      View Evidence
                    </Button>
                    <Button size="sm" data-testid={`implement-fix-${index}`}>
                      Implement Fix
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
