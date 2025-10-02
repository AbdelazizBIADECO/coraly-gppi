import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Lock, AlertTriangle, TrendingDown, Users, Zap, Building } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import UpsellModal from "@/components/paywall/UpsellModal";

type RiskDimension = {
  score: number;
  label: string;
  details?: Record<string, any>;
};

type InvestorRiskAssessment = {
  overallRisk: {
    score: number;
    label: "Low" | "Medium" | "High";
  };
  regulatoryRisk: RiskDimension & {
    newsRegScore: number;
    communityScamScore: number;
    newsItems: number;
    scamRate: number;
  };
  technicalRisk: RiskDimension & {
    dshiRisk: number;
    cwvRisk: number;
    pfosRisk: number;
    cwvPassRate: number;
  };
  marketRisk: RiskDimension & {
    lqiComponentRisk: number;
    meiNegRisk: number;
    negDriverRate: number;
  };
  competitiveRisk: RiskDimension & {
    deltaRisk: number;
    rankRisk: number;
    gppiDelta: number;
    percentile: number;
  };
  confidence: {
    score: number;
    label: "Low" | "Medium" | "High";
    newsCoverage: number;
    forumCoverage: number;
    cohortStrength: number;
    recency: number;
  };
  portfolioValue: {
    estimate: number;
    method: string;
  };
  valuationMultiple: {
    estimate: number;
    method: string;
  };
};

type InvestorRiskCardProps = {
  assessment?: InvestorRiskAssessment;
  hasAccess: boolean;
  userPlan: "free" | "pro_single" | "pro_country" | "regional_global";
  onUpgrade?: () => void;
};

