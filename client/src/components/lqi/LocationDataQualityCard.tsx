import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { MapPin, CheckCircle, AlertTriangle, XCircle } from "lucide-react";

interface LocationDataQualityCardProps {
  coordAccuracyPct?: number;
  approxPct?: number;
  missingCoordPct?: number;
  addressCompletenessPct?: number;
  missingUnitPct?: number;
  invalidPct?: number;
}

export function LocationDataQualityCard({ 
  coordAccuracyPct, 
  approxPct, 
  missingCoordPct, 
  addressCompletenessPct, 
  missingUnitPct, 
  invalidPct 
}: LocationDataQualityCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          Location Data Quality
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Coordinate Quality */}
        <div>
          <div className="text-sm font-medium mb-3">Coordinate Quality</div>
          <div className="space-y-2">
            {coordAccuracyPct !== undefined && (
              <div>
                <div className="flex items-center justify-between text-sm mb-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-3 h-3 text-green-500" />
                    <span>Accurate Coordinates</span>
                  </div>
                  <span className="text-green-600" data-testid="coord-accuracy">
                    {coordAccuracyPct.toFixed(1)}%
                  </span>
                </div>
                <Progress value={coordAccuracyPct} className="h-1" />
              </div>
            )}
            
            {approxPct !== undefined && (
              <div>
                <div className="flex items-center justify-between text-sm mb-1">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-3 h-3 text-yellow-500" />
                    <span>Approximate</span>
                  </div>
                  <span className="text-yellow-600" data-testid="approx-pct">
                    {approxPct.toFixed(1)}%
                  </span>
                </div>
                <Progress value={approxPct} className="h-1" />
              </div>
            )}
            
            {missingCoordPct !== undefined && (
              <div>
                <div className="flex items-center justify-between text-sm mb-1">
                  <div className="flex items-center gap-2">
                    <XCircle className="w-3 h-3 text-red-500" />
                    <span>Missing Coordinates</span>
                  </div>
                  <span className="text-red-600" data-testid="missing-coord">
                    {missingCoordPct.toFixed(1)}%
                  </span>
                </div>
                <Progress value={missingCoordPct} className="h-1" />
              </div>
            )}
          </div>
        </div>
        
        {/* Address Quality */}
        <div className="border-t pt-3">
          <div className="text-sm font-medium mb-3">Address Quality</div>
          <div className="space-y-2">
            {addressCompletenessPct !== undefined && (
              <div>
                <div className="flex items-center justify-between text-sm mb-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-3 h-3 text-green-500" />
                    <span>Complete Addresses</span>
                  </div>
                  <span className="text-green-600" data-testid="address-complete">
                    {addressCompletenessPct.toFixed(1)}%
                  </span>
                </div>
                <Progress value={addressCompletenessPct} className="h-1" />
              </div>
            )}
            
            {missingUnitPct !== undefined && (
              <div>
                <div className="flex items-center justify-between text-sm mb-1">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-3 h-3 text-yellow-500" />
                    <span>Missing Unit Numbers</span>
                  </div>
                  <span className="text-yellow-600" data-testid="missing-unit">
                    {missingUnitPct.toFixed(1)}%
                  </span>
                </div>
                <Progress value={missingUnitPct} className="h-1" />
              </div>
            )}
            
            {invalidPct !== undefined && (
              <div>
                <div className="flex items-center justify-between text-sm mb-1">
                  <div className="flex items-center gap-2">
                    <XCircle className="w-3 h-3 text-red-500" />
                    <span>Invalid Addresses</span>
                  </div>
                  <span className="text-red-600" data-testid="invalid-address">
                    {invalidPct.toFixed(1)}%
                  </span>
                </div>
                <Progress value={invalidPct} className="h-1" />
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}