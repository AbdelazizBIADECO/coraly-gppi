import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface MediaCoverageCardProps {
  imagesAvg: number;
  videoPct: number;
  tourPct: number;
  advanced?: { videoCoveragePct?: number; virtualToursPct?: number };
}

export function MediaCoverageCard({ 
  imagesAvg, 
  videoPct, 
  tourPct, 
  advanced 
}: MediaCoverageCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Media Coverage
          <span className="text-2xl font-bold" data-testid="images-avg">
            {imagesAvg.toFixed(1)}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>Avg Images per Listing</span>
            <span data-testid="images-per-listing">{imagesAvg.toFixed(1)}</span>
          </div>
          <Progress value={(imagesAvg / 20) * 100} />
        </div>
        
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-muted-foreground">Video Coverage</div>
            <div className="font-medium" data-testid="video-coverage">
              {videoPct.toFixed(1)}%
            </div>
            <Progress value={videoPct} className="h-1 mt-1" />
          </div>
          <div>
            <div className="text-muted-foreground">3D Tours</div>
            <div className="font-medium" data-testid="tour-coverage">
              {tourPct.toFixed(1)}%
            </div>
            <Progress value={tourPct} className="h-1 mt-1" />
          </div>
        </div>
        
        {advanced && (
          <div className="border-t pt-3">
            <div className="text-sm font-medium mb-2">Advanced Media</div>
            <div className="grid grid-cols-2 gap-4 text-xs">
              {advanced.videoCoveragePct && (
                <div>
                  <div className="text-muted-foreground">Video Tours</div>
                  <div className="font-medium" data-testid="advanced-video">
                    {advanced.videoCoveragePct.toFixed(1)}%
                  </div>
                </div>
              )}
              {advanced.virtualToursPct && (
                <div>
                  <div className="text-muted-foreground">Virtual Tours</div>
                  <div className="font-medium" data-testid="advanced-virtual">
                    {advanced.virtualToursPct.toFixed(1)}%
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}