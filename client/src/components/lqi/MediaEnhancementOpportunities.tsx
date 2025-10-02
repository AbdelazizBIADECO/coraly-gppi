import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, Calendar } from "lucide-react";

interface MediaEnhancementOpportunitiesProps {
  targets?: { metric: "videoCoverage" | "tourCoverage" | "imagesPerListing"; current: number; target: number }[];
  qualityMetrics?: { imageCompressionScore?: number; lazyLoadingScore?: number };
  priorityActions?: { 
    severity: "Critical" | "High" | "Medium" | "Low"; 
    title: string; 
    estLqiPoints?: number; 
    effort?: "Low" | "Medium" | "High"; 
    listingsAffected?: number 
  }[];
  roadmap90d?: { month: "1" | "2" | "3"; bullets: string[] }[];
}

export function MediaEnhancementOpportunities({ 
  targets, 
  qualityMetrics, 
  priorityActions, 
  roadmap90d 
}: MediaEnhancementOpportunitiesProps) {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "Critical": return "destructive";
      case "High": return "secondary";
      case "Medium": return "outline";
      case "Low": return "outline";
      default: return "outline";
    }
  };

  const getEffortColor = (effort?: string) => {
    switch (effort) {
      case "Low": return "text-green-600";
      case "Medium": return "text-yellow-600";
      case "High": return "text-red-600";
      default: return "text-muted-foreground";
    }
  };

  return (
    <div className="space-y-6">
      {/* Targets & Goals */}
      {targets && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Media Enhancement Targets
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {targets.map((target, index) => (
              <div key={index} className="space-y-2" data-testid={`target-${index}`}>
                <div className="flex justify-between text-sm">
                  <span className="capitalize">{target.metric.replace(/([A-Z])/g, ' $1').trim()}</span>
                  <span>
                    {target.current}% → {target.target}%
                  </span>
                </div>
                <Progress value={(target.current / target.target) * 100} />
                <div className="text-xs text-muted-foreground">
                  Gap: {(target.target - target.current).toFixed(1)}%
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Quality Metrics */}
      {qualityMetrics && (
        <Card>
          <CardHeader>
            <CardTitle>Technical Quality Scores</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {qualityMetrics.imageCompressionScore && (
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Image Compression Score</span>
                  <span data-testid="compression-score">{qualityMetrics.imageCompressionScore}/100</span>
                </div>
                <Progress value={qualityMetrics.imageCompressionScore} />
              </div>
            )}
            {qualityMetrics.lazyLoadingScore && (
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Lazy Loading Score</span>
                  <span data-testid="lazy-loading-score">{qualityMetrics.lazyLoadingScore}/100</span>
                </div>
                <Progress value={qualityMetrics.lazyLoadingScore} />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Priority Actions */}
      {priorityActions && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Priority Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {priorityActions.map((action, index) => (
              <div key={index} className="border rounded-lg p-3" data-testid={`action-${index}`}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={getSeverityColor(action.severity)} data-testid={`severity-${index}`}>
                      {action.severity}
                    </Badge>
                    <span className="font-medium">{action.title}</span>
                  </div>
                  {action.estLqiPoints && (
                    <span className="text-sm text-green-600" data-testid={`lqi-points-${index}`}>
                      +{action.estLqiPoints} LQI
                    </span>
                  )}
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <div className="flex items-center gap-4">
                    {action.effort && (
                      <span className={getEffortColor(action.effort)} data-testid={`effort-${index}`}>
                        {action.effort} effort
                      </span>
                    )}
                    {action.listingsAffected && (
                      <span data-testid={`affected-${index}`}>
                        {action.listingsAffected.toLocaleString()} listings
                      </span>
                    )}
                  </div>
                  <Button variant="ghost" size="sm" data-testid={`action-button-${index}`}>
                    Start Action
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* 90-Day Roadmap */}
      {roadmap90d && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              90-Day Enhancement Roadmap
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {roadmap90d.map((month, index) => (
                <div key={index} className="space-y-2" data-testid={`month-${index}`}>
                  <div className="font-medium text-center">
                    Month {month.month}
                  </div>
                  <div className="space-y-1">
                    {month.bullets.map((bullet, bulletIndex) => (
                      <div key={bulletIndex} className="text-sm text-muted-foreground flex items-start gap-2" data-testid={`bullet-${index}-${bulletIndex}`}>
                        <span className="w-1 h-1 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                        {bullet}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}