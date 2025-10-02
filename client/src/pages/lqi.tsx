import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import ScoreGauge from "@/components/dashboard/score-gauge";
import { ExternalLink, AlertTriangle, TrendingUp } from "lucide-react";
import { Snapshot } from "@shared/schema";
import { 
  LqiScoreHeader,
  ImageQualityCard,
  MediaCoverageCard,
  FreshnessSummary,
  DuplicateSummary,
  TopDuplicateClustersTable,
  MediaEnhancementOpportunities,
  GeographyCoverageCard,
  LocationDataQualityCard,
  AreaPerformanceLists,
  ListingsAttentionTable
} from "@/components/lqi";

export default function LQI() {
  const { data: snapshot, isLoading, isError, error } = useQuery<Snapshot>({
    queryKey: ['/api/portals/portal-1/snapshots/latest'],
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6 animate-pulse" data-testid="lqi-loading">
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
      <div className="p-6" data-testid="lqi-error">
        <Card className="text-center py-12">
          <CardContent>
            <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-red-500" />
            <h2 className="text-lg font-semibold mb-2">Failed to Load LQI Data</h2>
            <p className="text-muted-foreground mb-4">
              {error instanceof Error ? error.message : 'Unable to fetch listing quality insights.'}
            </p>
            <Button onClick={() => window.location.reload()} data-testid="retry-lqi">
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const lqiData = snapshot?.lqi;
  if (!lqiData) {
    return (
      <div className="p-6" data-testid="lqi-no-data">
        <Card className="text-center py-12">
          <CardContent>
            <h2 className="text-lg font-semibold mb-2">No LQI data available</h2>
            <p className="text-muted-foreground">Please check back later for listing quality insights.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" data-testid="lqi-page">
      {/* Header with LQI v2.2 data */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Listing Quality Index
              </h1>
              <p className="text-muted-foreground">
                Comprehensive analysis of listing quality across all dimensions
              </p>
            </div>
            <div className="text-center">
              <div className="text-6xl font-bold text-foreground">
                {lqiData.lqi_overall.toFixed(1)}
              </div>
              <div className="mt-2">
                <Badge variant="secondary" data-testid="lqi-confidence">
                  {lqiData.confidence} Confidence
                </Badge>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground">{lqiData.lqi_overall.toFixed(1)}</div>
              <div className="text-sm text-muted-foreground">Overall Score</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground">{lqiData.percentile}th</div>
              <div className="text-sm text-muted-foreground">Percentile</div>
            </div>
            <div className="text-center">
              <div className={`text-2xl font-bold ${lqiData.trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {lqiData.trend > 0 ? '+' : ''}{lqiData.trend.toFixed(1)}
              </div>
              <div className="text-sm text-muted-foreground">Trend</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Component Scores (v2.2) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Image Quality</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground mb-2">
              {lqiData.components.image_quality?.toFixed(1) || 'N/A'}
            </div>
            <Progress value={lqiData.components.image_quality || 0} className="mb-2" />
            <div className="text-sm text-muted-foreground">
              Avg: {(lqiData.samples.image_quality_mean * 10).toFixed(1)}/10
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Freshness</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground mb-2">
              {lqiData.components.freshness?.toFixed(1) || 'N/A'}
            </div>
            <Progress value={lqiData.components.freshness || 0} className="mb-2" />
            <div className="text-sm text-muted-foreground">
              Mean: {lqiData.samples.freshness_mean.toFixed(0)} days
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Copy Quality</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground mb-2">
              {lqiData.components.copy_quality?.toFixed(1) || 'N/A'}
            </div>
            <Progress value={lqiData.components.copy_quality || 0} className="mb-2" />
            <div className="text-sm text-muted-foreground">
              Median: {lqiData.samples.desc_word_count_median} words
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Watermark</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground mb-2">
              {lqiData.components.watermark?.toFixed(1) || 'N/A'}
            </div>
            <Progress value={lqiData.components.watermark || 0} className="mb-2" />
            <div className="text-sm text-muted-foreground">
              {(lqiData.samples.pct_listings_watermarked * 100).toFixed(1)}% with watermark
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Issues & Insights */}
      {lqiData.top_issues && lqiData.top_issues.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Top Issues to Address
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {lqiData.top_issues.map((issue, idx) => (
                <div key={idx} className="border-l-4 border-amber-500 pl-4 py-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground">{issue.issue}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{issue.evidence}</p>
                      <p className="text-sm text-blue-600 mt-2">{issue.recommended_action}</p>
                      {issue.assumptions && (
                        <p className="text-xs text-muted-foreground mt-1">Note: {issue.assumptions}</p>
                      )}
                    </div>
                    <Badge variant="outline" className="ml-4">
                      +{issue.estimated_uplift_points.toFixed(1)} pts
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Distributions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Image Quality Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Poor (0-3)</span>
                <span className="text-sm font-medium">{(lqiData.distributions.image_quality_distribution["0_3"] * 100).toFixed(1)}%</span>
              </div>
              <Progress value={lqiData.distributions.image_quality_distribution["0_3"] * 100} className="h-2 bg-red-100" />
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Fair (3-6)</span>
                <span className="text-sm font-medium">{(lqiData.distributions.image_quality_distribution["3_6"] * 100).toFixed(1)}%</span>
              </div>
              <Progress value={lqiData.distributions.image_quality_distribution["3_6"] * 100} className="h-2 bg-amber-100" />
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Good (6-8)</span>
                <span className="text-sm font-medium">{(lqiData.distributions.image_quality_distribution["6_8"] * 100).toFixed(1)}%</span>
              </div>
              <Progress value={lqiData.distributions.image_quality_distribution["6_8"] * 100} className="h-2 bg-blue-100" />
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Excellent (8-10)</span>
                <span className="text-sm font-medium">{(lqiData.distributions.image_quality_distribution["8_10"] * 100).toFixed(1)}%</span>
              </div>
              <Progress value={lqiData.distributions.image_quality_distribution["8_10"] * 100} className="h-2 bg-green-100" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Freshness Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Fresh (&lt;30 days)</span>
                <span className="text-sm font-medium">{(lqiData.distributions.freshness_distribution.fresh_pct * 100).toFixed(1)}%</span>
              </div>
              <Progress value={lqiData.distributions.freshness_distribution.fresh_pct * 100} className="h-2 bg-green-100" />
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Recent (30-90 days)</span>
                <span className="text-sm font-medium">{(lqiData.distributions.freshness_distribution.recent_pct * 100).toFixed(1)}%</span>
              </div>
              <Progress value={lqiData.distributions.freshness_distribution.recent_pct * 100} className="h-2 bg-blue-100" />
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Stale (&gt;90 days)</span>
                <span className="text-sm font-medium">{(lqiData.distributions.freshness_distribution.stale_pct * 100).toFixed(1)}%</span>
              </div>
              <Progress value={lqiData.distributions.freshness_distribution.stale_pct * 100} className="h-2 bg-red-100" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Meta Information */}
      <Card>
        <CardHeader>
          <CardTitle>Methodology & Confidence</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="font-semibold text-sm text-muted-foreground mb-2">Sample Size</h4>
              <div className="text-2xl font-bold text-foreground">{lqiData.meta.confidence_factors.sample_size.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">listings analyzed</p>
            </div>
            <div>
              <h4 className="font-semibold text-sm text-muted-foreground mb-2">Data Completeness</h4>
              <div className="text-2xl font-bold text-foreground">{((1 - lqiData.meta.confidence_factors.missing_ratio) * 100).toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground mt-1">fields populated</p>
            </div>
            <div>
              <h4 className="font-semibold text-sm text-muted-foreground mb-2">Data Recency</h4>
              <div className="text-2xl font-bold text-foreground">{lqiData.meta.confidence_factors.recency_days}</div>
              <p className="text-xs text-muted-foreground mt-1">days old</p>
            </div>
          </div>
          {lqiData.meta.flags && lqiData.meta.flags.length > 0 && (
            <div className="mt-4">
              <h4 className="font-semibold text-sm text-muted-foreground mb-2">Data Flags</h4>
              <div className="flex flex-wrap gap-2">
                {lqiData.meta.flags.map((flag, idx) => (
                  <Badge key={idx} variant="outline">{flag}</Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}