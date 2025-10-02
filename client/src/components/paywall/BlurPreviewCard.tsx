import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lock, Eye } from "lucide-react";

export interface BlurPreviewCardProps {
  competitorName?: string;
  score?: number;
  trend?: 'up' | 'down' | 'stable';
  onUpgrade: () => void;
  className?: string;
}

export default function BlurPreviewCard({ 
  competitorName = "Competitor A", 
  score = 85.2,
  trend = 'up',
  onUpgrade,
  className = ""
}: BlurPreviewCardProps) {
  return (
    <Card className={`relative overflow-hidden ${className}`} data-testid="card-competitor-blurred">
      {/* Blur overlay */}
      <div className="absolute inset-0 bg-white/80 dark:bg-black/80 backdrop-blur-sm z-10 flex items-center justify-center">
        <div className="text-center p-6">
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 mx-auto mb-3">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="font-semibold text-sm mb-2" data-testid="text-upgrade-prompt">
            Unlock Competitor Details
          </h3>
          <p className="text-xs text-muted-foreground mb-4">
            Compare against named competitors with Pro
          </p>
          <Button 
            size="sm" 
            onClick={onUpgrade}
            className="text-xs"
            data-testid="button-unlock-competitor"
          >
            <Eye className="w-3 h-3 mr-1" />
            Unlock
          </Button>
        </div>
      </div>

      {/* Blurred content behind */}
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gray-200 dark:bg-gray-700" />
            <div>
              <h3 className="font-medium text-sm">{competitorName} - blurred</h3>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">
                  AE
                </Badge>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-lg font-bold text-green-600">
              {score.toFixed(1)}
            </div>
            <div className="text-xs text-muted-foreground">
              GPPI Score
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-muted-foreground">LQI</div>
            <div className="font-medium">87.5</div>
          </div>
          <div>
            <div className="text-muted-foreground">MEI</div>
            <div className="font-medium">82.1</div>
          </div>
          <div>
            <div className="text-muted-foreground">SEOI</div>
            <div className="font-medium">89.3</div>
          </div>
          <div>
            <div className="text-muted-foreground">PFOS</div>
            <div className="font-medium">81.7</div>
          </div>
        </div>
        
        <div className="pt-2 border-t border-border">
          <div className="text-xs text-muted-foreground">Last Updated</div>
          <div className="text-sm">2 days ago</div>
        </div>
      </CardContent>
    </Card>
  );
}