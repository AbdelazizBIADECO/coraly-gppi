import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  Star, TrendingDown, TrendingUp, Users, Briefcase, Building, Smartphone, Globe, 
  CheckCircle, AlertCircle, Award, Target, BarChart3, AlertTriangle, ExternalLink, 
  Info, Shield, DollarSign, Heart, FileText, Verified, Eye, MessageSquare 
} from "lucide-react";
import { Snapshot } from "@shared/schema";

// Static consolidated data from the provided JSON files
const consolidatedData = {
  marketplace: "Property Finder",
  country: "UAE",
  global_sentiment_score: 70.4,
  last_updated: "2025-09-21",
  subscores: {
    product_experience: 87.0,
    trust_and_safety: 60.0,
    fraud_and_scam_risk: 77.3,
    customer_service: 57.1,
    pricing_fairness: 55.0,
    brand_perception: 66.0
  },
  audience_sentiment: {
    user_sentiment_score: 73.8,
    agent_sentiment_score: 45.0,
    employee_sentiment_score: 86.0
  },
  source_signals: {
    app_store: {
      rating: 4.7,
      ratings_count: 7600,
      evidence: ["https://apps.apple.com/ae/app/property-finder-real-estate/id897540233"]
    },
    google_play: {
      rating: 4.0,
      reviews_count: 6530,
      installs: "1M+",
      evidence: ["https://play.google.com/store/apps/details?id=ae.propertyfinder.propertyfinder&hl=en_US"]
    },
    review_aggregators: {
      trustpilot_score: 1.9,
      reviews_count: 33,
      evidence: ["https://www.trustpilot.com/review/www.propertyfinder.ae"]
    },
    employee_reviews: {
      glassdoor_score: 4.4,
      ceo_approval: 95,
      would_recommend_pct: 91,
      evidence: ["https://www.glassdoor.com/Reviews/Property-Finder-Reviews-E1176641.htm"]
    }
  },
  insights: [
    {
      title: "iOS App Strength",
      insight: "User experience on iOS is a clear strength (high 4.7-star signal)",
      confidence: "high",
      impact_area: "Product"
    },
    {
      title: "Android UX Gaps", 
      insight: "Android feedback flags login issues, wrong pins, and pricing inaccuracies",
      confidence: "medium",
      impact_area: "Product"
    },
    {
      title: "Strategic Capital Inflow",
      insight: "A $525m strategic investment led by Permira signals balance-sheet strength",
      confidence: "high",
      impact_area: "Investment/Strategic"
    }
  ],
  evidence_sources: {
    "terms_pf_flex": "https://www.propertyfinder.com/terms-conditions-pf-flex/",
    "terms_single_use_premium": "https://www.propertyfinder.com/terms-conditions-single-use-premium/",
    "help_center": "https://support.propertyfinder.ae/hc/en-us",
    "dld_permit": "https://dubailand.gov.ae/en/eservices/request-a-real-estate-permit/",
    "dld_verify": "https://dubailand.gov.ae/en/eservices/validate-real-estate-licenses-and-permits/",
    "reuters_investment": "https://www.reuters.com/markets/asia/property-finder-receives-525-million-investment-led-by-permira-2025-09-09/"
  }
};

// Types for Community Voices
interface ForumEvidence {
  id: string;
  portalId: string;
  country: string;
  forumId: string;
  forumName: string;
  threadUrl: string;
  threadTitle: string;
  postedAt: string;
  lastActiveAt: string | null;
  quote: string;
  sentiment: "positive" | "neutral" | "negative";
  drivers: string[];
  activity: "low" | "medium" | "high";
  confidence: number;
  lang: string;
}

interface ForumDrivers {
  positive: { driver: string; count: number }[];
  negative: { driver: string; count: number }[];
}

