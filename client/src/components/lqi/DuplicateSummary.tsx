import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Info } from "lucide-react";

interface DuplicateSummaryProps {
  dupPercent: number;
  clusterRatio: number;
  breakdown?: { exactCount: number; nearCount: number; suspectedCount: number };
  methodology?: { definition: string; notes?: string };
}

export function DuplicateSummary({ 
  dupPercent, 
  clusterRatio, 
  breakdown, 
  methodology 
}: DuplicateSummaryProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Duplication Analysis</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>Duplicate Ratio</span>
            <span className="text-red-600" data-testid="duplicate-ratio">
              {dupPercent.toFixed(1)}%
            </span>
          </div>
          <Progress value={dupPercent} className="h-2" />
        </div>
        
        <div>
          <div className="text-sm text-muted-foreground">Cluster Ratio</div>
          <div className="font-medium" data-testid="cluster-ratio">
            {(clusterRatio * 100).toFixed(1)}%
          </div>
        </div>
        
        {breakdown && (
          <div>
            <div className="text-sm font-medium mb-2">Breakdown by Type</div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span>Exact Matches</span>
                <Badge variant="destructive" data-testid="exact-count">{breakdown.exactCount}</Badge>
              </div>
              <div className="flex justify-between text-xs">
                <span>Near Matches (≥90%)</span>
                <Badge variant="secondary" data-testid="near-count">{breakdown.nearCount}</Badge>
              </div>
              <div className="flex justify-between text-xs">
                <span>Suspected (≥80%)</span>
                <Badge variant="outline" data-testid="suspected-count">{breakdown.suspectedCount}</Badge>
              </div>
            </div>
          </div>
        )}
        
        {methodology && (
          <div className="border-t pt-3">
            <div className="flex items-center gap-2 mb-2">
              <Info className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Methodology</span>
            </div>
            <div className="text-xs text-muted-foreground">
              {methodology.definition}
              {methodology.notes && (
                <div className="mt-1">{methodology.notes}</div>
              )}
            </div>
          </div>
        )}
        
        <Button variant="outline" size="sm" className="w-full" data-testid="view-duplicates">
          <ExternalLink className="w-4 h-4 mr-2" />
          View Duplicate Clusters
        </Button>
      </CardContent>
    </Card>
  );
}