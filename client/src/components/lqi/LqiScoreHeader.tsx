import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown } from "lucide-react";

interface LqiScoreHeaderProps {
  score: number;
  percentile: number;
  trend: number;
  qualityIssues?: number;
  badges?: string[];
}

export function LqiScoreHeader({ 
  score, 
  percentile, 
  trend, 
  qualityIssues, 
  badges = [] 
}: LqiScoreHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground" data-testid="lqi-title">
            LQI - Listing Quality Index
          </h1>
          <p className="text-muted-foreground">
            Comprehensive assessment of listing completeness, media quality, and data freshness
          </p>
        </div>
        
        <div className="text-4xl font-bold text-blue-600" data-testid="lqi-main-score">
          {score}
        </div>
        
        <div className="flex items-center gap-2">
          {trend > 0 ? (
            <TrendingUp className="w-5 h-5 text-green-500" />
          ) : (
            <TrendingDown className="w-5 h-5 text-red-500" />
          )}
          <span className={`font-medium ${trend > 0 ? 'text-green-500' : 'text-red-500'}`}>
            {trend > 0 ? '+' : ''}{trend.toFixed(1)}
          </span>
        </div>
        
        <div className="text-sm text-muted-foreground">
          <div>Good</div>
          <div className="text-xs">vs Market Avg</div>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="text-right">
          <div className="text-sm text-muted-foreground">Percentile</div>
          <div className="text-2xl font-bold text-foreground" data-testid="lqi-percentile">
            {percentile}th
          </div>
        </div>
        
        {qualityIssues !== undefined && (
          <div className="text-right">
            <div className="text-sm text-muted-foreground">Quality Issues</div>
            <div className="text-2xl font-bold text-red-600" data-testid="lqi-quality-issues">
              {qualityIssues}
            </div>
          </div>
        )}
        
        <div className="flex flex-col gap-1">
          {badges.map((badge, index) => (
            <Badge key={index} variant="secondary" data-testid={`badge-${index}`}>
              {badge}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}