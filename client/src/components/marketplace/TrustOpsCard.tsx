import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Clock, Copy, AlertTriangle, CheckCircle2 } from "lucide-react";

type TrustOpsMetrics = {
  responseSlaPct?: number;
  duplicateRate?: number;
  deListTimeDays?: number;
};

type TrustOpsCardProps = {
  metrics?: TrustOpsMetrics;
  title?: string;
};

export default function TrustOpsCard({ 
  metrics = {}, 
  title = "Trust & Operations" 
}: TrustOpsCardProps) {
  const getScoreColor = (score: number, thresholds: { good: number; fair: number }) => {
    if (score >= thresholds.good) return "text-green-600 dark:text-green-400";
    if (score >= thresholds.fair) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getScoreIcon = (score: number, thresholds: { good: number; fair: number }) => {
    if (score >= thresholds.good) return <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />;
    if (score >= thresholds.fair) return <Clock className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />;
    return <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400" />;
  };

  const getProgressColor = (score: number, thresholds: { good: number; fair: number }) => {
    if (score >= thresholds.good) return "bg-green-500";
    if (score >= thresholds.fair) return "bg-yellow-500";
    return "bg-red-500";
  };

  const responseSlaPct = metrics.responseSlaPct || 0;
  const duplicateRate = (metrics.duplicateRate || 0) * 100; // Convert to percentage
  const deListTimeDays = metrics.deListTimeDays || 0;

  // Quality thresholds
  const slaThresholds = { good: 85, fair: 70 };
  const duplicateThresholds = { good: 5, fair: 10 }; // Lower is better for duplicates
  const delistThresholds = { good: 30, fair: 60 }; // Lower is better for delist time

  const getDuplicateColor = (rate: number) => {
    if (rate <= duplicateThresholds.good) return "text-green-600 dark:text-green-400";
    if (rate <= duplicateThresholds.fair) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getDelistColor = (days: number) => {
    if (days <= delistThresholds.good) return "text-green-600 dark:text-green-400";
    if (days <= delistThresholds.fair) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  return (
    <Card data-testid="trustops-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" />
          {title}
        </CardTitle>
        <CardDescription>
          Operational quality and trust metrics
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Response SLA */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Response SLA</span>
              {getScoreIcon(responseSlaPct, slaThresholds)}
            </div>
            <div className="text-right">
              <div className={`text-lg font-bold ${getScoreColor(responseSlaPct, slaThresholds)}`}>
                {responseSlaPct.toFixed(1)}%
              </div>
              <div className="text-xs text-muted-foreground">within 24h</div>
            </div>
          </div>
          <Progress 
            value={responseSlaPct} 
            className="h-2"
            data-testid="progress-sla"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>0%</span>
            <span className="text-green-600 dark:text-green-400">85%+ Good</span>
            <span>100%</span>
          </div>
        </div>

        {/* Duplicate Rate */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Copy className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Duplicate Rate</span>
            </div>
            <div className="text-right">
              <div className={`text-lg font-bold ${getDuplicateColor(duplicateRate)}`}>
                {duplicateRate.toFixed(1)}%
              </div>
              <div className="text-xs text-muted-foreground">of listings</div>
            </div>
          </div>
          <Progress 
            value={Math.min(duplicateRate * 2, 100)} // Scale for visual representation
            className="h-2"
            data-testid="progress-duplicates"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span className="text-green-600 dark:text-green-400">≤5% Good</span>
            <span className="text-yellow-600 dark:text-yellow-400">≤10% Fair</span>
            <span className="text-red-600 dark:text-red-400">&gt;10% Poor</span>
          </div>
        </div>

        {/* De-list Time */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">De-list Time</span>
            </div>
            <div className="text-right">
              <div className={`text-lg font-bold ${getDelistColor(deListTimeDays)}`}>
                {deListTimeDays}
              </div>
              <div className="text-xs text-muted-foreground">days avg</div>
            </div>
          </div>
          <Progress 
            value={Math.max(0, 100 - (deListTimeDays * 1.1))} // Inverse scale
            className="h-2"
            data-testid="progress-delist"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span className="text-green-600 dark:text-green-400">≤30d Good</span>
            <span className="text-yellow-600 dark:text-yellow-400">≤60d Fair</span>
            <span className="text-red-600 dark:text-red-400">&gt;60d Poor</span>
          </div>
        </div>

        {/* Summary Badge */}
        <div className="pt-4 border-t">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Overall Trust Score</span>
            <Badge 
              variant={
                responseSlaPct >= slaThresholds.good && 
                duplicateRate <= duplicateThresholds.good && 
                deListTimeDays <= delistThresholds.good
                  ? "default" 
                  : "secondary"
              }
              data-testid="trust-score-badge"
            >
              {responseSlaPct >= slaThresholds.good && 
               duplicateRate <= duplicateThresholds.good && 
               deListTimeDays <= delistThresholds.good
                ? "Excellent"
                : responseSlaPct >= slaThresholds.fair && 
                  duplicateRate <= duplicateThresholds.fair && 
                  deListTimeDays <= delistThresholds.fair
                  ? "Good"
                  : "Needs Improvement"
              }
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}