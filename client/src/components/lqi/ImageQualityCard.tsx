import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle } from "lucide-react";

interface ImageQualityCardProps {
  avg: number;
  p10: number;
  issues: string[];
  distribution?: { bucket: string; listings: number }[];
}

export function ImageQualityCard({ avg, p10, issues, distribution }: ImageQualityCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Image Quality
          <span className="text-2xl font-bold" data-testid="image-quality-score">
            {avg.toFixed(1)}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>Average Quality</span>
            <span data-testid="avg-quality">{avg.toFixed(1)}/10</span>
          </div>
          <Progress value={(avg / 10) * 100} />
        </div>
        
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>10th Percentile</span>
            <span data-testid="p10-quality">{p10.toFixed(1)}/10</span>
          </div>
          <Progress value={(p10 / 10) * 100} className="h-2" />
        </div>
        
        {distribution && (
          <div>
            <div className="text-sm font-medium mb-2">Quality Distribution</div>
            <div className="space-y-1">
              {distribution.map((item, index) => (
                <div key={index} className="flex justify-between text-xs" data-testid={`distribution-${index}`}>
                  <span>{item.bucket} stars</span>
                  <span>{item.listings.toLocaleString()} listings</span>
                </div>
              ))}
            </div>
          </div>
        )}
        
        <div>
          <div className="font-medium text-foreground mb-1">Top Issues:</div>
          {issues.map((issue, index) => (
            <div key={index} className="flex items-center gap-2 text-sm" data-testid={`issue-${index}`}>
              <AlertTriangle className="w-3 h-3 text-yellow-500" />
              {issue}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}