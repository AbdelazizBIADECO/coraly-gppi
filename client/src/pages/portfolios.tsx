import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import PortfolioCard from "@/components/dashboard/portfolio-card";
import ScoreGauge from "@/components/dashboard/score-gauge";
import { Plus, Search, Filter, MoreHorizontal, BarChart3 } from "lucide-react";
import { Portfolio, Brand, Portal, Snapshot } from "@shared/schema";

export default function Portfolios() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPersona, setSelectedPersona] = useState("all");

  const { data: portfolios, isLoading: portfoliosLoading } = useQuery<Portfolio[]>({
    queryKey: ['/api/portfolios'],
  });

  const { data: brands } = useQuery<Brand[]>({
    queryKey: ['/api/brands'],
  });

  const { data: portals } = useQuery<Portal[]>({
    queryKey: ['/api/portals'],
  });

  // Mock latest snapshots for portfolio scores
  const { data: dashboardData } = useQuery({
    queryKey: ['/api/dashboard/overview'],
  });

  if (portfoliosLoading) {
    return (
      <div className="p-6 space-y-6 animate-pulse" data-testid="portfolios-loading">
        <div className="h-8 bg-muted rounded w-48"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-muted rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  const getPortfolioScores = (portfolioId: string) => {
    // In a real implementation, this would fetch actual portfolio-specific scores
    return {
      lqi: 78,
      mei: 65,
      dshi: 92,
      pfos: 71
    };
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" data-testid="portfolios-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground" data-testid="portfolios-title">
            Portfolio Management
          </h1>
          <p className="text-muted-foreground">
            Manage and monitor your real estate marketplace portfolios
          </p>
        </div>
        <Button data-testid="button-create-portfolio">
          <Plus className="w-4 h-4 mr-2" />
          Create Portfolio
        </Button>
      </div>

      {/* Filters & Search */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search portfolios..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-portfolios"
                />
              </div>
            </div>
            <Select value={selectedPersona} onValueChange={setSelectedPersona}>
              <SelectTrigger className="w-48" data-testid="select-persona-filter">
                <SelectValue placeholder="Filter by persona" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Personas</SelectItem>
                <SelectItem value="pe_investor">PE Investor</SelectItem>
                <SelectItem value="operator">Operator</SelectItem>
                <SelectItem value="regulator">Regulator</SelectItem>
                <SelectItem value="agency">Agency</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" data-testid="button-advanced-filters">
              <Filter className="w-4 h-4 mr-2" />
              Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Portfolio Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-foreground" data-testid="total-portfolios">
              {portfolios?.length || 0}
            </div>
            <div className="text-sm text-muted-foreground">Total Portfolios</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-foreground">
              {portals?.length || 0}
            </div>
            <div className="text-sm text-muted-foreground">Portals Tracked</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-foreground">
              {brands?.length || 0}
            </div>
            <div className="text-sm text-muted-foreground">Brands</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">
              348K
            </div>
            <div className="text-sm text-muted-foreground">Listings Monitored</div>
          </CardContent>
        </Card>
      </div>

      {/* Portfolio List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {portfolios?.filter(portfolio => {
          if (selectedPersona !== "all" && portfolio.personaHint !== selectedPersona) return false;
          if (searchTerm && !portfolio.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
          return true;
        }).map((portfolio) => (
          <Card key={portfolio.id} className="card-hover" data-testid={`portfolio-card-${portfolio.id}`}>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-lg" data-testid="portfolio-name">
                    {portfolio.name}
                  </CardTitle>
                  <Badge variant="secondary" className="text-xs">
                    {portfolio.personaHint?.replace('_', ' ').toUpperCase()}
                  </Badge>
                </div>
                <Button variant="ghost" size="sm" data-testid="portfolio-menu">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground" data-testid="portfolio-description">
                {portfolio.description}
              </p>
            </CardHeader>
            
            <CardContent className="space-y-4">
              {/* Portfolio Metrics */}
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-xl font-bold text-foreground">
                    {portfolio.portalIds?.length || 0}
                  </div>
                  <div className="text-xs text-muted-foreground">Portals</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-foreground">
                    {/* Mock data - in real app would calculate from portals */}
                    {Math.floor(Math.random() * 50) + 10}K
                  </div>
                  <div className="text-xs text-muted-foreground">Listings</div>
                </div>
              </div>

              {/* Mini Score Gauges */}
              <div className="grid grid-cols-4 gap-2">
                {[
                  { key: 'LQI', label: 'Listing Quality', tooltip: 'How complete, fresh, and media-rich listings are' },
                  { key: 'MEI', label: 'Market Experience', tooltip: 'How consumers, agents, and employees feel about the portal' },
                  { key: 'DSHI', label: 'Discoverability', tooltip: 'SEO visibility, crawl health, and ease of being found' },
                  { key: 'PFOS', label: 'Product & Features', tooltip: 'Portal feature strength for users and monetization' }
                ].map((indexInfo, i) => {
                  const scores = getPortfolioScores(portfolio.id);
                  const score = Object.values(scores)[i];
                  return (
                    <Tooltip key={indexInfo.key}>
                      <TooltipTrigger asChild>
                        <div className="text-center cursor-help">
                          <div className="w-12 h-12 mx-auto mb-1 relative">
                            <svg className="w-full h-full transform -rotate-90">
                              <circle cx="24" cy="24" r="20" stroke="hsl(var(--muted))" strokeWidth="3" fill="none" />
                              <circle 
                                cx="24" 
                                cy="24" 
                                r="20" 
                                stroke={score >= 80 ? "#10B981" : score >= 50 ? "#F59E0B" : "#EF4444"}
                                strokeWidth="3" 
                                fill="none" 
                                strokeDasharray={`${(score / 100) * 125.66} 125.66`}
                                strokeLinecap="round" 
                              />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-xs font-medium">{score}</span>
                            </div>
                          </div>
                          <span className="text-xs text-muted-foreground">{indexInfo.key}</span>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="font-medium">{indexInfo.label}</p>
                        <p className="text-xs text-muted-foreground max-w-xs">{indexInfo.tooltip}</p>
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1" data-testid="button-view-portfolio">
                  View Details
                </Button>
                <Button size="sm" className="flex-1" data-testid="button-analyze-portfolio">
                  <BarChart3 className="w-4 h-4 mr-1" />
                  Analyze
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {(!portfolios || portfolios.length === 0) && (
        <Card className="text-center p-12" data-testid="empty-portfolios-state">
          <div className="w-16 h-16 bg-muted rounded-full mx-auto mb-4 flex items-center justify-center">
            <Plus className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">No portfolios yet</h3>
          <p className="text-muted-foreground mb-4">
            Create your first portfolio to start tracking marketplace performance
          </p>
          <Button data-testid="button-create-first-portfolio">
            <Plus className="w-4 h-4 mr-2" />
            Create Your First Portfolio
          </Button>
        </Card>
      )}
    </div>
  );
}
