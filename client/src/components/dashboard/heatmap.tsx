import { cn } from "@/lib/utils";

interface HeatmapData {
  label: string;
  value: number;
  country?: string;
}

interface HeatmapProps {
  data: HeatmapData[];
  title: string;
  metric: string;
  className?: string;
}

export default function Heatmap({ data, title, metric, className }: HeatmapProps) {
  const getColorByScore = (score: number) => {
    if (score >= 80) return "bg-green-500";
    if (score >= 65) return "bg-green-400";
    if (score >= 50) return "bg-yellow-500";
    if (score >= 35) return "bg-yellow-600";
    return "bg-red-500";
  };

  const getScoreRange = (score: number) => {
    if (score >= 80) return "Good (80-100)";
    if (score >= 50) return "Fair (50-79)";
    return "Poor (0-49)";
  };

  const topPerformers = data
    .filter(item => item.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 3);

  return (
    <div className={cn("bg-card rounded-lg border border-border p-6", className)} data-testid="heatmap">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-foreground" data-testid="heatmap-title">
          {title}
        </h2>
        <select 
          className="text-sm border border-border rounded-md px-2 py-1 bg-background"
          data-testid="heatmap-metric-select"
        >
          <option>{metric}</option>
        </select>
      </div>

      {/* Heatmap Grid */}
      <div className="grid grid-cols-5 gap-2 mb-4" data-testid="heatmap-grid">
        {data.slice(0, 15).map((item, index) => (
          <div
            key={index}
            className={cn(
              "aspect-square rounded cursor-pointer transition-all hover:scale-110",
              getColorByScore(item.value)
            )}
            title={`${item.label}: ${item.value}`}
            data-testid={`heatmap-cell-${index}`}
          />
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-red-500 rounded" />
          <span>Poor (0-49)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-yellow-500 rounded" />
          <span>Fair (50-79)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green-500 rounded" />
          <span>Good (80-100)</span>
        </div>
      </div>

      {/* Top Performers */}
      <div className="pt-4 border-t border-border">
        <h4 className="text-sm font-medium text-foreground mb-3">Top Performers</h4>
        <div className="space-y-2">
          {topPerformers.map((item, index) => (
            <div key={index} className="flex items-center justify-between text-sm" data-testid={`top-performer-${index}`}>
              <span className="text-foreground">
                {item.country && <span className="mr-2">{item.country}</span>}
                {item.label}
              </span>
              <span className="text-green-600 font-medium">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
