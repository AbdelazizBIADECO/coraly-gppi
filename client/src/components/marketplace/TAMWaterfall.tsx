import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { TrendingUp, Building2, Target, DollarSign, HelpCircle } from "lucide-react";
import { useState } from "react";
import { TamModel } from "@/types/marketplace";
import AssumptionBadge from "./AssumptionBadge";

type TAMWaterfallProps = {
  tamModel?: TamModel;
  onModelChange?: (model: TamModel) => void;
  interactive?: boolean;
  actualTam?: number; // The actual TAM from business model ($12B)
};

export default function TAMWaterfall({ tamModel, onModelChange, interactive = true, actualTam }: TAMWaterfallProps) {
  const [localModel, setLocalModel] = useState<TamModel>({
    agenciesTotal: tamModel?.agenciesTotal || 15000,
    adoptionPct: tamModel?.adoptionPct || 35,
    pfSharePct: tamModel?.pfSharePct || 45,
    arpuRange: tamModel?.arpuRange || [250, 750],
    ...tamModel
  });

  const handleSliderChange = (field: keyof TamModel, value: number | [number, number]) => {
    const newModel = { ...localModel, [field]: value };
    setLocalModel(newModel);
    onModelChange?.(newModel);
  };

  const calculateValues = () => {
    const agencies = localModel.agenciesTotal || 0;
    const adoption = (localModel.adoptionPct || 0) / 100;
    const share = (localModel.pfSharePct || 0) / 100;
    const [minArpu, maxArpu] = localModel.arpuRange || [0, 0];
    
    const servicableMarket = agencies * adoption;
    const targetMarket = servicableMarket * share;
    const minTam = targetMarket * minArpu;
    const maxTam = targetMarket * maxArpu;
    
    return {
      agencies,
      servicableMarket: Math.round(servicableMarket),
      targetMarket: Math.round(targetMarket),
      minTam: Math.round(minTam),
      maxTam: Math.round(maxTam),
      midTam: Math.round((minTam + maxTam) / 2)
    };
  };

  const values = calculateValues();

  const formatCurrency = (amount: number) => {
    if (amount >= 1000000000) {
      return `$${(amount / 1000000000).toFixed(1)}B`;
    } else if (amount >= 1000000) {
      return `$${(amount / 1000000).toFixed(1)}M`;
    } else if (amount >= 1000) {
      return `$${(amount / 1000).toFixed(0)}K`;
    }
    return `$${amount.toLocaleString()}`;
  };

  const formatNumber = (num: number) => {
    return num.toLocaleString();
  };

  return (
    <Card className="w-full" data-testid="tam-waterfall">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              TAM Waterfall Analysis
            </CardTitle>
            <CardDescription>
              Total Addressable Market calculation with sensitivity analysis
            </CardDescription>
          </div>
          <AssumptionBadge label="ESTIMATE" tooltip="Based on industry benchmarks and portal analytics" />
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Input Parameters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <label className="text-sm font-medium flex items-center gap-2 cursor-help">
                      <Building2 className="w-4 h-4" />
                      Total Agencies
                      <HelpCircle className="w-3 h-3 text-muted-foreground" />
                    </label>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Total number of real estate agencies in the target market</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <Badge variant="secondary">{formatNumber(localModel.agenciesTotal || 0)}</Badge>
            </div>
            {interactive && (
              <Slider
                value={[localModel.agenciesTotal || 0]}
                onValueChange={([value]) => handleSliderChange('agenciesTotal', value)}
                max={50000}
                min={1000}
                step={500}
                className="w-full"
                data-testid="slider-agencies"
              />
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <label className="text-sm font-medium flex items-center gap-2 cursor-help">
                      Adoption Rate
                      <HelpCircle className="w-3 h-3 text-muted-foreground" />
                    </label>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Percentage of agencies that use digital portal services</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <Badge variant="secondary">{localModel.adoptionPct || 0}%</Badge>
            </div>
            {interactive && (
              <Slider
                value={[localModel.adoptionPct || 0]}
                onValueChange={([value]) => handleSliderChange('adoptionPct', value)}
                max={100}
                min={1}
                step={1}
                className="w-full"
                data-testid="slider-adoption"
              />
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <label className="text-sm font-medium flex items-center gap-2 cursor-help">
                      <Target className="w-4 h-4" />
                      Portal Share
                      <HelpCircle className="w-3 h-3 text-muted-foreground" />
                    </label>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Market share this portal captures of the serviceable market</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <Badge variant="secondary">{localModel.pfSharePct || 0}%</Badge>
            </div>
            {interactive && (
              <Slider
                value={[localModel.pfSharePct || 0]}
                onValueChange={([value]) => handleSliderChange('pfSharePct', value)}
                max={100}
                min={1}
                step={1}
                className="w-full"
                data-testid="slider-share"
              />
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <label className="text-sm font-medium flex items-center gap-2 cursor-help">
                      <DollarSign className="w-4 h-4" />
                      ARPU Range
                      <HelpCircle className="w-3 h-3 text-muted-foreground" />
                    </label>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Average Revenue Per User - how much each agency pays annually</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <Badge variant="secondary">
                {formatCurrency(localModel.arpuRange?.[0] || 0)} - {formatCurrency(localModel.arpuRange?.[1] || 0)}
              </Badge>
            </div>
            {interactive && (
              <Slider
                value={localModel.arpuRange || [250, 750]}
                onValueChange={(value) => {
                  if (Array.isArray(value) && value.length >= 2) {
                    handleSliderChange('arpuRange', [value[0], value[1]] as [number, number]);
                  }
                }}
                max={10000}
                min={50}
                step={25}
                className="w-full"
                data-testid="slider-arpu"
              />
            )}
          </div>
        </div>

        {/* Waterfall Results */}
        <div className="border-t pt-6">
          <h4 className="text-sm font-medium mb-4">Market Calculation</h4>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <span className="text-sm text-muted-foreground">Total Agencies</span>
              <span className="font-mono text-sm">{formatNumber(values.agencies)}</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
              <span className="text-sm text-blue-700 dark:text-blue-300">
                Serviceable Market ({localModel.adoptionPct}% adoption)
              </span>
              <span className="font-mono text-sm text-blue-700 dark:text-blue-300">
                {formatNumber(values.servicableMarket)}
              </span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950 rounded-lg">
              <span className="text-sm text-green-700 dark:text-green-300">
                Target Market ({localModel.pfSharePct}% share)
              </span>
              <span className="font-mono text-sm text-green-700 dark:text-green-300">
                {formatNumber(values.targetMarket)}
              </span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-primary/10 rounded-lg border-2 border-primary/20">
              <div>
                <div className="text-sm font-medium">Calculated TAM (Bottom-up)</div>
                <div className="text-xs text-muted-foreground">
                  Range: {formatCurrency(values.minTam)} - {formatCurrency(values.maxTam)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-primary" data-testid="tam-result">
                  {formatCurrency(values.midTam)}
                </div>
                <div className="text-xs text-muted-foreground">Mid-point estimate</div>
              </div>
            </div>
            
            {actualTam && (
              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-emerald-50 to-blue-50 dark:from-emerald-950 dark:to-blue-950 rounded-lg border-2 border-emerald-200 dark:border-emerald-800">
                <div>
                  <div className="text-sm font-medium text-emerald-800 dark:text-emerald-200">Actual Total Addressable Market</div>
                  <div className="text-xs text-emerald-600 dark:text-emerald-400">
                    Based on comprehensive market research and industry analysis
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-emerald-800 dark:text-emerald-200" data-testid="actual-tam">
                    {formatCurrency(actualTam)}
                  </div>
                  <div className="text-xs text-emerald-600 dark:text-emerald-400">Market validated</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}