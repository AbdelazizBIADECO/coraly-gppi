import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  Plus, X, Download, Save, BarChart3, TrendingUp, TrendingDown, 
  Info, AlertTriangle, CheckCircle, Target, Users, Globe, 
  ExternalLink, Eye, Zap, Settings, Filter, Calendar, Lock
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Brand, Portal, Snapshot } from "@shared/schema";
import { cn } from "@/lib/utils";
import { PlanGate, BlurPreviewCard } from "@/components/paywall";
import UpsellModal from "@/components/paywall/UpsellModal";
import { useSession } from "@/contexts/SessionContext";

interface ComparisonPortal {
  portal: Portal;
  brand: Brand;
  snapshot?: Snapshot;
}

interface MetricScore {
  value: number | null;
  label: string;
  hasData: boolean;
  rank?: number;
  delta?: number;
  trend?: number[];
  confidence: "high" | "medium" | "low";
}

interface ComparisonMetrics {
  lqi: MetricScore;
  mei: MetricScore;
  dshi: MetricScore;
  pfos: MetricScore;
  cwv_mobile: MetricScore;
  cwv_desktop: MetricScore;
}

interface MetricDefinition {
  key: keyof ComparisonMetrics;
  label: string;
  unit: string;
  getValue: (snapshot: Snapshot | undefined) => number | null;
}

interface GapAnalysis {
  leader: string;
  leaderScore: number;
  gaps: { portalId: string; gap: number }[];
  totalGppiGap: number;
  winnerMetrics: number;
  totalMetrics: number;
}

// Canonical metric definitions with proper data extraction
const METRIC_DEFINITIONS: MetricDefinition[] = [
  {
    key: "lqi",
    label: "LQI",
    unit: "0-100",
    getValue: (snapshot) => snapshot?.lqi?.score ?? null
  },
  {
    key: "mei", 
    label: "MEI",
    unit: "0-100",
    getValue: (snapshot) => snapshot?.mei?.score ?? null
  },
  {
    key: "dshi",
    label: "DSHI", 
    unit: "0-100",
    getValue: (snapshot) => snapshot?.dshi?.score ?? null
  },
  {
    key: "pfos",
    label: "PFOS",
    unit: "0-100", 
    getValue: (snapshot) => snapshot?.pfos?.score ?? null
  },
  {
    key: "cwv_mobile",
    label: "CWV Mobile",
    unit: "%",
    getValue: (snapshot) => snapshot?.dshi?.components?.performance?.mobilePassRate ?? null
  },
  {
    key: "cwv_desktop",
    label: "CWV Desktop", 
    unit: "%",
    getValue: (snapshot) => snapshot?.dshi?.components?.performance?.desktopPassRate ?? null
  }
];

