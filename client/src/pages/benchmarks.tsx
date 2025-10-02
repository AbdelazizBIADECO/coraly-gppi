import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Target, 
  TrendingUp, 
  TrendingDown, 
  BarChart3,
  Filter,
  Download
} from "lucide-react";
import ScoreGauge from "@/components/dashboard/score-gauge";

interface BenchmarkData {
  vertical: string;
  region: string;
  median: number;
  q1: number;
  q3: number;
  min: number;
  max: number;
  sampleSize: number;
}

interface PortalPosition {
  portalId: string;
  portalName: string;
  score: number;
  percentile: number;
  gapToMedian: number;
  rank: number;
  totalPortals: number;
}

export default function Benchmarks() {
  const [selectedVertical, setSelectedVertical] = useState<string>("real-estate");
  const [selectedRegion, setSelectedRegion] = useState<string>("all");
  const [selectedMetric, setSelectedMetric] = useState<string>("gppi");

  const { data: benchmarks = [], isLoading } = useQuery<BenchmarkData[]>({
    queryKey: ['/api/benchmarks', selectedVertical, selectedRegion, selectedMetric],
  });

  const { data: myPortals = [], isLoading: isLoadingPortals } = useQuery<PortalPosition[]>({
    queryKey: ['/api/benchmarks/my-positions', selectedVertical, selectedRegion, selectedMetric],
  });

  const verticals = [
    { value: "real-estate", label: "Real Estate" },
    { value: "automotive", label: "Automotive" },
    { value: "jobs", label: "Jobs & Careers" },
    { value: "classifieds", label: "General Classifieds" },
  ];

  const regions = [
    { value: "all", label: "Global" },
    { value: "mena", label: "MENA" },
    { value: "latam", label: "Latin America" },
    { value: "apac", label: "APAC" },
    { value: "europe", label: "Europe" },
  ];

  const metrics = [
    { value: "gppi", label: "GPPI Composite" },
    { value: "lqi", label: "LQI" },
    { value: "mei", label: "MEI" },
    { value: "seoi", label: "SEOI" },
    { value: "pfos", label: "PFOS" },
  ];

  const getPercentileColor = (percentile: number) => {
    if (percentile >= 75) return "text-emerald-600";
    if (percentile >= 50) return "text-yellow-600";
    if (percentile >= 25) return "text-orange-600";
    return "text-red-600";
  };

  const getGapColor = (gap: number) => {
    if (gap > 0) return "text-emerald-600";
    if (gap === 0) return "text-muted-foreground";
    return "text-red-600";
  };

  if (isLoading || isLoadingPortals) {
    return (
      <div className="space-y-6 p-6">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-96 bg-muted rounded animate-pulse" />
          <div className="h-96 bg-muted rounded animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6" data-testid="benchmarks-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="text-benchmarks-title">
            Market Benchmarks
          </h1>
          <p className="text-muted-foreground">
            Compare your portals against market medians and quartiles
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" data-testid="button-export">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium">Filters:</span>
        </div>
        
        <select 
          value={selectedVertical} 
          onChange={(e) => setSelectedVertical(e.target.value)}
          className="px-3 py-1.5 border border-input bg-background rounded-md text-sm"
          data-testid="select-vertical"
        >
          {verticals.map(v => (
            <option key={v.value} value={v.value}>{v.label}</option>
          ))}
        </select>
        
        <select 
          value={selectedRegion} 
          onChange={(e) => setSelectedRegion(e.target.value)}
          className="px-3 py-1.5 border border-input bg-background rounded-md text-sm"
          data-testid="select-region"
        >
          {regions.map(r => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>
        
        <select 
          value={selectedMetric} 
          onChange={(e) => setSelectedMetric(e.target.value)}
          className="px-3 py-1.5 border border-input bg-background rounded-md text-sm"
          data-testid="select-metric"
        >
          {metrics.map(m => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quartile Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Market Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            {benchmarks.length > 0 ? (
              <div className="space-y-4">
                {benchmarks.map((benchmark, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <h4 className="font-medium">
                        {benchmark.vertical} - {benchmark.region}
                      </h4>
                      <Badge variant="outline" className="text-xs">
                        n={benchmark.sampleSize}
                      </Badge>
                    </div>
                    
                    {/* Quartile Visualization */}
                    <div className="relative h-8 bg-gradient-to-r from-red-100 via-yellow-100 to-emerald-100 rounded-lg overflow-hidden">
                      <div className="absolute inset-y-0 flex items-center">
                        {/* Min */}
                        <div 
                          className="absolute h-full w-0.5 bg-gray-400"
                          style={{ left: '0%' }}
                          title={`Min: ${benchmark.min}`}
                        />
                        {/* Q1 */}
                        <div 
                          className="absolute h-full w-0.5 bg-orange-500"
                          style={{ left: '25%' }}
                          title={`Q1: ${benchmark.q1}`}
                        />
                        {/* Median */}
                        <div 
                          className="absolute h-full w-1 bg-blue-600"
                          style={{ left: '50%' }}
                          title={`Median: ${benchmark.median}`}
                        />
                        {/* Q3 */}
                        <div 
                          className="absolute h-full w-0.5 bg-emerald-500"
                          style={{ left: '75%' }}
                          title={`Q3: ${benchmark.q3}`}
                        />
                        {/* Max */}
                        <div 
                          className="absolute h-full w-0.5 bg-gray-400"
                          style={{ left: '100%' }}
                          title={`Max: ${benchmark.max}`}
                        />
                        
                        {/* My Portals Positions */}
                        {myPortals.map((portal) => (
                          <div
                            key={portal.portalId}
                            className="absolute w-2 h-2 bg-purple-600 rounded-full transform -translate-x-1"
                            style={{ left: `${portal.percentile}%`, top: '50%', transform: 'translate(-50%, -50%)' }}
                            title={`${portal.portalName}: ${portal.score} (${portal.percentile}th percentile)`}
                          />
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Min: {benchmark.min}</span>
                      <span>Q1: {benchmark.q1}</span>
                      <span className="font-medium">Median: {benchmark.median}</span>
                      <span>Q3: {benchmark.q3}</span>
                      <span>Max: {benchmark.max}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No benchmark data available for selected filters
              </div>
            )}
          </CardContent>
        </Card>

        {/* My Portals Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Your Portals vs Market
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {myPortals.map((portal) => (
                <div key={portal.portalId} className="flex items-center justify-between p-3 border rounded-lg" data-testid={`portal-benchmark-${portal.portalId}`}>
                  <div className="flex items-center gap-3">
                    <ScoreGauge score={portal.score} size="sm" />
                    <div>
                      <h4 className="font-medium" data-testid={`text-portal-name-${portal.portalId}`}>
                        {portal.portalName}
                      </h4>
                      <div className="flex items-center gap-2 text-sm">
                        <span className={getPercentileColor(portal.percentile)} data-testid={`text-percentile-${portal.portalId}`}>
                          {portal.percentile}th percentile
                        </span>
                        <span className="text-muted-foreground">•</span>
                        <span className="text-muted-foreground">
                          Rank #{portal.rank} of {portal.totalPortals}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="flex items-center gap-1">
                      {portal.gapToMedian > 0 ? (
                        <TrendingUp className="w-4 h-4 text-emerald-500" />
                      ) : portal.gapToMedian < 0 ? (
                        <TrendingDown className="w-4 h-4 text-red-500" />
                      ) : null}
                      <span className={`font-medium ${getGapColor(portal.gapToMedian)}`} data-testid={`text-gap-${portal.portalId}`}>
                        {portal.gapToMedian > 0 ? '+' : ''}{portal.gapToMedian.toFixed(1)}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground">vs median</div>
                  </div>
                </div>
              ))}
              
              {myPortals.length === 0 && (
                <div className="text-center py-8 text-muted-foreground" data-testid="text-no-portal-data">
                  No portal data available for selected filters
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Peer Ladder */}
      {myPortals.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Market Peer Ladder</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {myPortals
                .sort((a, b) => a.rank - b.rank)
                .map((portal, index) => (
                  <div 
                    key={portal.portalId} 
                    className="flex items-center justify-between p-2 hover:bg-muted/50 rounded"
                    data-testid={`peer-ladder-${portal.portalId}`}
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant={index === 0 ? "default" : "secondary"} className="w-8 justify-center">
                        #{portal.rank}
                      </Badge>
                      <span className="font-medium">{portal.portalName}</span>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <ScoreGauge score={portal.score} size="xs" />
                      <span className={`text-sm ${getPercentileColor(portal.percentile)}`}>
                        {portal.percentile}th percentile
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}