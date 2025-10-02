import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { MapPin, TrendingUp, Eye } from "lucide-react";
import { AreaStat } from "@/types/marketplace";

type LiquidityHeatmapProps = {
  areas?: AreaStat[];
  title?: string;
  showImpressions?: boolean;
};

export default function LiquidityHeatmap({ 
  areas = [], 
  title = "Liquidity by Area", 
  showImpressions = true 
}: LiquidityHeatmapProps) {
  const getIntensityColor = (value: number, maxValue: number) => {
    const intensity = value / maxValue;
    if (intensity >= 0.8) return "bg-green-500 text-white";
    if (intensity >= 0.6) return "bg-green-400 text-white";
    if (intensity >= 0.4) return "bg-yellow-400 text-gray-900";
    if (intensity >= 0.2) return "bg-orange-400 text-white";
    return "bg-red-400 text-white";
  };

  const getIntensityLabel = (value: number, maxValue: number) => {
    const intensity = value / maxValue;
    if (intensity >= 0.8) return "Very High";
    if (intensity >= 0.6) return "High";
    if (intensity >= 0.4) return "Medium";
    if (intensity >= 0.2) return "Low";
    return "Very Low";
  };

  const maxListings = Math.max(...areas.map(area => area.listings || 0), 1);
  const maxImpressions = Math.max(...areas.map(area => area.impressions || 0), 1);

  const formatNumber = (num: number | undefined) => {
    if (!num) return "0";
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toLocaleString();
  };

  if (areas.length === 0) {
    return (
      <Card data-testid="liquidity-heatmap">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            {title}
          </CardTitle>
          <CardDescription>No area data available</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <MapPin className="w-12 h-12 text-gray-400 mb-4" />
            <p className="text-gray-500 dark:text-gray-400">
              Area liquidity data will appear here when available
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="liquidity-heatmap">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          {title}
        </CardTitle>
        <CardDescription>
          Listing activity and engagement by geographic area
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {areas.map((area, index) => (
            <TooltipProvider key={index}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div
                    className={`p-3 rounded-lg border cursor-pointer transition-all hover:scale-105 ${
                      getIntensityColor(area.listings || 0, maxListings)
                    }`}
                    data-testid={`area-card-${index}`}
                  >
                    <div className="space-y-2">
                      <div className="font-medium text-sm truncate">
                        {area.area}
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" />
                            Listings
                          </span>
                          <span className="font-mono">
                            {formatNumber(area.listings)}
                          </span>
                        </div>
                        
                        {showImpressions && area.impressions !== undefined && (
                          <div className="flex items-center justify-between text-xs">
                            <span className="flex items-center gap-1">
                              <Eye className="w-3 h-3" />
                              Views
                            </span>
                            <span className="font-mono">
                              {formatNumber(area.impressions)}
                            </span>
                          </div>
                        )}
                      </div>
                      
                      <Badge 
                        variant="secondary" 
                        className="text-xs bg-black/10 text-current"
                      >
                        {getIntensityLabel(area.listings || 0, maxListings)}
                      </Badge>
                    </div>
                  </div>
                </TooltipTrigger>
                
                <TooltipContent side="top" className="max-w-xs">
                  <div className="space-y-1">
                    <p className="font-medium">{area.area}</p>
                    <div className="text-sm space-y-1">
                      <p>Listings: {(area.listings || 0).toLocaleString()}</p>
                      {showImpressions && area.impressions !== undefined && (
                        <p>Impressions: {area.impressions.toLocaleString()}</p>
                      )}
                      {area.impressions && area.listings && (
                        <p>
                          Views per listing: {Math.round(area.impressions / area.listings)}
                        </p>
                      )}
                    </div>
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ))}
        </div>

        {/* Legend */}
        <div className="border-t pt-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Listing density:</span>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-red-400 rounded"></div>
                <span>Low</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-yellow-400 rounded"></div>
                <span>Med</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-green-400 rounded"></div>
                <span>High</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}