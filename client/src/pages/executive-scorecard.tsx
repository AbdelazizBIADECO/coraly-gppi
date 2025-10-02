import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { 
  TrendingUp, TrendingDown, Lock, ExternalLink, 
  AlertCircle, CheckCircle, Trophy, Target, Newspaper, 
  BarChart3, Sparkles, Calendar, ArrowUpRight
} from "lucide-react";
import { Gauge } from "@/components/ui/gauge";
import { PercentileBadge } from "@/components/ui/percentile-badge";
import { EvidenceDisplay } from "@/components/ui/evidence-display";
import BlurPreviewCard from "@/components/paywall/BlurPreviewCard";
import UpsellModal from "@/components/paywall/UpsellModal";
import { useSession } from "@/contexts/SessionContext";
import { Portal, Snapshot } from "@shared/schema";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

interface ScoreDetail {
  index: string;
  score: number;
  label: string;
  acronym: string;
}

export default function ExecutiveScorecard() {
  const { user, hasFeature } = useSession();
  const [isUpsellOpen, setIsUpsellOpen] = useState(false);
  const [upsellVariant, setUpsellVariant] = useState<'compare' | 'evidence' | 'news' | 'actioncards' | 'api' | 'exports'>('compare');

  // Get user's primary portal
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

  const primaryPortal = portals?.[0];
  const primarySnapshot = dashboardData?.snapshots?.[0];

  // Calculate GPPI (composite score)
  const gppiScore = primarySnapshot ? Math.round(
    ((primarySnapshot.lqi?.score || 0) + 
     (primarySnapshot.mei?.score || 0) + 
     (primarySnapshot.dshi?.score || 0) + 
     (primarySnapshot.pfos?.score || 0)) / 4
  ) : null;

  // Calculate strengths and gaps
  const scores: ScoreDetail[] = primarySnapshot ? [
    { index: 'lqi', score: primarySnapshot.lqi?.score || 0, label: 'Listing Quality', acronym: 'LQI' },
    { index: 'mei', score: primarySnapshot.mei?.score || 0, label: 'Market Experience', acronym: 'MEI' },
    { index: 'dshi', score: primarySnapshot.dshi?.score || 0, label: 'Discoverability', acronym: 'DSHI' },
    { index: 'pfos', score: primarySnapshot.pfos?.score || 0, label: 'Product & Features', acronym: 'PFOS' },
  ] : [];

  const sortedScores = [...scores].sort((a, b) => b.score - a.score);
  const strengths = sortedScores.slice(0, 3);
  const gaps = sortedScores.slice(-3).reverse();

  // Mock news data
  const newsItems = [
    { id: 1, title: 'Property market shows strong Q3 growth in UAE', date: '2024-09-28' },
    { id: 2, title: 'New SEO updates impact real estate portal rankings', date: '2024-09-25' },
    { id: 3, title: 'Mobile traffic reaches 75% of property searches', date: '2024-09-22' },
  ];

  // Mock action items
  const actionItems = [
    {
      id: 1,
      title: 'Optimize listing images',
      impact: 'High',
      effort: 'Medium',
      description: 'Improve image quality scores by 18 points',
    },
    {
      id: 2,
      title: 'Add structured data to key pages',
      impact: 'High',
      effort: 'Low',
      description: 'Boost SEO visibility and rich snippet appearance',
    },
    {
      id: 3,
      title: 'Implement user review collection',
      impact: 'Medium',
      effort: 'High',
      description: 'Build trust and improve MEI score',
    },
    {
      id: 4,
      title: 'Enhance mobile search filters',
      impact: 'Medium',
      effort: 'Medium',
      description: 'Reduce bounce rate on mobile devices',
    },
  ];

  const cohortLabel = 'Country';

  const openUpsell = (variant: typeof upsellVariant) => {
    console.log('Upgrade CTA clicked - source: executive-scorecard, variant:', variant, 'plan:', user?.plan);
    setUpsellVariant(variant);
    setIsUpsellOpen(true);
  };

  const handleUpgrade = (planKey: string) => {
    console.log('Upgrade intent - source: executive-scorecard, variant:', upsellVariant, 'from:', user?.plan, 'to:', planKey);
    // Future: POST /api/telemetry/upgrade-intent { source: 'executive-scorecard', variant, currentPlan: user.plan, targetPlan: planKey }
  };

  return (
    <div className="space-y-6" data-testid="executive-scorecard-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground" data-testid="text-welcome-header">
            Welcome, {primaryPortal?.name || 'Portal'} — Executive Snapshot
          </h1>
          <p className="text-muted-foreground mt-1">
            Your comprehensive performance overview at a glance
          </p>
        </div>
        <Badge variant="outline" className="text-sm px-3 py-1">
          Free Plan
        </Badge>
      </div>

      {/* GPPI Score & Percentile */}
      <Card data-testid="card-gppi-overview">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              Global Portal Performance Index (GPPI)
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge variant="secondary" className="cursor-help">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  {cohortLabel} Cohort
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <p>Free plan is limited to {cohortLabel} cohort comparison</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Upgrade to compare across Regional or Global cohorts
                </p>
              </TooltipContent>
            </Tooltip>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex items-center justify-center">
              <Gauge value={gppiScore || 0} size={200} strokeWidth={12} />
            </div>
            <div className="space-y-4">
              <div>
                <div className="text-sm text-muted-foreground mb-2">Market Position</div>
                <PercentileBadge 
                  percentile={primarySnapshot?.lqi?.percentile || 0}
                  cohortLabel={cohortLabel}
                />
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-2">Evidence Coverage</div>
                <EvidenceDisplay 
                  count={0}
                  isLocked={!hasFeature('evidence')}
                />
              </div>
              <div className="flex gap-2">
                <Button asChild className="flex-1" data-testid="button-view-full-analysis">
                  <Link to={`/portal/${primaryPortal?.id}`}>
                    <BarChart3 className="w-4 h-4 mr-2" />
                    View Full Analysis
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Strengths */}
        <Card data-testid="card-top-strengths">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              Top 3 Strengths
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {strengths.map((item, index) => (
                <div 
                  key={item.index}
                  className="flex items-center justify-between p-3 rounded-lg border bg-green-50/50 dark:bg-green-950/20"
                  data-testid={`strength-item-${index}`}
                >
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary" className="font-semibold">
                      #{index + 1}
                    </Badge>
                    <div>
                      <div className="font-medium">{item.label}</div>
                      <div className="text-xs text-muted-foreground">{item.acronym}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {item.score}
                    </span>
                    <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Gaps */}
        <Card data-testid="card-top-gaps">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-orange-500" />
              Top 3 Opportunities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {gaps.map((item, index) => (
                <div 
                  key={item.index}
                  className="flex items-center justify-between p-3 rounded-lg border bg-orange-50/50 dark:bg-orange-950/20"
                  data-testid={`gap-item-${index}`}
                >
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary" className="font-semibold">
                      #{index + 1}
                    </Badge>
                    <div>
                      <div className="font-medium">{item.label}</div>
                      <div className="text-xs text-muted-foreground">{item.acronym}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                      {item.score}
                    </span>
                    <TrendingDown className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* News Rail */}
      <Card data-testid="card-news-rail">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Newspaper className="w-5 h-5" />
            Latest News & Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {newsItems.map((item) => (
              <div 
                key={item.id}
                className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer"
                data-testid={`news-item-${item.id}`}
              >
                <div className="flex items-start gap-3 flex-1">
                  <Sparkles className="w-4 h-4 text-blue-500 mt-1 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="font-medium text-sm">{item.title}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                      <Calendar className="w-3 h-3" />
                      {item.date}
                    </div>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              </div>
            ))}
          </div>
          <Button variant="outline" className="w-full mt-4" asChild>
            <Link to="/news/global">
              View All News
              <ArrowUpRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </CardContent>
      </Card>

      {/* Compare Preview */}
      <Card data-testid="card-compare-preview">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Competitive Comparison
            </div>
            <Badge variant="outline" className="text-xs">
              <Lock className="w-3 h-3 mr-1" />
              Limited Preview
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Own portal - visible */}
            <Card className="border-2 border-primary" data-testid="card-own-portal">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="font-semibold">{primaryPortal?.name}</div>
                  <Badge variant="default" className="text-xs">You</Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-center justify-center py-4">
                  <Gauge value={gppiScore || 0} size={120} />
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{primarySnapshot?.lqi?.score || 0}</div>
                    <div className="text-xs text-muted-foreground">LQI</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{primarySnapshot?.mei?.score || 0}</div>
                    <div className="text-xs text-muted-foreground">MEI</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{primarySnapshot?.dshi?.score || 0}</div>
                    <div className="text-xs text-muted-foreground">DSHI</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{primarySnapshot?.pfos?.score || 0}</div>
                    <div className="text-xs text-muted-foreground">PFOS</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Competitor - blurred */}
            <BlurPreviewCard
              competitorName="Property Portal X"
              score={78}
              trend="up"
              onUpgrade={() => openUpsell('compare')}
              data-testid="card-competitor-blurred"
            />
          </div>
          <Button variant="outline" className="w-full mt-4" asChild>
            <Link to="/compare">
              Open Full Compare Studio
              <ArrowUpRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </CardContent>
      </Card>

      {/* Action Cards */}
      <Card data-testid="card-action-items">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Recommended Actions
            </div>
            <Badge variant="outline" className="text-xs">
              <Lock className="w-3 h-3 mr-1" />
              {actionItems.length - 1} More Available
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* First action - visible */}
            <Card className="border-2" data-testid="action-item-0">
              <CardHeader>
                <CardTitle className="text-base flex items-center justify-between">
                  <span>{actionItems[0].title}</span>
                  <Badge variant="destructive" className="text-xs">{actionItems[0].impact}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {actionItems[0].description}
                </p>
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-xs">
                    Effort: {actionItems[0].effort}
                  </Badge>
                  <Button size="sm" data-testid="button-create-task-0">
                    Create Task
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Remaining actions - blurred */}
            {actionItems.slice(1, 4).map((item, index) => (
              <div key={item.id} className="relative">
                <Card className="border-2 relative">
                  <div 
                    className="absolute inset-0 bg-white/80 dark:bg-black/80 backdrop-blur-sm z-10 flex items-center justify-center rounded-lg cursor-pointer"
                    onClick={() => openUpsell('actioncards')}
                    data-testid={`locked-action-${index + 1}`}
                  >
                    <div className="text-center p-4">
                      <Lock className="w-8 h-8 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
                      <p className="text-xs font-semibold">Unlock with Pro</p>
                    </div>
                  </div>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center justify-between">
                      <span>{item.title}</span>
                      <Badge variant="destructive" className="text-xs">{item.impact}</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      {item.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs">
                        Effort: {item.effort}
                      </Badge>
                      <Button size="sm">Create Task</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* CTAs */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 border-2" data-testid="card-upgrade-cta">
        <CardContent className="py-8">
          <div className="text-center space-y-4">
            <h2 className="text-2xl font-bold text-foreground">
              Ready to unlock the full platform?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Get access to unlimited competitor comparisons, regional cohorts, full evidence access, 
              and expert analyst support with Pro or Regional Global plans.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Button 
                size="lg" 
                onClick={() => openUpsell('compare')}
                data-testid="button-unlock-benchmarking"
              >
                <Trophy className="w-4 h-4 mr-2" />
                Unlock Full Benchmarking
              </Button>
              <Button size="lg" variant="outline" data-testid="button-book-analyst">
                <ExternalLink className="w-4 h-4 mr-2" />
                Book an Analyst
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Pro starts at $12,000/year • Regional Global plans available
            </p>
          </div>
        </CardContent>
      </Card>

      <UpsellModal
        isOpen={isUpsellOpen}
        onClose={() => setIsUpsellOpen(false)}
        variant={upsellVariant}
        currentPlan={user?.plan as any}
        onUpgrade={handleUpgrade}
      />
    </div>
  );
}
