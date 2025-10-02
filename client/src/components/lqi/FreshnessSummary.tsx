import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

interface FreshnessSummaryProps {
  medianDays: number;
  p90Days: number;
  cohorts?: { freshPct: number; recentPct: number; stalePct: number };
  weeklyUpdateRatePct?: number;
  fieldAges?: { priceAvgDays?: number; imageAvgDays?: number; descAvgDays?: number };
  automation?: { autoSyncPct?: number; manualOnlyPct?: number };
}

export function FreshnessSummary({ 
  medianDays, 
  p90Days, 
  cohorts, 
  weeklyUpdateRatePct, 
  fieldAges, 
  automation 
}: FreshnessSummaryProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Data Freshness
          <span className="text-2xl font-bold" data-testid="median-days">
            {medianDays}d
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>Median Days Since Update</span>
            <span data-testid="days-since-update">{medianDays} days</span>
          </div>
          <Progress 
            value={Math.max(0, 100 - (medianDays / 30) * 100)} 
            className="h-2"
          />
        </div>
        
        <div className="text-sm">
          <div className="text-muted-foreground">90th Percentile</div>
          <div className="font-medium" data-testid="p90-days">
            {p90Days} days
          </div>
        </div>
        
        {cohorts && (
          <div>
            <div className="text-sm font-medium mb-2">Freshness Cohorts</div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span>Fresh (≤7 days)</span>
                <Badge variant="secondary" data-testid="fresh-pct">{cohorts.freshPct}%</Badge>
              </div>
              <div className="flex justify-between text-xs">
                <span>Recent (8-30 days)</span>
                <Badge variant="outline" data-testid="recent-pct">{cohorts.recentPct}%</Badge>
              </div>
              <div className="flex justify-between text-xs">
                <span>Stale (&gt;30 days)</span>
                <Badge variant="destructive" data-testid="stale-pct">{cohorts.stalePct}%</Badge>
              </div>
            </div>
          </div>
        )}
        
        {weeklyUpdateRatePct && (
          <div className="border-t pt-3">
            <div className="text-sm text-muted-foreground">Weekly Update Rate</div>
            <div className="font-medium" data-testid="weekly-update-rate">
              {weeklyUpdateRatePct.toFixed(1)}%
            </div>
          </div>
        )}
        
        {fieldAges && (
          <div className="border-t pt-3">
            <div className="text-sm font-medium mb-2">Field Ages (Avg Days)</div>
            <div className="space-y-1 text-xs">
              {fieldAges.priceAvgDays && (
                <div className="flex justify-between">
                  <span>Price</span>
                  <span data-testid="price-age">{fieldAges.priceAvgDays.toFixed(1)}d</span>
                </div>
              )}
              {fieldAges.imageAvgDays && (
                <div className="flex justify-between">
                  <span>Images</span>
                  <span data-testid="image-age">{fieldAges.imageAvgDays.toFixed(1)}d</span>
                </div>
              )}
              {fieldAges.descAvgDays && (
                <div className="flex justify-between">
                  <span>Description</span>
                  <span data-testid="desc-age">{fieldAges.descAvgDays.toFixed(1)}d</span>
                </div>
              )}
            </div>
          </div>
        )}
        
        {automation && (
          <div className="border-t pt-3">
            <div className="text-sm font-medium mb-2">Automation Status</div>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span>Auto-Sync</span>
                <Badge variant="secondary" data-testid="auto-sync-pct">{automation.autoSyncPct}%</Badge>
              </div>
              <div className="flex justify-between">
                <span>Manual Only</span>
                <Badge variant="outline" data-testid="manual-pct">{automation.manualOnlyPct}%</Badge>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}