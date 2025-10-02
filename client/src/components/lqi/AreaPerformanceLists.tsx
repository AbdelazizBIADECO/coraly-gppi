import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown } from "lucide-react";

interface AreaPerformanceListsProps {
  best: { area: string; listings: number; lqiScore: number }[];
  needImprovement: { area: string; listings: number; lqiScore: number }[];
}

export function AreaPerformanceLists({ best, needImprovement }: AreaPerformanceListsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Best Performing Areas */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-600">
            <TrendingUp className="w-5 h-5" />
            Best Performing Areas
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {best.map((area, index) => (
            <div key={index} className="flex items-center justify-between p-3 border rounded-lg" data-testid={`best-area-${index}`}>
              <div>
                <div className="font-medium" data-testid={`best-area-name-${index}`}>{area.area}</div>
                <div className="text-sm text-muted-foreground" data-testid={`best-area-listings-${index}`}>
                  {area.listings.toLocaleString()} listings
                </div>
              </div>
              <Badge variant="secondary" className="text-green-600" data-testid={`best-area-score-${index}`}>
                {area.lqiScore}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Areas Needing Improvement */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-600">
            <TrendingDown className="w-5 h-5" />
            Areas Needing Improvement
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {needImprovement.map((area, index) => (
            <div key={index} className="flex items-center justify-between p-3 border rounded-lg" data-testid={`improvement-area-${index}`}>
              <div>
                <div className="font-medium" data-testid={`improvement-area-name-${index}`}>{area.area}</div>
                <div className="text-sm text-muted-foreground" data-testid={`improvement-area-listings-${index}`}>
                  {area.listings.toLocaleString()} listings
                </div>
              </div>
              <Badge variant="destructive" data-testid={`improvement-area-score-${index}`}>
                {area.lqiScore}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}