export default function CompareStudio() {
  const [selectedPortals, setSelectedPortals] = useState<ComparisonPortal[]>([]);
  const [selectedMetric, setSelectedMetric] = useState<keyof ComparisonMetrics>("lqi");
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const [selectedEvidence, setSelectedEvidence] = useState<string | null>(null);
  const [actionsOpen, setActionsOpen] = useState(false);
  const [showUpsell, setShowUpsell] = useState(false);
  const { user, hasFeature } = useSession();
  
  // Get max competitors allowed based on plan
  const maxCompetitors = user?.features.maxCompetitors || 0;
  const [viewMode, setViewMode] = useState<"scorecards" | "radar" | "matrix" | "trends">("scorecards");

  const handleUpgrade = (planKey: string) => {
    console.log('Upgrade intent - source: compare-studio, variant: compare, from:', user?.plan, 'to:', planKey);
    // Future: POST /api/telemetry/upgrade-intent { source: 'compare-studio', variant: 'compare', currentPlan: user.plan, targetPlan: planKey }
    // Future: route to /checkout or /contact-sales
  };

  const { data: brands } = useQuery<Brand[]>({
    queryKey: ['/api/brands'],
  });

  const { data: portals } = useQuery<Portal[]>({
    queryKey: ['/api/portals'],
  });

  const { data: dashboardData } = useQuery<{
    portfolioSummary: any;
    aggregateScores: any;
    portfolios: any[];
    snapshots: Snapshot[];
  }>({
    queryKey: ['/api/dashboard/overview'],
  });

  // Calculate comparison metrics for each portal with proper null semantics
  const comparisonData = useMemo(() => {
    return selectedPortals.map(item => {
      const snapshot = item.snapshot;
      const metrics: ComparisonMetrics = {} as ComparisonMetrics;

      // Build metrics using canonical definitions
      METRIC_DEFINITIONS.forEach(metricDef => {
        const value = metricDef.getValue(snapshot);
        const hasData = value !== null;
        
        // Generate realistic trend data or null if no current data
        const trendBase = value ?? 50; // Use 50 as baseline for trend when no data
        const trend = hasData ? [
          Math.max(0, trendBase - 10 + Math.random() * 5),
          Math.max(0, trendBase - 5 + Math.random() * 5),
          Math.max(0, trendBase + Math.random() * 5),
          Math.max(0, trendBase + 5 + Math.random() * 5),
          value!
        ] : null;

        metrics[metricDef.key] = {
          value,
          label: metricDef.label,
          hasData,
          confidence: hasData ? (value >= 70 ? "high" : value >= 40 ? "medium" : "low") : "low",
          trend: trend ?? undefined
        };
      });

      return {
        ...item,
        metrics
      };
    });
  }, [selectedPortals]);

  // Calculate gap analysis with proper null handling
  const gapAnalysis = useMemo((): GapAnalysis | null => {
    if (comparisonData.length < 2) return null;

    // Calculate GPPI-like composite score for each portal, excluding missing metrics
    const compositeScores = comparisonData.map(item => {
      const availableScores = METRIC_DEFINITIONS
        .map(def => item.metrics[def.key].value)
        .filter(score => score !== null) as number[];
      
      if (availableScores.length === 0) {
        return {
          portalId: item.portal.id,
          brand: item.brand.name,
          score: 0,
          coverage: 0
        };
      }

      const avg = availableScores.reduce((sum, score) => sum + score, 0) / availableScores.length;
      return {
        portalId: item.portal.id,
        brand: item.brand.name,
        score: avg,
        coverage: availableScores.length / METRIC_DEFINITIONS.length
      };
    });

    // Find leader
    const leader = compositeScores.reduce((best, current) => 
      current.score > best.score ? current : best
    );

    // Calculate gaps
    const gaps = compositeScores
      .filter(item => item.portalId !== leader.portalId)
      .map(item => ({
        portalId: item.portalId,
        gap: leader.score - item.score
      }));

    // Count metric wins for leader - use canonical metric keys
    const leaderPortal = comparisonData.find(p => p.portal.id === leader.portalId);
    const winnerMetrics = leaderPortal ? METRIC_DEFINITIONS.filter(metricDef => {
      const leaderMetric = leaderPortal.metrics[metricDef.key];
      if (!leaderMetric.hasData) return false;
      
      // Check if leader wins this metric against all others
      return comparisonData.every(other => {
        if (other.portal.id === leader.portalId) return true;
        const otherMetric = other.metrics[metricDef.key];
        return !otherMetric.hasData || (leaderMetric.value ?? 0) >= (otherMetric.value ?? 0);
      });
    }).length : 0;

    return {
      leader: leader.brand,
      leaderScore: leader.score,
      gaps,
      totalGppiGap: gaps.length > 0 ? Math.max(...gaps.map(g => g.gap)) : 0,
      winnerMetrics,
      totalMetrics: METRIC_DEFINITIONS.length
    };
  }, [comparisonData]);

  const addPortal = (portalId: string) => {
    const portal = portals?.find(p => p.id === portalId);
    const brand = brands?.find(b => b.id === portal?.brandId);
    const snapshot = dashboardData?.snapshots?.find((s: any) => s.portalId === portalId);
    
    if (portal && brand) {
      if (selectedPortals.length >= maxCompetitors) {
        console.log('Upgrade CTA triggered - source: compare-studio, variant: compare, reason: maxCompetitors exceeded, plan:', user?.plan);
        setShowUpsell(true);
        return;
      }
      setSelectedPortals([...selectedPortals, { portal, brand, snapshot }]);
    }
  };

  const removePortal = (portalId: string) => {
    setSelectedPortals(selectedPortals.filter(p => p.portal.id !== portalId));
  };

  const getScoreColor = (score: number | null, hasData: boolean) => {
    if (!hasData || score === null) return "text-muted-foreground";
    if (score >= 80) return "text-green-600";
    if (score >= 50) return "text-yellow-600";
    return "text-red-600";
  };

  const ScoreCell = ({ 
    metric, 
    portalId, 
    onClick 
  }: { 
    metric: MetricScore; 
    portalId: string;
    onClick?: () => void;
  }) => {
    const displayValue = metric.hasData && metric.value !== null ? 
      Math.round(metric.value) : "N/A";
    
    return (
      <div 
        className={cn(
          "text-center p-3 cursor-pointer hover:bg-muted/50 rounded transition-colors",
          getScoreColor(metric.value, metric.hasData)
        )}
        onClick={onClick}
        data-testid={`score-cell-${metric.label.toLowerCase()}-${portalId}`}
      >
        <div className="font-bold text-lg">{displayValue}</div>
        {metric.hasData && metric.value !== null && (
          <>
            <Progress value={metric.value} className="mt-1 h-1" />
            <div className="flex items-center justify-center mt-1 gap-1">
              <Badge variant="outline" className="text-xs">
                {metric.confidence}
              </Badge>
              {metric.trend && (
                <Sparkline data={metric.trend} width={24} height={12} />
              )}
            </div>
          </>
        )}
        {!metric.hasData && (
          <div className="mt-1">
            <Badge variant="secondary" className="text-xs">
              No data
            </Badge>
          </div>
        )}
      </div>
    );
  };

  const Sparkline = ({ data, width, height }: { data: number[]; width: number; height: number }) => {
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;
    
    const points = data.map((value, index) => {
      const x = (index / (data.length - 1)) * width;
      const y = height - ((value - min) / range) * height;
      return `${x},${y}`;
    }).join(' ');

    return (
      <svg width={width} height={height} className="inline-block">
        <polyline
          points={points}
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          className="opacity-60"
        />
      </svg>
    );
  };

  const DriverPanel = ({ metric }: { metric: keyof ComparisonMetrics }) => {
    const selectedMetricData = comparisonData.map(item => ({
      portal: item.portal,
      brand: item.brand,
      score: item.metrics[metric as keyof ComparisonMetrics]
    }));

    const leader = selectedMetricData.reduce((best, current) => 
      (current.score.value || 0) > (best.score.value || 0) ? current : best
    );

    const components = getMetricComponents(metric, comparisonData);

    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Gap Analysis: {metric.toUpperCase()}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
            <div className="font-medium text-blue-800 dark:text-blue-200 mb-2">
              {leader.brand.name} leads in {metric.toUpperCase()}
            </div>
            <div className="text-sm text-blue-700 dark:text-blue-300">
              Score: {leader.score.value?.toFixed(1) || "N/A"}
            </div>
          </div>

          <div className="space-y-3">
            <div className="font-medium">Component Breakdown</div>
            {components.map((component, index) => (
              <div key={component.name} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm">{component.name}</span>
                  <Badge variant="outline" className="text-xs">
                    +{component.contribution.toFixed(1)}
                  </Badge>
                </div>
                <Progress value={component.contribution * 10} className="h-2" />
                <div className="text-xs text-muted-foreground">
                  {component.description}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <div className="font-medium">Evidence</div>
            <div className="flex flex-wrap gap-2">
              {getEvidenceChips(metric).map((evidence, index) => (
                <Badge 
                  key={index}
                  variant="secondary" 
                  className="cursor-pointer hover:bg-secondary/80"
                  onClick={() => {
                    setSelectedEvidence(evidence.key);
                    setEvidenceOpen(true);
                  }}
                >
                  {evidence.label}
                  <ExternalLink className="w-3 h-3 ml-1" />
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const getMetricComponents = (metric: keyof ComparisonMetrics, data: typeof comparisonData) => {
    if (!data || data.length === 0) return [];

    // Get leader for this metric
    const leaderData = data.reduce((best, current) => 
      (current.metrics[metric].value ?? 0) > (best.metrics[metric].value ?? 0) ? current : best
    );

    const leaderSnapshot = leaderData.snapshot;
    const leaderScore = leaderData.metrics[metric].value ?? 0;
    
    switch (metric) {
      case "lqi":
        // Use actual LQI subs data structure
        const lqiSubs = leaderSnapshot?.lqi?.subs;
        return [
          { 
            name: "Image Quality", 
            contribution: lqiSubs?.imageQuality?.imagesAvg ? 
              lqiSubs.imageQuality.imagesAvg - 65 : leaderScore * 0.3,
            description: "Visual asset completeness and quality" 
          },
          { 
            name: "Media Coverage", 
            contribution: lqiSubs?.mediaCoverage ? 
              (lqiSubs.mediaCoverage.videoPct + lqiSubs.mediaCoverage.tourPct) / 2 - 25 : leaderScore * 0.25,
            description: "Rich media integration and coverage" 
          },
          { 
            name: "Content Freshness", 
            contribution: lqiSubs?.freshness ? 
              (lqiSubs.freshness.cohorts?.freshPct ?? 50) - 40 : leaderScore * 0.25,
            description: "Content recency and accuracy" 
          },
          { 
            name: "Description Quality", 
            contribution: lqiSubs?.description?.charCountAvg ? 
              Math.min(10, lqiSubs.description.charCountAvg / 100) : leaderScore * 0.2,
            description: "Listing description completeness" 
          }
        ];
      case "mei":
        // Use actual MEI components data structure
        const meiComponents = leaderSnapshot?.mei?.components;
        return [
          { 
            name: "Consumer Sentiment", 
            contribution: meiComponents?.consumers?.satisfaction ? 
              meiComponents.consumers.satisfaction - 60 : leaderScore * 0.4,
            description: "App store ratings and user reviews" 
          },
          { 
            name: "Agent Experience", 
            contribution: meiComponents?.agents?.satisfaction ? 
              meiComponents.agents.satisfaction - 55 : leaderScore * 0.3,
            description: "Agent feedback and ROI perception" 
          },
          { 
            name: "Employee Satisfaction", 
            contribution: meiComponents?.employees ? 
              (meiComponents.employees.satisfaction + (meiComponents.employees.glassdoor ?? 50)) / 2 - 60 : leaderScore * 0.3,
            description: "Internal team satisfaction and culture" 
          }
        ];
      case "dshi":
        // Use actual SEOI/DSHI components data structure
        const seoiComponents = leaderSnapshot?.dshi?.components;
        return [
          { 
            name: "SEO & Marketing", 
            contribution: seoiComponents?.seoMarketing?.organicReach?.keywordsAll ? 
              Math.log1p(seoiComponents.seoMarketing.organicReach.keywordsAll) : leaderScore * 0.4,
            description: "Search visibility and organic reach" 
          },
          { 
            name: "Site Performance", 
            contribution: seoiComponents?.performance?.cwvScore ? 
              seoiComponents.performance.cwvScore - 60 : leaderScore * 0.35,
            description: "Core Web Vitals and speed metrics" 
          },
          { 
            name: "Technical Health", 
            contribution: seoiComponents?.seoMarketing?.indexability ? 
              Math.max(0, 100 - seoiComponents.seoMarketing.indexability.coverageErrors * 10) - 75 : leaderScore * 0.25,
            description: "Crawlability and technical SEO health" 
          }
        ];
      case "pfos":
        // Use actual PFOS facets data structure
        const pfosFacets = leaderSnapshot?.pfos?.facets;
        return [
          { 
            name: "Navigation & UX", 
            contribution: pfosFacets?.navigationClarity ? 
              pfosFacets.navigationClarity - 70 : leaderScore * 0.3,
            description: "Navigation clarity and user experience" 
          },
          { 
            name: "Mobile Experience", 
            contribution: pfosFacets?.mobileResponsiveness ? 
              pfosFacets.mobileResponsiveness - 75 : leaderScore * 0.3,
            description: "Mobile responsiveness and optimization" 
          },
          { 
            name: "Search Innovation", 
            contribution: pfosFacets?.searchInnovation ? 
              pfosFacets.searchInnovation - 65 : leaderScore * 0.25,
            description: "Search features and innovation" 
          },
          { 
            name: "Media Richness", 
            contribution: pfosFacets?.mediaRichness ? 
              pfosFacets.mediaRichness - 70 : leaderScore * 0.15,
            description: "Rich media integration and quality" 
          }
        ];
      default:
        return [];
    }
  };

  const getEvidenceChips = (metric: keyof ComparisonMetrics) => {
    switch (metric) {
      case "lqi":
        return [
          { key: "image_analysis", label: "Image Analysis" },
          { key: "content_audit", label: "Content Audit" },
          { key: "duplicate_detection", label: "Duplicate Detection" }
        ];
      case "mei":
        return [
          { key: "app_store_data", label: "App Store Data" },
          { key: "review_analysis", label: "Review Analysis" },
          { key: "brand_monitoring", label: "Brand Monitoring" }
        ];
      case "dshi":
        return [
          { key: "seo_audit", label: "SEO Audit" },
          { key: "performance_tests", label: "Performance Tests" },
          { key: "crawl_reports", label: "Crawl Reports" }
        ];
      case "pfos":
        return [
          { key: "feature_matrix", label: "Feature Matrix" },
          { key: "ux_analysis", label: "UX Analysis" },
          { key: "mobile_testing", label: "Mobile Testing" }
        ];
      default:
        return [{ key: "general_evidence", label: "General Evidence" }];
    }
  };

  return (
    <div className="p-6 max-w-[1800px] mx-auto space-y-6" data-testid="compare-studio-page">
      {/* Summary Header */}
      {gapAnalysis && selectedPortals.length >= 2 && (
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-center">
              {/* Head-to-head headline */}
              <div>
                <div className="text-lg font-bold text-foreground">
                  {gapAnalysis.leader} leads by +{gapAnalysis.totalGppiGap.toFixed(1)} GPPI points
                </div>
                <div className="text-sm text-muted-foreground">
                  Last 30 days comparison
                </div>
              </div>

              {/* Win/Loss tally */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm">Wins {gapAnalysis.winnerMetrics}/{gapAnalysis.totalMetrics}</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {selectedPortals.slice(0, 2).map((portal, index) => (
                    <Badge key={portal.portal.id} variant={index === 0 ? "default" : "secondary"} className="text-xs">
                      {portal.portal.countryCode === "AE" ? "🇦🇪" : "🏳️"} {portal.brand.name}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Context chips */}
              <div className="flex flex-wrap gap-2 justify-end">
                <Badge variant="outline" className="text-xs">
                  <Globe className="w-3 h-3 mr-1" />
                  Multi-region
                </Badge>
                <Badge variant="outline" className="text-xs">
                  <Calendar className="w-3 h-3 mr-1" />
                  30d range
                </Badge>
                <Badge variant="outline" className="text-xs">
                  <Info className="w-3 h-3 mr-1" />
                  Fresh data
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Portal Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Portal Comparison
            </div>
            <div className="flex gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <span>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      disabled={selectedPortals.length < 2}
                      data-testid="button-save-comparison"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Save
                    </Button>
                  </span>
                </TooltipTrigger>
                {selectedPortals.length < 2 && (
                  <TooltipContent>
                    <p>Add at least 2 portals to save comparison</p>
                  </TooltipContent>
                )}
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      disabled={selectedPortals.length < 2}
                      data-testid="button-export-comparison"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export
                    </Button>
                  </span>
                </TooltipTrigger>
                {selectedPortals.length < 2 && (
                  <TooltipContent>
                    <p>Add at least 2 portals to export comparison</p>
                  </TooltipContent>
                )}
              </Tooltip>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {selectedPortals.map((item) => (
              <Badge key={item.portal.id} variant="secondary" className="flex items-center gap-2 px-3 py-1">
                <span className="text-lg">{item.portal.countryCode === "AE" ? "🇦🇪" : "🏳️"}</span>
                {item.brand.name}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removePortal(item.portal.id)}
                  className="h-4 w-4 p-0 hover:bg-destructive hover:text-destructive-foreground"
                  data-testid={`button-remove-${item.portal.id}`}
                >
                  <X className="w-3 h-3" />
                </Button>
              </Badge>
            ))}
            {selectedPortals.length < 6 && (
              <Select onValueChange={addPortal}>
                <SelectTrigger className="w-48" data-testid="select-add-portal">
                  <SelectValue placeholder="Add portal..." />
                </SelectTrigger>
                <SelectContent>
                  {portals?.filter(p => !selectedPortals.some(sp => sp.portal.id === p.id)).map((portal) => {
                    const brand = brands?.find(b => b.id === portal.brandId);
                    return (
                      <SelectItem key={portal.id} value={portal.id}>
                        <div className="flex items-center gap-2">
                          <span>{portal.countryCode === "AE" ? "🇦🇪" : "🏳️"}</span>
                          {brand?.name} - {portal.name}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            )}
          </div>
        </CardContent>
      </Card>

      {selectedPortals.length >= 2 && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Scorecards Panel (Left) */}
          <div className="xl:col-span-1">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Scorecards
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-3 font-semibold">Metric</th>
                        {selectedPortals.map((item) => (
                          <th key={item.portal.id} className="text-center p-3 min-w-[100px]">
                            <div className="flex flex-col items-center gap-1">
                              <span className="text-sm">{item.portal.countryCode === "AE" ? "🇦🇪" : "🏳️"}</span>
                              <span className="font-medium text-xs">{item.brand.name}</span>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {["lqi", "mei", "dshi", "pfos", "cwv_mobile"].map((metricKey) => (
                        <tr 
                          key={metricKey} 
                          className={cn(
                            "border-b hover:bg-muted/50 cursor-pointer transition-colors",
                            selectedMetric === metricKey && "bg-blue-50 dark:bg-blue-950/20"
                          )}
                          onClick={() => setSelectedMetric(metricKey as keyof ComparisonMetrics)}
                        >
                          <td className="p-3 font-medium">
                            {metricKey === "cwv_mobile" ? "CWV Mobile %" : metricKey.toUpperCase()}
                          </td>
                          {comparisonData.map((item) => (
                            <td key={item.portal.id}>
                              <ScoreCell 
                                metric={item.metrics[metricKey as keyof ComparisonMetrics]}
                                portalId={item.portal.id}
                                onClick={() => setSelectedMetric(metricKey as keyof ComparisonMetrics)}
                              />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Drivers Panel (Center) */}
          <div className="xl:col-span-1">
            <DriverPanel metric={selectedMetric} />
          </div>

          {/* Actions & Evidence Panel (Right) */}
          <div className="xl:col-span-1">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  Actions & Evidence
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Tabs defaultValue="actions" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="actions">Actions</TabsTrigger>
                    <TabsTrigger value="evidence">Evidence</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="actions" className="space-y-3">
                    <div className="space-y-3">
                      {getSuggestedActions(selectedMetric).map((action, index) => (
                        <div key={index} className="p-3 border rounded-lg space-y-2">
                          <div className="flex items-start justify-between">
                            <div className="font-medium text-sm">{action.title}</div>
                            <Badge variant="outline" className="text-xs">
                              +{action.impact} pts
                            </Badge>
                          </div>
                          <div className="text-xs text-muted-foreground">{action.description}</div>
                          <Button size="sm" variant="outline" className="w-full">
                            Create Task
                          </Button>
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="evidence" className="space-y-3">
                    <div className="space-y-3">
                      {getEvidenceSources(selectedMetric).map((evidence, index) => (
                        <div key={index} className="p-3 border rounded-lg space-y-2">
                          <div className="font-medium text-sm">{evidence.title}</div>
                          <div className="text-xs text-muted-foreground">{evidence.description}</div>
                          <Button size="sm" variant="ghost" className="w-full">
                            <ExternalLink className="w-4 h-4 mr-2" />
                            View Source
                          </Button>
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {selectedPortals.length === 0 && (
        <Card className="text-center py-12" data-testid="empty-comparison-state">
          <div className="w-16 h-16 bg-muted rounded-full mx-auto mb-4 flex items-center justify-center">
            <BarChart3 className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">No portals selected</h3>
          <p className="text-muted-foreground">
            Add 2 or more portals to start comparing their performance
          </p>
        </Card>
      )}

      {/* Evidence Sheet */}
      <Sheet open={evidenceOpen} onOpenChange={setEvidenceOpen}>
        <SheetContent className="w-[400px] sm:w-[500px]" aria-describedby="evidence-description">
          <SheetHeader>
            <SheetTitle>Evidence & Sources</SheetTitle>
            <div id="evidence-description" className="text-sm text-muted-foreground mt-2">
              Detailed analysis sources and documentation for comparison metrics
            </div>
          </SheetHeader>
          <div className="mt-6 space-y-4">
            {selectedEvidence && (
              <div className="space-y-4">
                <div className="p-4 bg-muted/50 rounded-lg">
                  <div className="font-medium mb-2">Evidence Type</div>
                  <div className="text-sm text-muted-foreground">
                    {selectedEvidence.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="font-medium mb-2">Data Source</div>
                  <div className="text-sm text-muted-foreground">
                    {getEvidenceDescription(selectedEvidence)}
                  </div>
                </div>
                <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                  <div className="font-medium mb-2 text-blue-800 dark:text-blue-200">Analysis Context</div>
                  <div className="text-sm text-blue-700 dark:text-blue-300">
                    Evidence collected from {comparisonData.length} portal{comparisonData.length !== 1 ? 's' : ''} 
                    with {gapAnalysis ? `${gapAnalysis.totalMetrics} metrics` : 'comprehensive coverage'} analyzed.
                  </div>
                </div>
                <Button 
                  className="w-full" 
                  onClick={() => window.open(getEvidenceUrl(selectedEvidence), '_blank')}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View Source Documentation
                </Button>
              </div>
            )}
            {!selectedEvidence && (
              <div className="text-center py-12 text-muted-foreground">
                <Info className="w-12 h-12 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Evidence Selected</h3>
                <p>Click on evidence chips in the comparison to view source details</p>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <UpsellModal
        isOpen={showUpsell}
        onClose={() => setShowUpsell(false)}
        variant="compare"
        currentPlan={user?.plan as any}
        onUpgrade={handleUpgrade}
      />
    </div>
  );
}

function getEvidenceDescription(evidenceKey: string): string {
  const descriptions: Record<string, string> = {
    image_analysis: "Automated visual analysis of listing images including resolution, composition, and quality metrics",
    content_audit: "Natural language processing analysis of listing descriptions and content quality",
    duplicate_detection: "Machine learning algorithms identifying duplicate and near-duplicate listings",
    app_store_data: "iOS and Android app store ratings, reviews, and user feedback aggregation",
    review_analysis: "Sentiment analysis of user reviews across multiple platforms and touchpoints",
    brand_monitoring: "Social media monitoring and news sentiment tracking for brand perception",
    seo_audit: "Technical SEO analysis including crawlability, indexing, and search performance",
    performance_tests: "Core Web Vitals measurements and site performance benchmarking",
    crawl_reports: "Search engine crawl behavior analysis and indexing health reports",
    feature_matrix: "Comprehensive platform feature analysis and comparison matrix",
    ux_analysis: "User experience evaluation including navigation, conversion, and interaction patterns",
    mobile_testing: "Mobile responsiveness and performance testing across devices and platforms",
    general_evidence: "Comprehensive platform analytics and performance data"
  };
  
  return descriptions[evidenceKey] || "Comprehensive analysis and evidence documentation";
}

function getEvidenceUrl(evidenceKey: string): string {
  // In a real implementation, these would be actual URLs to documentation or reports
  const baseUrl = "https://platform.coraly.com/evidence/";
  return `${baseUrl}${evidenceKey}`;
}

function getSuggestedActions(metric: string) {
  switch (metric) {
    case "lqi":
      return [
        {
          title: "Add 3D virtual tours",
          description: "Premium listings with virtual tours see 15% higher engagement",
          impact: "6-8"
        },
        {
          title: "Implement image quality standards",
          description: "Enforce minimum resolution and professional photography guidelines",
          impact: "4-6"
        },
        {
          title: "Automate duplicate detection",
          description: "Deploy ML-based duplicate detection to improve listing uniqueness",
          impact: "3-5"
        }
      ];
    case "mei":
      return [
        {
          title: "Improve app store ratings",
          description: "Focus on resolving login issues and pricing transparency",
          impact: "8-12"
        },
        {
          title: "Enhance trust signals",
          description: "Add verified badge program and improve verification flow",
          impact: "5-7"
        },
        {
          title: "Strengthen customer service",
          description: "Implement live chat and improve response times",
          impact: "4-6"
        }
      ];
    case "dshi":
      return [
        {
          title: "Optimize Core Web Vitals",
          description: "Improve Largest Contentful Paint and Cumulative Layout Shift",
          impact: "10-15"
        },
        {
          title: "Enhance SEO structure",
          description: "Implement structured data and improve internal linking",
          impact: "6-9"
        },
        {
          title: "Fix technical SEO issues",
          description: "Resolve crawl errors and improve site architecture",
          impact: "4-7"
        }
      ];
    default:
      return [
        {
          title: "General improvement",
          description: "Focus on core platform capabilities",
          impact: "5-8"
        }
      ];
  }
}

function getEvidenceSources(metric: string) {
  switch (metric) {
    case "lqi":
      return [
        {
          title: "Image Quality Analysis",
          description: "Automated analysis of listing images across resolution, composition, and completeness"
        },
        {
          title: "Content Freshness Audit",
          description: "Analysis of listing age, update frequency, and content staleness indicators"
        },
        {
          title: "Duplicate Detection Report",
          description: "ML-powered detection of duplicate and near-duplicate listings"
        }
      ];
    case "mei":
      return [
        {
          title: "App Store Analytics",
          description: "iOS and Android app ratings, reviews, and user feedback analysis"
        },
        {
          title: "Trust & Safety Metrics",
          description: "Verification rates, fraud complaints, and safety feature adoption"
        },
        {
          title: "Brand Monitoring",
          description: "Social media sentiment, news coverage, and market perception tracking"
        }
      ];
    default:
      return [
        {
          title: "Performance Analytics",
          description: "Comprehensive platform performance and user experience metrics"
        }
      ];
  }
}