function CommunityVoices({ portalId }: { portalId: string }) {
  // Telemetry function
  const logTelemetry = async (eventType: string, context: string, metadata?: Record<string, any>) => {
    try {
      await fetch('/api/telemetry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventType,
          feature: 'community_voices',
          context,
          metadata
        })
      });
    } catch (error) {
      console.error('Failed to log telemetry:', error);
    }
  };

  // Log view event when component mounts
  useEffect(() => {
    logTelemetry('view', 'mei_community_tab', { portalId });
  }, [portalId]);

  const { data: forums, isLoading: forumsLoading, isError: forumsError, error: forumsErrorObj } = useQuery<ForumEvidence[]>({
    queryKey: ['/api/portals', portalId, 'forums'],
    queryFn: async () => {
      const response = await fetch(`/api/portals/${portalId}/forums?limit=5`);
      if (!response.ok) {
        if (response.status === 403) {
          throw new Error('PLAN_REQUIRED');
        }
        throw new Error('Failed to fetch forums');
      }
      return response.json();
    },
    retry: false
  });

  const { data: drivers, isLoading: driversLoading } = useQuery<ForumDrivers>({
    queryKey: ['/api/portals', portalId, 'forums', 'drivers'],
    queryFn: async () => {
      const response = await fetch(`/api/portals/${portalId}/forums/drivers?window=90d`);
      if (!response.ok) {
        if (response.status === 403) {
          return { positive: [], negative: [] }; // Return empty if not authorized
        }
        throw new Error('Failed to fetch drivers');
      }
      return response.json();
    },
    retry: false
  });

  const isLoading = forumsLoading || driversLoading;

  // Check if user doesn't have access (403 error)
  const isPlanRequired = forumsError && forumsErrorObj?.message === 'PLAN_REQUIRED';

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse" data-testid="community-loading">
        <div className="h-48 bg-muted rounded-lg"></div>
        <div className="h-64 bg-muted rounded-lg"></div>
      </div>
    );
  }

  // Show upgrade prompt for Free users
  if (isPlanRequired) {
    return (
      <Card data-testid="community-plan-required">
        <CardContent className="text-center py-12">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
              <MessageSquare className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">Community Voices Available on Pro+</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Access real-time forum discussions, sentiment drivers, and community insights to understand what users are saying about this portal.
              </p>
            </div>
            <div className="flex items-center gap-4 mt-2">
              <Button 
                variant="default" 
                size="lg" 
                data-testid="upgrade-community"
                onClick={() => logTelemetry('click', 'upgrade_button', { source: 'community_voices' })}
              >
                Upgrade to Pro+
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                onClick={() => logTelemetry('click', 'learn_more_button', { source: 'community_voices' })}
              >
                Learn More
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "positive": return "text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/20 border-green-200";
      case "negative": return "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 border-red-200";
      default: return "text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-950/20 border-gray-200";
    }
  };

  const getActivityBadge = (activity: string) => {
    switch (activity) {
      case "high": return <Badge variant="default">High Activity</Badge>;
      case "medium": return <Badge variant="secondary">Medium Activity</Badge>;
      default: return <Badge variant="outline">Low Activity</Badge>;
    }
  };

  const formatDriverName = (driver: string) => {
    return driver.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <div className="space-y-6">
      {/* Top Drivers Section */}
      {drivers && (drivers.positive.length > 0 || drivers.negative.length > 0) && (
        <Card data-testid="forum-drivers-card">
          <CardHeader>
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              <CardTitle>Top Discussion Drivers (Last 90 Days)</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Positive Drivers */}
              {drivers.positive.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span className="font-medium text-green-700 dark:text-green-400">What Users Love</span>
                  </div>
                  <div className="space-y-2">
                    {drivers.positive.map((d, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200" data-testid={`driver-positive-${i}`}>
                        <span className="font-medium text-green-800 dark:text-green-200">{formatDriverName(d.driver)}</span>
                        <Badge variant="outline" className="bg-white dark:bg-green-950">{d.count} mentions</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Negative Drivers */}
              {drivers.negative.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <TrendingDown className="w-4 h-4 text-red-600" />
                    <span className="font-medium text-red-700 dark:text-red-400">Common Complaints</span>
                  </div>
                  <div className="space-y-2">
                    {drivers.negative.map((d, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200" data-testid={`driver-negative-${i}`}>
                        <span className="font-medium text-red-800 dark:text-red-200">{formatDriverName(d.driver)}</span>
                        <Badge variant="outline" className="bg-white dark:bg-red-950">{d.count} mentions</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Forums List */}
      <Card data-testid="forums-list-card">
        <CardHeader>
          <CardTitle>Community Discussions & Forums</CardTitle>
        </CardHeader>
        <CardContent>
          {!forums || forums.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground" data-testid="no-forums-message">
              No forum discussions found for this portal.
            </div>
          ) : (
            <div className="space-y-4">
              {forums.map((forum, index) => (
                <div 
                  key={forum.id} 
                  className={`p-4 rounded-lg border ${getSentimentColor(forum.sentiment)}`}
                  data-testid={`forum-${index}`}
                >
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-sm">{forum.forumName}</span>
                        {getActivityBadge(forum.activity)}
                        <Badge variant="outline" className="text-xs">
                          {forum.sentiment === "positive" && "👍 Positive"}
                          {forum.sentiment === "negative" && "👎 Negative"}
                          {forum.sentiment === "neutral" && "😐 Neutral"}
                        </Badge>
                      </div>
                      <a 
                        href={forum.threadUrl} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-xs text-muted-foreground hover:underline flex items-center gap-1"
                        data-testid={`forum-link-${index}`}
                        onClick={() => logTelemetry('click', 'forum_link', { 
                          forumId: forum.forumId, 
                          forumName: forum.forumName,
                          sentiment: forum.sentiment 
                        })}
                      >
                        {forum.threadTitle}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-muted-foreground">
                        Confidence: {Math.round(forum.confidence * 100)}%
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white/50 dark:bg-black/20 p-3 rounded border border-dashed mb-2">
                    <p className="text-sm italic" data-testid={`forum-quote-${index}`}>
                      "{forum.quote}"
                    </p>
                  </div>

                  {forum.drivers.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {forum.drivers.map((driver, dIdx) => (
                        <Badge key={dIdx} variant="secondary" className="text-xs" data-testid={`forum-driver-${index}-${dIdx}`}>
                          {formatDriverName(driver)}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function MEI() {
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const [selectedEvidence, setSelectedEvidence] = useState<string | null>(null);

  const { data: snapshot, isLoading, isError, error } = useQuery<Snapshot>({
    queryKey: ['/api/portals/portal-1/snapshots/latest'],
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6 animate-pulse" data-testid="mei-loading">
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
      <div className="p-6" data-testid="mei-error">
        <Card className="text-center py-12">
          <CardContent>
            <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-red-500" />
            <h2 className="text-lg font-semibold mb-2">Failed to Load MEI Data</h2>
            <p className="text-muted-foreground mb-4">
              {error instanceof Error ? error.message : 'Unable to fetch market experience insights.'}
            </p>
            <Button onClick={() => window.location.reload()} data-testid="retry-mei">
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const openEvidenceDrawer = (evidence: string) => {
    setSelectedEvidence(evidence);
    setEvidenceOpen(true);
  };

  const ScoreCard = ({ title, score, icon: Icon, evidenceKey }: { 
    title: string; 
    score: number; 
    icon: any;
    evidenceKey?: string;
  }) => (
    <Card className="relative">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <Icon className="w-4 h-4" />
            {title}
          </div>
          <div className="flex items-center gap-2">
            {evidenceKey && (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                onClick={() => openEvidenceDrawer(evidenceKey)}
                data-testid={`evidence-${title.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <Eye className="w-3 h-3" />
              </Button>
            )}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                  <Info className="w-3 h-3" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64 text-xs">
                <div className="space-y-2">
                  <div className="font-medium">Methodology</div>
                  <div className="text-muted-foreground">
                    Score calculated from consolidated cross-model analysis with evidence-weighted merge.
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="text-center">
          <div className="text-2xl font-bold text-foreground" data-testid={`score-${title.toLowerCase().replace(/\s+/g, '-')}`}>
            {score.toFixed(1)}
          </div>
          <Progress value={score} className="mt-2 h-2" />
        </div>
      </CardContent>
    </Card>
  );

  const PricingChip = ({ label, evidenceKey }: { label: string; evidenceKey: string }) => (
    <Badge
      variant="secondary"
      className="cursor-pointer hover:bg-secondary/80"
      onClick={() => openEvidenceDrawer(evidenceKey)}
      data-testid={`pricing-chip-${label.toLowerCase().replace(/\s+/g, '-')}`}
    >
      {label}
      <ExternalLink className="w-3 h-3 ml-1" />
    </Badge>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" data-testid="mei-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-2" data-testid="mei-title">
            Market Experience Index (MEI)
          </h1>
          <p className="text-muted-foreground">
            Comprehensive stakeholder sentiment analysis across consumers, agents, and employees
          </p>
        </div>
        <div className="text-right text-sm text-muted-foreground">
          Last updated: {consolidatedData.last_updated}
        </div>
      </div>

      {/* Level 0 - EMI Overview */}
      
      {/* Top Row: EMI Score Ring & Subscore Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* EMI Score Ring */}
        <Card className="lg:col-span-1">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-lg flex items-center justify-center gap-2">
              EMI Score
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <Info className="w-4 h-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-72 text-sm">
                  <div className="space-y-2">
                    <div className="font-medium">EMI Methodology</div>
                    <div className="text-muted-foreground">
                      Global score uses weights 30/20/15/15/10/10 over Product/Trust&Safety/Fraud/CustomerService/Pricing/Brand.
                      Consolidated from cross-model analysis with evidence-weighted merge.
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <div className="relative w-32 h-32 mx-auto mb-4">
              <svg className="w-32 h-32 transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  stroke="hsl(var(--muted))"
                  strokeWidth="8"
                  fill="none"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  stroke="hsl(var(--primary))"
                  strokeWidth="8"
                  strokeDasharray={`${(consolidatedData.global_sentiment_score / 100) * 351.86} 351.86`}
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-3xl font-bold text-foreground" data-testid="emi-global-score">
                    {consolidatedData.global_sentiment_score}
                  </div>
                  <div className="text-xs text-muted-foreground">/ 100</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 6 Subscore Cards */}
        <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-3 gap-4">
          <ScoreCard
            title="Product"
            score={consolidatedData.subscores.product_experience}
            icon={Smartphone}
            evidenceKey="app_store"
          />
          <ScoreCard
            title="Trust & Safety"
            score={consolidatedData.subscores.trust_and_safety}
            icon={Shield}
            evidenceKey="dld_verify"
          />
          <ScoreCard
            title="Fraud Risk"
            score={consolidatedData.subscores.fraud_and_scam_risk}
            icon={AlertTriangle}
            evidenceKey="trustpilot"
          />
          <ScoreCard
            title="Customer Service"
            score={consolidatedData.subscores.customer_service}
            icon={Users}
            evidenceKey="help_center"
          />
          <ScoreCard
            title="Pricing Fairness"
            score={consolidatedData.subscores.pricing_fairness}
            icon={DollarSign}
            evidenceKey="terms_pf_flex"
          />
          <ScoreCard
            title="Brand Perception"
            score={consolidatedData.subscores.brand_perception}
            icon={Award}
            evidenceKey="reuters_investment"
          />
        </div>
      </div>

      {/* Middle Row: Snapshots */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Consumer Snapshot */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Consumer Snapshot
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Smartphone className="w-4 h-4" />
                  <span className="font-medium">iOS</span>
                </div>
                <div className="flex items-center justify-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-bold">{consolidatedData.source_signals.app_store.rating}</span>
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {(consolidatedData.source_signals.app_store.ratings_count / 1000).toFixed(1)}K reviews
                </div>
              </div>
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Globe className="w-4 h-4" />
                  <span className="font-medium">Android</span>
                </div>
                <div className="flex items-center justify-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-bold">{consolidatedData.source_signals.google_play.rating}</span>
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {(consolidatedData.source_signals.google_play.reviews_count / 1000).toFixed(1)}K reviews
                </div>
              </div>
            </div>
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Heart className="w-4 h-4" />
                <span className="font-medium">Trustpilot</span>
              </div>
              <div className="flex items-center justify-center gap-1">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="font-bold">{consolidatedData.source_signals.review_aggregators.trustpilot_score}</span>
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {consolidatedData.source_signals.review_aggregators.reviews_count} reviews
                <Badge variant="outline" className="ml-2 text-xs">EB-shrunk</Badge>
              </div>
            </div>
            <div className="text-xs text-muted-foreground p-2 bg-blue-50 dark:bg-blue-950/20 rounded border">
              <strong>Why this matters:</strong> Consumer ratings across platforms indicate overall user satisfaction and product-market fit.
            </div>
          </CardContent>
        </Card>

        {/* Agents Snapshot */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5" />
              Agents Snapshot
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm font-medium mb-2">Pricing Terms at a Glance</div>
              <div className="flex flex-wrap gap-2">
                <PricingChip label="Credits Expire" evidenceKey="terms_pf_flex" />
                <PricingChip label="No Refunds" evidenceKey="terms_single_use_premium" />
                <PricingChip label="Opaque Pricing" evidenceKey="help_center" />
              </div>
            </div>
            <div className="text-xs text-muted-foreground p-2 bg-yellow-50 dark:bg-yellow-950/20 rounded border">
              <strong>Agent Sentiment:</strong> {consolidatedData.audience_sentiment.agent_sentiment_score}/100 - Mixed ROI sentiment with pricing transparency concerns.
            </div>
          </CardContent>
        </Card>

        {/* Employees Snapshot */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="w-5 h-5" />
              Employees Snapshot  
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Overall</span>
                <div className="flex items-center gap-2">
                  <Progress value={consolidatedData.source_signals.employee_reviews.glassdoor_score * 20} className="w-20 h-2" />
                  <span className="font-bold">{consolidatedData.source_signals.employee_reviews.glassdoor_score}</span>
                </div>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>CEO Approval</span>
                <span className="font-medium">{consolidatedData.source_signals.employee_reviews.ceo_approval}%</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>Would Recommend</span>
                <span className="font-medium">{consolidatedData.source_signals.employee_reviews.would_recommend_pct}%</span>
              </div>
            </div>
            <div className="text-xs text-muted-foreground p-2 bg-green-50 dark:bg-green-950/20 rounded border">
              <strong>Employee Sentiment:</strong> {consolidatedData.audience_sentiment.employee_sentiment_score}/100 - Strong internal culture and leadership approval.
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Trust & Safety + Brand Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trust & Safety Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Trust & Safety Panel
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="cursor-pointer" onClick={() => openEvidenceDrawer("dld_verify")}>
                <Verified className="w-3 h-3 mr-1" />
                Verified Listings
              </Badge>
              <Badge variant="secondary" className="cursor-pointer" onClick={() => openEvidenceDrawer("dld_permit")}>
                <FileText className="w-3 h-3 mr-1" />
                DLD Trakheesi Check
              </Badge>
              <Badge variant="secondary" className="cursor-pointer" onClick={() => openEvidenceDrawer("help_center")}>
                <ExternalLink className="w-3 h-3 mr-1" />
                License Verification
              </Badge>
            </div>
            <div className="p-3 bg-red-50 dark:bg-red-950/20 rounded border border-red-200">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5" />
                <div className="text-sm">
                  <div className="font-medium text-red-800 dark:text-red-200">Recent Complaints Signal</div>
                  <div className="text-red-700 dark:text-red-300">Scam complaints persist - documented fraud exposure in last 12 months.</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Brand/Signals Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5" />
              Brand & Signals Panel
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div 
              className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-950/30 transition-colors"
              onClick={() => openEvidenceDrawer("reuters_investment")}
            >
              <div className="flex items-start gap-3">
                <Award className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <div className="font-medium text-blue-800 dark:text-blue-200">Strategic Investment</div>
                  <div className="text-sm text-blue-700 dark:text-blue-300 mb-2">
                    $525M funding led by Permira signals strong balance-sheet and growth runway
                  </div>
                  <Badge variant="outline" className="text-xs">
                    <ExternalLink className="w-3 h-3 mr-1" />
                    Reuters Coverage
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Level 1 - Drilldown Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="consumers" data-testid="tab-consumers">Consumers</TabsTrigger>
          <TabsTrigger value="agents" data-testid="tab-agents">Agents</TabsTrigger>
          <TabsTrigger value="employees" data-testid="tab-employees">Employees</TabsTrigger>
          <TabsTrigger value="trust-safety" data-testid="tab-trust-safety">Trust & Safety</TabsTrigger>
          <TabsTrigger value="brand" data-testid="tab-brand">Brand</TabsTrigger>
          <TabsTrigger value="community" data-testid="tab-community">Community</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {consolidatedData.insights.map((insight, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-lg">
                    {insight.title}
                    <Badge variant={insight.confidence === 'high' ? 'default' : 'secondary'}>
                      {insight.confidence} confidence
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-3">{insight.insight}</p>
                  <Badge variant="outline">{insight.impact_area}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="consumers" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>App Store Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Smartphone className="w-8 h-8 text-blue-500" />
                      <div>
                        <div className="font-medium">iOS App Store</div>
                        <div className="text-sm text-muted-foreground">{(consolidatedData.source_signals.app_store.ratings_count / 1000).toFixed(1)}K reviews</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">{consolidatedData.source_signals.app_store.rating}</div>
                      <div className="flex items-center">
                        {[1,2,3,4,5].map((star) => (
                          <Star 
                            key={star} 
                            className={`w-4 h-4 ${star <= Math.floor(consolidatedData.source_signals.app_store.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Globe className="w-8 h-8 text-green-500" />
                      <div>
                        <div className="font-medium">Google Play Store</div>
                        <div className="text-sm text-muted-foreground">{(consolidatedData.source_signals.google_play.reviews_count / 1000).toFixed(1)}K reviews • {consolidatedData.source_signals.google_play.installs}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">{consolidatedData.source_signals.google_play.rating}</div>
                      <div className="flex items-center">
                        {[1,2,3,4,5].map((star) => (
                          <Star 
                            key={star} 
                            className={`w-4 h-4 ${star <= Math.floor(consolidatedData.source_signals.google_play.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Review Aggregators</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Heart className="w-8 h-8 text-purple-500" />
                    <div>
                      <div className="font-medium">Trustpilot</div>
                      <div className="text-sm text-muted-foreground">
                        {consolidatedData.source_signals.review_aggregators.reviews_count} reviews
                        <Badge variant="outline" className="ml-2 text-xs">EB-shrunk to mitigate small-n bias</Badge>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">{consolidatedData.source_signals.review_aggregators.trustpilot_score}</div>
                    <div className="flex items-center">
                      {[1,2,3,4,5].map((star) => (
                        <Star 
                          key={star} 
                          className={`w-4 h-4 ${star <= Math.floor(consolidatedData.source_signals.review_aggregators.trustpilot_score) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  iOS App Strength
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Badge variant="secondary" className="mb-2">High Confidence</Badge>
                  <p className="text-sm text-muted-foreground">
                    User experience on iOS is a clear strength (high 4.7-star signal) across ChatGPT and Consolidator; 
                    Claude lacks star counts and Gemini's app IDs diverge, but directionally all note strong UX and map search.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-yellow-500" />
                  Android UX Gaps
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Badge variant="outline" className="mb-2">Medium Confidence</Badge>
                  <p className="text-sm text-muted-foreground">
                    Android feedback flags login issues, wrong pins, and pricing inaccuracies; ChatGPT and Claude surface these consistently, 
                    while Gemini reports higher star ratings that conflict with others—keep attention on Android parity.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="agents" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Pricing Fairness</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <PricingChip label="Credit Expiry" evidenceKey="terms_pf_flex" />
                  <PricingChip label="Non-refundable Premium" evidenceKey="terms_single_use_premium" />
                  <PricingChip label="Opaque Rate Card" evidenceKey="help_center" />
                </div>
                <div className="text-sm text-muted-foreground p-3 bg-yellow-50 dark:bg-yellow-950/20 rounded border">
                  Terms document strict policies: PF Flex credits expire and Single-Use Premiums are non-refundable; 
                  this is consistent across RAWs and informs perceived pricing fairness and agent risk.
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Lead Quality & ROI</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <div className="text-sm font-medium mb-1">SuperAgent Responsiveness</div>
                    <div className="text-xs text-muted-foreground">
                      "SuperAgent uses millions of data points and aims to help home-seekers find the most responsive agents."
                    </div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="text-sm font-medium mb-1">Response Criteria</div>
                    <div className="text-xs text-muted-foreground">
                      "Criteria include WhatsApp response time and overall response rate."
                    </div>
                  </div>
                </div>
                <div className="text-sm text-muted-foreground p-3 bg-blue-50 dark:bg-blue-950/20 rounded border">
                  Agent feedback shows high lead volume but inconsistent quality and rising CPL, with some praising optimization help from PF support.
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Support & SLA</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">Help Center</div>
                    <div className="text-sm text-muted-foreground">Support contact provided: support@propertyfinder.ae</div>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => openEvidenceDrawer("help_center")}
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </div>
                <div className="text-sm text-muted-foreground p-3 bg-yellow-50 dark:bg-yellow-950/20 rounded border">
                  <strong>Note:</strong> No uptime guarantee; explicit disclaimer of potential technological failure.
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="employees" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Glassdoor Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-foreground mb-2">
                    {consolidatedData.source_signals.employee_reviews.glassdoor_score}
                  </div>
                  <div className="text-sm text-muted-foreground">Overall Rating</div>
                  <Progress value={consolidatedData.source_signals.employee_reviews.glassdoor_score * 20} className="mt-2" />
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-foreground mb-2">
                    {consolidatedData.source_signals.employee_reviews.ceo_approval}%
                  </div>
                  <div className="text-sm text-muted-foreground">CEO Approval</div>
                  <Progress value={consolidatedData.source_signals.employee_reviews.ceo_approval} className="mt-2" />
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-foreground mb-2">
                    {consolidatedData.source_signals.employee_reviews.would_recommend_pct}%
                  </div>
                  <div className="text-sm text-muted-foreground">Would Recommend</div>
                  <Progress value={consolidatedData.source_signals.employee_reviews.would_recommend_pct} className="mt-2" />
                </div>
              </div>
              <div className="mt-6 p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <div className="font-medium text-green-800 dark:text-green-200">Talent & Culture Tailwind</div>
                    <div className="text-sm text-green-700 dark:text-green-300">
                      Employee sentiment is strong (Glassdoor 4.4+ across multiple RAWs) with active hiring and recent leadership additions—supportive of execution capacity during a scaling cycle.
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trust-safety" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Verification Systems</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Verified className="w-6 h-6 text-green-500" />
                      <div>
                        <div className="font-medium">DLD Trakheesi Permits</div>
                        <div className="text-sm text-muted-foreground">Apply for real estate permits</div>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => openEvidenceDrawer("dld_permit")}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Shield className="w-6 h-6 text-blue-500" />
                      <div>
                        <div className="font-medium">License Verification</div>
                        <div className="text-sm text-muted-foreground">Verify DLD licenses and permits</div>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => openEvidenceDrawer("dld_verify")}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="text-sm text-muted-foreground p-3 bg-green-50 dark:bg-green-950/20 rounded border">
                  Verified listings and licensing/permit checks (DLD Trakheesi) are repeatedly cited as positives that can mitigate bad actors.
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Complaints Signal</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-4 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-6 h-6 text-red-600 mt-0.5" />
                    <div>
                      <div className="font-medium text-red-800 dark:text-red-200 mb-2">Fraud Risk Exposure</div>
                      <div className="text-sm text-red-700 dark:text-red-300 mb-3">
                        Documented scam/bait-and-switch complaints appear in the past 12 months across sources, 
                        implying non-zero residual fraud exposure despite verification tools.
                      </div>
                      <Badge variant="destructive">High Confidence Signal</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="brand" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Strategic Investment & Press</CardTitle>
            </CardHeader>
            <CardContent>
              <div 
                className="p-6 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-950/30 transition-colors"
                onClick={() => openEvidenceDrawer("reuters_investment")}
              >
                <div className="flex items-start gap-4">
                  <Award className="w-8 h-8 text-blue-600 mt-1" />
                  <div className="flex-1">
                    <div className="text-xl font-bold text-blue-800 dark:text-blue-200 mb-2">
                      $525M Strategic Investment
                    </div>
                    <div className="text-blue-700 dark:text-blue-300 mb-4">
                      Property Finder receives $525 million strategic investment led by Permira, with Blackstone participation reported.
                      This signals balance-sheet strength and runway for product quality and trust initiatives.
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="default">High Confidence</Badge>
                      <Badge variant="outline">Reuters Coverage</Badge>
                      <Button variant="ghost" size="sm">
                        <ExternalLink className="w-4 h-4 mr-2" />
                        View Source
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="community" className="space-y-4" data-testid="community-voices-content">
          <CommunityVoices portalId="portal-1" />
        </TabsContent>
      </Tabs>

      {/* Evidence Drawer */}
      <Sheet open={evidenceOpen} onOpenChange={setEvidenceOpen}>
        <SheetContent className="w-[400px] sm:w-[500px]">
          <SheetHeader>
            <SheetTitle>Evidence & Sources</SheetTitle>
          </SheetHeader>
          <div className="mt-6 space-y-4">
            {selectedEvidence && (
              <div className="space-y-4">
                <div className="p-4 bg-muted/50 rounded-lg">
                  <div className="font-medium mb-2">Source Reference</div>
                  <div className="text-sm text-muted-foreground break-all">
                    {consolidatedData.evidence_sources[selectedEvidence as keyof typeof consolidatedData.evidence_sources]}
                  </div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="font-medium mb-2">Evidence Type</div>
                  <div className="text-sm text-muted-foreground">
                    {selectedEvidence === 'terms_pf_flex' && 'PF Flex Terms & Conditions - Credit expiry policy'}
                    {selectedEvidence === 'terms_single_use_premium' && 'Single Use Premium Terms - Non-refundable policy'}
                    {selectedEvidence === 'help_center' && 'Property Finder Help Center - Support documentation'}
                    {selectedEvidence === 'dld_permit' && 'DLD Trakheesi - Real estate permit application service'}
                    {selectedEvidence === 'dld_verify' && 'DLD License Verification - Official license validation service'}
                    {selectedEvidence === 'reuters_investment' && 'Reuters Article - Strategic investment coverage'}
                    {selectedEvidence === 'app_store' && 'iOS App Store - User ratings and reviews'}
                    {selectedEvidence === 'trustpilot' && 'Trustpilot Reviews - Customer feedback platform'}
                  </div>
                </div>
                <Button 
                  className="w-full" 
                  onClick={() => window.open(consolidatedData.evidence_sources[selectedEvidence as keyof typeof consolidatedData.evidence_sources], '_blank')}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open Source URL
                </Button>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}