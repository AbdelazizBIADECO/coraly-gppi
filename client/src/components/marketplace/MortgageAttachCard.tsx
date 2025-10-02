import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Home, Users, Clock, TrendingUp } from "lucide-react";

type MortgageAttachMetrics = {
  preapprovalRate?: number;
  lendersIntegrated?: number;
  tatHours?: number;
};

type MortgageAttachCardProps = {
  metrics?: MortgageAttachMetrics;
  title?: string;
};

export default function MortgageAttachCard({ 
  metrics = {}, 
  title = "Mortgage Attachment" 
}: MortgageAttachCardProps) {
  const preapprovalRate = (metrics.preapprovalRate || 0) * 100; // Convert to percentage
  const lendersIntegrated = metrics.lendersIntegrated || 0;
  const tatHours = metrics.tatHours || 0;

  const getPreapprovalColor = (rate: number) => {
    if (rate >= 25) return "text-green-600 dark:text-green-400";
    if (rate >= 15) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getLenderIntegrationColor = (count: number) => {
    if (count >= 10) return "text-green-600 dark:text-green-400";
    if (count >= 5) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getTatColor = (hours: number) => {
    if (hours <= 24) return "text-green-600 dark:text-green-400";
    if (hours <= 72) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getAttachmentScore = () => {
    let score = 0;
    if (preapprovalRate >= 25) score += 40;
    else if (preapprovalRate >= 15) score += 25;
    else score += 10;

    if (lendersIntegrated >= 10) score += 30;
    else if (lendersIntegrated >= 5) score += 20;
    else score += 5;

    if (tatHours <= 24) score += 30;
    else if (tatHours <= 72) score += 20;
    else score += 5;

    return score;
  };

  const overallScore = getAttachmentScore();

  const formatTat = (hours: number) => {
    if (hours < 24) return `${hours}h`;
    const days = Math.round(hours / 24);
    return `${days}d`;
  };

  return (
    <Card data-testid="mortgage-attach-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Home className="w-5 h-5" />
          {title}
        </CardTitle>
        <CardDescription>
          Mortgage pre-approval and lender integration performance
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Pre-approval Rate */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Pre-approval Rate</span>
            </div>
            <div className="text-right">
              <div className={`text-lg font-bold ${getPreapprovalColor(preapprovalRate)}`}>
                {preapprovalRate.toFixed(1)}%
              </div>
              <div className="text-xs text-muted-foreground">of inquiries</div>
            </div>
          </div>
          <Progress 
            value={Math.min(preapprovalRate * 2, 100)} // Scale for visual representation
            className="h-2"
            data-testid="progress-preapproval"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>0%</span>
            <span className="text-green-600 dark:text-green-400">25%+ Excellent</span>
            <span>50%</span>
          </div>
        </div>

        {/* Lenders Integrated */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Lender Partners</span>
            </div>
            <div className="text-right">
              <div className={`text-lg font-bold ${getLenderIntegrationColor(lendersIntegrated)}`}>
                {lendersIntegrated}
              </div>
              <div className="text-xs text-muted-foreground">integrated</div>
            </div>
          </div>
          <Progress 
            value={Math.min(lendersIntegrated * 5, 100)} // Scale for visual representation
            className="h-2"
            data-testid="progress-lenders"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>0</span>
            <span className="text-yellow-600 dark:text-yellow-400">5+ Good</span>
            <span className="text-green-600 dark:text-green-400">10+ Excellent</span>
          </div>
        </div>

        {/* Turnaround Time */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Turnaround Time</span>
            </div>
            <div className="text-right">
              <div className={`text-lg font-bold ${getTatColor(tatHours)}`}>
                {formatTat(tatHours)}
              </div>
              <div className="text-xs text-muted-foreground">average</div>
            </div>
          </div>
          <Progress 
            value={Math.max(0, 100 - (tatHours / 168 * 100))} // Inverse scale, max 1 week
            className="h-2"
            data-testid="progress-tat"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span className="text-green-600 dark:text-green-400">≤24h Excellent</span>
            <span className="text-yellow-600 dark:text-yellow-400">≤72h Good</span>
            <span className="text-red-600 dark:text-red-400">&gt;72h Poor</span>
          </div>
        </div>

        {/* Key Metrics Summary */}
        <div className="grid grid-cols-3 gap-4 pt-4 border-t">
          <div className="text-center">
            <div className="text-sm text-muted-foreground">Coverage</div>
            <Badge variant="outline" className="mt-1">
              {lendersIntegrated >= 10 ? "Comprehensive" : lendersIntegrated >= 5 ? "Good" : "Limited"}
            </Badge>
          </div>
          <div className="text-center">
            <div className="text-sm text-muted-foreground">Speed</div>
            <Badge variant="outline" className="mt-1">
              {tatHours <= 24 ? "Fast" : tatHours <= 72 ? "Standard" : "Slow"}
            </Badge>
          </div>
          <div className="text-center">
            <div className="text-sm text-muted-foreground">Success</div>
            <Badge variant="outline" className="mt-1">
              {preapprovalRate >= 25 ? "High" : preapprovalRate >= 15 ? "Medium" : "Low"}
            </Badge>
          </div>
        </div>

        {/* Overall Score */}
        <div className="pt-4 border-t">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Mortgage Attach Score</span>
            <Badge 
              variant={overallScore >= 80 ? "default" : overallScore >= 60 ? "secondary" : "outline"}
              data-testid="mortgage-score-badge"
            >
              {overallScore}/100
            </Badge>
          </div>
          <Progress value={overallScore} className="h-2 mt-2" />
        </div>
      </CardContent>
    </Card>
  );
}