function RiskGauge({ score, label, size = 80 }: { score: number; label: string; size?: number }) {
  const percentage = (score / 10) * 100;
  const circumference = 2 * Math.PI * 28;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  
  const getColor = (score: number) => {
    if (score < 4) return "text-green-500";
    if (score < 7) return "text-yellow-500";
    return "text-red-500";
  };

  return (
    <div className="flex flex-col items-center space-y-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="transform -rotate-90" width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={28}
            stroke="currentColor"
            strokeWidth="8"
            fill="none"
            className="text-gray-200 dark:text-gray-700"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={28}
            stroke="currentColor"
            strokeWidth="8"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={getColor(score)}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-xl font-bold ${getColor(score)}`}>
            {score.toFixed(1)}
          </span>
        </div>
      </div>
      <span className="text-xs text-center text-muted-foreground font-medium">
        {label}
      </span>
    </div>
  );
}

export default function InvestorRiskCard({ 
  assessment, 
  hasAccess,
  userPlan,
  onUpgrade 
}: InvestorRiskCardProps) {
  const [showUpsellModal, setShowUpsellModal] = useState(false);

  const handleUpgrade = () => {
    setShowUpsellModal(true);
    if (onUpgrade) onUpgrade();
  };

  const getRiskBadgeColor = (label: "Low" | "Medium" | "High") => {
    switch (label) {
      case "Low":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "Medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "High":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
    }
  };

  const getConfidenceBadgeColor = (label: "Low" | "Medium" | "High") => {
    switch (label) {
      case "High":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "Medium":
        return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200";
      case "Low":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
    }
  };

  const formatCurrency = (value: number) => {
    if (value >= 1_000_000_000) {
      return `$${(value / 1_000_000_000).toFixed(1)}B`;
    }
    if (value >= 1_000_000) {
      return `$${(value / 1_000_000).toFixed(0)}M`;
    }
    return `$${value.toLocaleString()}`;
  };

  // Show locked state for Free and Pro Single users
  if (!hasAccess) {
    return (
      <>
        <Card data-testid="investor-risk-card-locked" className="relative overflow-hidden">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingDown className="w-5 h-5" />
                <CardTitle>Investor Risk Assessment</CardTitle>
              </div>
              <Badge 
                variant="secondary" 
                className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                data-testid="badge-risk-locked"
              >
                <Lock className="w-3 h-3 mr-1" />
                Pro Country+
              </Badge>
            </div>
            <CardDescription>
              Comprehensive risk analysis for investment decisions
            </CardDescription>
          </CardHeader>

          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-500" />
                  <div>
                    <div className="font-semibold">Overall Risk</div>
                    <div className="text-xs text-muted-foreground">Regulatory · Technical · Market · Competitive</div>
                  </div>
                </div>
                <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                  Medium
                </Badge>
              </div>

              <div className="relative">
                <div className="absolute inset-0 bg-background/50 backdrop-blur-sm z-10 flex items-center justify-center">
                  <div className="text-center space-y-3">
                    <Lock className="w-12 h-12 mx-auto text-muted-foreground" />
                    <div className="space-y-1">
                      <div className="font-semibold">Unlock Investor Risk Assessment</div>
                      <div className="text-sm text-muted-foreground max-w-sm">
                        Access detailed risk analysis, confidence scoring, and portfolio valuation estimates
                      </div>
                    </div>
                    <Button 
                      onClick={handleUpgrade}
                      data-testid="button-upgrade-risk"
                      className="mt-2"
                    >
                      Upgrade to Pro Country+
                    </Button>
                  </div>
                </div>
                
                <div className="opacity-50 pointer-events-none">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6 p-6">
                    <RiskGauge score={5.2} label="Regulatory" />
                    <RiskGauge score={4.1} label="Technical" />
                    <RiskGauge score={3.8} label="Market" />
                    <RiskGauge score={4.9} label="Competitive" />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <UpsellModal
          isOpen={showUpsellModal}
          onClose={() => setShowUpsellModal(false)}
          variant="evidence"
          currentPlan={userPlan}
          feature="Investor Risk Assessment"
        />
      </>
    );
  }

  // Show full assessment for Pro Country+ and Enterprise
  if (!assessment) {
    return (
      <Card data-testid="investor-risk-card-empty">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingDown className="w-5 h-5" />
            Investor Risk Assessment
          </CardTitle>
          <CardDescription>
            Loading risk analysis...
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card data-testid="investor-risk-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <TrendingDown className="w-5 h-5" />
            <CardTitle>Investor Risk Assessment</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Badge 
              className={getConfidenceBadgeColor(assessment.confidence.label)}
              data-testid="badge-confidence"
            >
              {assessment.confidence.label} Confidence
            </Badge>
            <Badge 
              className={getRiskBadgeColor(assessment.overallRisk.label)}
              data-testid="badge-overall-risk"
            >
              {assessment.overallRisk.label} Risk ({assessment.overallRisk.score.toFixed(1)})
            </Badge>
          </div>
        </div>
        <CardDescription>
          Multi-dimensional risk analysis for investment decisions
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Risk Gauges */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div data-testid="gauge-regulatory">
            <RiskGauge 
              score={assessment.regulatoryRisk.score} 
              label="Regulatory" 
            />
          </div>
          <div data-testid="gauge-technical">
            <RiskGauge 
              score={assessment.technicalRisk.score} 
              label="Technical" 
            />
          </div>
          <div data-testid="gauge-market">
            <RiskGauge 
              score={assessment.marketRisk.score} 
              label="Market" 
            />
          </div>
          <div data-testid="gauge-competitive">
            <RiskGauge 
              score={assessment.competitiveRisk.score} 
              label="Competitive" 
            />
          </div>
        </div>

        {/* Portfolio Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
          <div className="flex items-center gap-3 p-3 bg-muted rounded-lg" data-testid="metric-portfolio-value">
            <Building className="w-5 h-5 text-muted-foreground" />
            <div className="flex-1">
              <div className="text-xs text-muted-foreground">Portfolio Value (Est.)</div>
              <div className="text-lg font-semibold">
                {formatCurrency(assessment.portfolioValue.estimate)}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-muted rounded-lg" data-testid="metric-valuation-multiple">
            <Zap className="w-5 h-5 text-muted-foreground" />
            <div className="flex-1">
              <div className="text-xs text-muted-foreground">Valuation Multiple (Est.)</div>
              <div className="text-lg font-semibold">
                {assessment.valuationMultiple.estimate.toFixed(1)}x
              </div>
            </div>
          </div>
        </div>

        {/* Confidence Breakdown */}
        <div className="space-y-2 pt-4 border-t">
          <div className="text-sm font-medium">Confidence Factors</div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="space-y-1" data-testid="confidence-news">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">News Coverage</span>
                <span className="font-medium">{(assessment.confidence.newsCoverage * 100).toFixed(0)}%</span>
              </div>
              <Progress value={assessment.confidence.newsCoverage * 100} className="h-1" />
            </div>
            <div className="space-y-1" data-testid="confidence-forums">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Forum Coverage</span>
                <span className="font-medium">{(assessment.confidence.forumCoverage * 100).toFixed(0)}%</span>
              </div>
              <Progress value={assessment.confidence.forumCoverage * 100} className="h-1" />
            </div>
            <div className="space-y-1" data-testid="confidence-cohort">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Cohort Strength</span>
                <span className="font-medium">{(assessment.confidence.cohortStrength * 100).toFixed(0)}%</span>
              </div>
              <Progress value={assessment.confidence.cohortStrength * 100} className="h-1" />
            </div>
            <div className="space-y-1" data-testid="confidence-recency">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Data Recency</span>
                <span className="font-medium">{(assessment.confidence.recency * 100).toFixed(0)}%</span>
              </div>
              <Progress value={assessment.confidence.recency * 100} className="h-1" />
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="text-xs text-muted-foreground pt-2 border-t">
          <span className="font-medium">Note:</span> Portfolio value and valuation multiples are proxy estimates calculated from cohort medians and GPPI percentile. External validation recommended for investment decisions.
        </div>
      </CardContent>
    </Card>
  );
}
