import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import ScoreGauge from "@/components/dashboard/score-gauge";
import { TrendingUp, TrendingDown, DollarSign, AlertTriangle, CheckCircle, Globe, Zap } from "lucide-react";
import { RiskAssessment } from "@shared/schema";

export default function InvestorRisk() {
  const { data: riskAssessment, isLoading } = useQuery<RiskAssessment>({
    queryKey: ['/api/portals/portal-1/risk'],
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6 animate-pulse" data-testid="investor-risk-loading">
        <div className="h-32 bg-muted rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 bg-muted rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  // Mock data since risk assessment endpoint might not return data
  const mockRiskData = {
    financialMetrics: {
      arr: 125000000,
      valuationMultiple: 16.0,
      revenueMix: { ads: 45, subs: 35, other: 20 },
      moatSignals: ["Network effects", "Data moat", "Brand recognition", "Geographic dominance"]
    },
    risks: {
      regulatory: { 
        score: 2.1, 
        issues: ["DSA compliance requirements", "Data localization laws", "Competition authority scrutiny"] 
      },
      technical: { 
        score: 5.8, 
        issues: ["Legacy infrastructure", "Mobile performance gaps", "Security vulnerabilities"] 
      },
      competitive: { 
        score: 4.2, 
        issues: ["New market entrants", "BigTech expansion", "Regional competition"] 
      },
      market: { 
        score: 7.3, 
        issues: ["Economic volatility", "Real estate market cycles", "Consumer spending patterns"] 
      }
    },
    opportunities: {
      expansionMarkets: ["Egypt", "Morocco", "Jordan", "Lebanon"],
      aiReadiness: 85,
      productRoadmapAlignment: 78
    }
  };

  const riskData = riskAssessment || mockRiskData;

  const getRiskColor = (score: number) => {
    if (score <= 3) return "text-green-600";
    if (score <= 6) return "text-yellow-600";
    return "text-red-600";
  };

  const getRiskLevel = (score: number) => {
    if (score <= 3) return "Low";
    if (score <= 6) return "Medium";
    return "High";
  };

  const getRiskBadgeVariant = (score: number) => {
    if (score <= 3) return "secondary" as const;
    if (score <= 6) return "outline" as const;
    return "destructive" as const;
  };

  const RiskRadarChart = () => (
    <div className="flex items-center justify-center p-8">
      <div className="relative w-80 h-80">
        <svg className="w-full h-full" viewBox="0 0 320 320">
          {/* Grid Lines */}
          <g transform="translate(160,160)">
            {[40, 80, 120].map((r) => (
              <circle key={r} r={r} stroke="hsl(var(--border))" strokeWidth="1" fill="none"/>
            ))}
            
            {/* Axes */}
            {[0, 90, 180, 270].map((angle) => {
              const rad = (angle * Math.PI) / 180;
              const x = Math.cos(rad - Math.PI/2) * 120;
              const y = Math.sin(rad - Math.PI/2) * 120;
              return (
                <line key={angle} x1="0" y1="0" x2={x} y2={y} stroke="hsl(var(--border))" strokeWidth="1"/>
              );
            })}
            
            {/* Risk Data */}
            <polygon
              points={`0,${-((riskData.risks?.regulatory?.score || 0) * 12)} ${((riskData.risks?.technical?.score || 0) * 12)},0 0,${((riskData.risks?.market?.score || 0) * 12)} ${-((riskData.risks?.competitive?.score || 0) * 12)},0`}
              stroke="#EF4444"
              strokeWidth="2"
              fill="#EF4444"
              fillOpacity="0.2"
            />
          </g>
          
          {/* Labels */}
          <text x="160" y="30" textAnchor="middle" className="text-sm fill-muted-foreground">Regulatory</text>
          <text x="290" y="165" textAnchor="middle" className="text-sm fill-muted-foreground">Technical</text>
          <text x="160" y="300" textAnchor="middle" className="text-sm fill-muted-foreground">Market</text>
          <text x="30" y="165" textAnchor="middle" className="text-sm fill-muted-foreground">Competitive</text>
        </svg>
      </div>
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" data-testid="investor-risk-page">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-2" data-testid="investor-risk-title">
          Investor & Risk Dashboard
        </h1>
        <p className="text-muted-foreground">
          Financial diagnostics, risk assessment, and investment opportunity analysis
        </p>
      </div>

      {/* Financial Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6 text-center">
            <DollarSign className="w-8 h-8 mx-auto mb-3 text-green-500" />
            <div className="text-3xl font-bold text-foreground mb-2" data-testid="estimated-arr">
              ${((riskData.financialMetrics?.arr || 0) / 1000000).toFixed(0)}M
            </div>
            <div className="text-sm text-muted-foreground mb-1">Estimated ARR</div>
            <div className="flex items-center justify-center gap-1">
              <TrendingUp className="w-4 h-4 text-green-600" />
              <span className="text-sm text-green-600">+18% YoY</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <TrendingUp className="w-8 h-8 mx-auto mb-3 text-blue-500" />
            <div className="text-3xl font-bold text-foreground mb-2" data-testid="valuation-multiple">
              {riskData.financialMetrics.valuationMultiple.toFixed(1)}x
            </div>
            <div className="text-sm text-muted-foreground mb-1">Valuation Multiple</div>
            <div className="text-sm text-muted-foreground">vs 12.5x median</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <AlertTriangle className="w-8 h-8 mx-auto mb-3 text-yellow-500" />
            <div className="text-3xl font-bold text-yellow-600 mb-2" data-testid="overall-risk-score">
              6.2
            </div>
            <div className="text-sm text-muted-foreground mb-1">Overall Risk Score</div>
            <Badge variant="outline">Medium Risk</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <Globe className="w-8 h-8 mx-auto mb-3 text-purple-500" />
            <div className="text-3xl font-bold text-foreground mb-2">#2</div>
            <div className="text-sm text-muted-foreground mb-1">Market Position</div>
            <div className="text-sm text-muted-foreground">in UAE market</div>
          </CardContent>
        </Card>
      </div>

      {/* Risk Assessment Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Risk Radar Assessment</CardTitle>
          </CardHeader>
          <CardContent>
            <RiskRadarChart />
            <div className="text-center mt-4">
              <div className="text-lg font-semibold text-foreground mb-2">Composite Risk Score: 6.2/10</div>
              <div className="text-sm text-muted-foreground">
                Medium risk profile with highest exposure in market volatility
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Risk Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(riskData.risks).map(([category, risk]) => (
              <div key={category} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <div className="font-medium capitalize">{category} Risk</div>
                  <div className="text-sm text-muted-foreground">
                    {risk.issues.length} issues identified
                  </div>
                </div>
                <div className="text-center">
                  <div className={`text-xl font-bold ${getRiskColor(risk.score)}`} data-testid={`${category}-risk-score`}>
                    {risk.score.toFixed(1)}
                  </div>
                  <Badge variant={getRiskBadgeVariant(risk.score)} className="mt-1">
                    {getRiskLevel(risk.score)}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Revenue Mix */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue Composition & Growth</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 mb-2">{riskData.financialMetrics.revenueMix.ads}%</div>
              <div className="text-sm text-muted-foreground mb-2">Advertising Revenue</div>
              <Progress value={riskData.financialMetrics.revenueMix.ads} className="h-3" />
              <div className="text-xs text-green-600 mt-1">+22% growth</div>
            </div>

            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 mb-2">{riskData.financialMetrics.revenueMix.subs}%</div>
              <div className="text-sm text-muted-foreground mb-2">Subscription Revenue</div>
              <Progress value={riskData.financialMetrics.revenueMix.subs} className="h-3" />
              <div className="text-xs text-green-600 mt-1">+15% growth</div>
            </div>

            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600 mb-2">{riskData.financialMetrics.revenueMix.other}%</div>
              <div className="text-sm text-muted-foreground mb-2">Other Revenue</div>
              <Progress value={riskData.financialMetrics.revenueMix.other} className="h-3" />
              <div className="text-xs text-yellow-600 mt-1">+8% growth</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Analysis */}
      <Tabs defaultValue="risks" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="risks" data-testid="tab-risks">Risk Analysis</TabsTrigger>
          <TabsTrigger value="opportunities" data-testid="tab-opportunities">Opportunities</TabsTrigger>
          <TabsTrigger value="moats" data-testid="tab-moats">Competitive Moats</TabsTrigger>
          <TabsTrigger value="valuation" data-testid="tab-valuation">Valuation</TabsTrigger>
        </TabsList>

        <TabsContent value="risks" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Object.entries(riskData.risks).map(([category, risk]) => (
              <Card key={category}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between capitalize">
                    {category} Risk
                    <Badge variant={getRiskBadgeVariant(risk.score)}>
                      {getRiskLevel(risk.score)}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className={`text-3xl font-bold ${getRiskColor(risk.score)}`}>
                      {risk.score.toFixed(1)}/10
                    </div>
                    <Progress value={risk.score * 10} className="mt-2 h-3" />
                  </div>

                  <div>
                    <div className="text-sm font-medium mb-2">Key Issues:</div>
                    <div className="space-y-1">
                      {risk.issues.map((issue, index) => (
                        <div key={index} className="flex items-start gap-2 text-sm">
                          <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                          <span>{issue}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="opportunities" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Expansion Opportunities</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm text-muted-foreground mb-3">Target Markets</div>
                  <div className="grid grid-cols-2 gap-2">
                    {riskData.opportunities.expansionMarkets.map((market, index) => (
                      <div key={index} className="p-3 border rounded-lg text-center">
                        <div className="font-medium">{market}</div>
                        <div className="text-xs text-green-600 mt-1">High potential</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="text-sm text-muted-foreground">Expected Impact</div>
                  <div className="text-xl font-bold text-green-600">+$40M ARR</div>
                  <div className="text-xs text-muted-foreground">Over 3-year period</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Innovation Readiness</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>AI Integration Readiness</span>
                    <span className="font-medium">{riskData.opportunities.aiReadiness}%</span>
                  </div>
                  <Progress value={riskData.opportunities.aiReadiness} className="h-3" />
                  <div className="text-xs text-green-600 mt-1">Above industry average</div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Product Roadmap Alignment</span>
                    <span className="font-medium">{riskData.opportunities.productRoadmapAlignment}%</span>
                  </div>
                  <Progress value={riskData.opportunities.productRoadmapAlignment} className="h-3" />
                  <div className="text-xs text-muted-foreground mt-1">Strong strategic focus</div>
                </div>

                <div className="pt-4 border-t">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-blue-500" />
                      <span className="text-sm">AR/VR integration planned</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm">AI-powered search launched</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm">Mobile app optimization complete</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="moats" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Competitive Advantages</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-4">Identified Moats</h4>
                  <div className="space-y-3">
                    {riskData.financialMetrics.moatSignals.map((moat, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
                        <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                        <div>
                          <div className="font-medium">{moat}</div>
                          <div className="text-sm text-muted-foreground">
                            {index === 0 && "Largest user base drives organic growth"}
                            {index === 1 && "Rich property database creates switching costs"}
                            {index === 2 && "Strong brand recognition in core markets"}
                            {index === 3 && "First-mover advantage in key regions"}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-4">Moat Strength Analysis</h4>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Network Effects</span>
                        <span className="font-medium">8.5/10</span>
                      </div>
                      <Progress value={85} className="h-2" />
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Switching Costs</span>
                        <span className="font-medium">7.2/10</span>
                      </div>
                      <Progress value={72} className="h-2" />
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Brand Recognition</span>
                        <span className="font-medium">9.1/10</span>
                      </div>
                      <Progress value={91} className="h-2" />
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Data Advantage</span>
                        <span className="font-medium">8.8/10</span>
                      </div>
                      <Progress value={88} className="h-2" />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="valuation" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Valuation Waterfall</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                    <span className="font-medium">Base ARR</span>
                    <span className="text-xl font-bold">${(riskData.financialMetrics.arr / 1000000).toFixed(0)}M</span>
                  </div>

                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <span>Growth Rate Multiple</span>
                    <span className="font-medium">×{(riskData.financialMetrics.valuationMultiple / 2).toFixed(1)}</span>
                  </div>

                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <span>Market Position Premium</span>
                    <span className="font-medium">×1.2</span>
                  </div>

                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <span>Technology Premium</span>
                    <span className="font-medium">×1.1</span>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border-2 border-green-200 dark:border-green-800">
                    <span className="font-bold">Enterprise Value</span>
                    <span className="text-2xl font-bold text-green-600">$2.0B</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Valuation Comparables</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm text-muted-foreground mb-3">Industry Benchmarks</div>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm">PropTech Median</span>
                      <span className="font-medium">12.5x ARR</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Real Estate Tech Leaders</span>
                      <span className="font-medium">18.2x ARR</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Regional Platforms</span>
                      <span className="font-medium">14.8x ARR</span>
                    </div>
                    <div className="flex justify-between font-medium border-t pt-2">
                      <span>Property Finder Multiple</span>
                      <span className="text-blue-600">{riskData.financialMetrics.valuationMultiple.toFixed(1)}x ARR</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="text-sm text-muted-foreground mb-2">Valuation Drivers</div>
                  <div className="space-y-1 text-sm">
                    <div>• Premium to median due to market leadership</div>
                    <div>• Strong growth trajectory (+18% ARR growth)</div>
                    <div>• Geographic expansion opportunity</div>
                    <div>• Defensible competitive position</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
