import { Sparkline } from "@/components/ui/sparkline";
import { cn } from "@/lib/utils";

interface TrendChartProps {
  title: string;
  currentValue: number;
  previousValue: number;
  data: number[];
  trend: number;
  className?: string;
}

export default function TrendChart({
  title,
  currentValue,
  previousValue,
  data,
  trend,
  className
}: TrendChartProps) {
  const getTrendColor = () => {
    if ((trend || 0) > 0) return "hsl(var(--score-green))";
    if ((trend || 0) < 0) return "hsl(var(--score-red))";
    return "hsl(var(--muted-foreground))";
  };

  const getTrendTextColor = () => {
    if ((trend || 0) > 0) return "text-green-600";
    if ((trend || 0) < 0) return "text-red-600";
    return "text-muted-foreground";
  };

  return (
    <div className={cn("space-y-3", className)} data-testid={`trend-chart-${title?.toLowerCase()?.replace(/\s+/g, '-') || 'trend'}`}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground" data-testid="trend-title">
          {title}
        </span>
        <span className={cn("text-sm", getTrendTextColor())} data-testid="trend-percentage">
          {(trend || 0) > 0 ? '+' : ''}{(trend || 0).toFixed(1)}%
        </span>
      </div>
      
      <div className="h-12 bg-muted/50 rounded relative overflow-hidden">
        <Sparkline 
          data={data} 
          width={300} 
          height={48} 
          color={getTrendColor()}
        />
      </div>
      
      <div className="flex justify-between text-xs text-muted-foreground">
        <span data-testid="trend-previous-value">{(previousValue || 0).toFixed(1)}</span>
        <span data-testid="trend-current-value">Current: {(currentValue || 0).toFixed(1)}</span>
      </div>
    </div>
  );
}
