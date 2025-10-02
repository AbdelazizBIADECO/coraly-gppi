import { Gauge } from "@/components/ui/gauge";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface ScoreGaugeProps {
  title: string;
  subtitle: string;
  score: number;
  trend: number;
  percentile: number;
  vsMarketAvg?: number;
  className?: string;
}

export default function ScoreGauge({
  title,
  subtitle,
  score,
  trend,
  percentile,
  vsMarketAvg,
  className
}: ScoreGaugeProps) {
  const getTrendIcon = () => {
    if ((trend || 0) > 0) return <TrendingUp className="w-4 h-4 text-green-500" />;
    if ((trend || 0) < 0) return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-muted-foreground" />;
  };

  const getTrendColor = () => {
    if ((trend || 0) > 0) return "text-green-500";
    if ((trend || 0) < 0) return "text-red-500";
    return "text-muted-foreground";
  };

  const getMarketAvgColor = () => {
    if (!vsMarketAvg) return "text-muted-foreground";
    if (vsMarketAvg > 0) return "text-green-500";
    if (vsMarketAvg < 0) return "text-red-500";
    return "text-muted-foreground";
  };

  return (
    <div className={cn("bg-card rounded-lg border border-border p-6 card-hover", className)} data-testid={`score-gauge-${title?.toLowerCase() || 'gauge'}`}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-foreground" data-testid={`gauge-title-${title?.toLowerCase() || 'gauge'}`}>
            {title}
          </h3>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
        <div className="flex items-center gap-1">
          {getTrendIcon()}
          <span className={cn("text-sm", getTrendColor())} data-testid={`gauge-trend-${title?.toLowerCase() || 'gauge'}`}>
            {trend > 0 ? '+' : ''}{(trend || 0).toFixed(1)}
          </span>
        </div>
      </div>
      
      <div className="flex items-center justify-center mb-4">
        <Gauge value={score} />
      </div>
      
      <div className="space-y-2">
        {vsMarketAvg !== undefined && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">vs Market Avg</span>
            <span className={getMarketAvgColor()} data-testid={`gauge-market-avg-${title?.toLowerCase() || 'gauge'}`}>
              {vsMarketAvg > 0 ? '+' : ''}{vsMarketAvg}%
            </span>
          </div>
        )}
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Percentile</span>
          <span className="text-foreground" data-testid={`gauge-percentile-${title?.toLowerCase() || 'gauge'}`}>
            {percentile}th
          </span>
        </div>
      </div>
    </div>
  );
}
