import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { MapPin, Globe } from "lucide-react";

interface GeographyCoverageCardProps {
  activeMarkets: number;
  coverageScorePct: number;
  avgDensityPerKm2?: number;
  marketBreakdown?: { name: string; areas: number; pct: number }[];
}

export function GeographyCoverageCard({ 
  activeMarkets, 
  coverageScorePct, 
  avgDensityPerKm2, 
  marketBreakdown 
}: GeographyCoverageCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Globe className="w-5 h-5" />
          Geographic Coverage
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-blue-600" data-testid="active-markets">
              {activeMarkets}
            </div>
            <div className="text-xs text-muted-foreground">Active Markets</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-600" data-testid="coverage-score">
              {coverageScorePct.toFixed(1)}%
            </div>
            <div className="text-xs text-muted-foreground">Coverage Score</div>
          </div>
          {avgDensityPerKm2 && (
            <div>
              <div className="text-2xl font-bold text-purple-600" data-testid="avg-density">
                {avgDensityPerKm2.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">Avg Density/km²</div>
            </div>
          )}
        </div>
        
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>Overall Coverage</span>
            <span>{coverageScorePct.toFixed(1)}%</span>
          </div>
          <Progress value={coverageScorePct} />
        </div>
        
        {marketBreakdown && (
          <div>
            <div className="text-sm font-medium mb-2 flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Market Breakdown
            </div>
            <div className="space-y-2">
              {marketBreakdown.map((market, index) => (
                <div key={index} className="flex justify-between items-center" data-testid={`market-${index}`}>
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{market.name}</span>
                    <Badge variant="outline" className="text-xs" data-testid={`market-areas-${index}`}>
                      {market.areas} areas
                    </Badge>
                  </div>
                  <span className="text-sm font-medium" data-testid={`market-pct-${index}`}>
                    {market.pct.toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}