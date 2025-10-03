import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Lock, Sparkles, TrendingUp, Globe, Zap } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Plan } from "@shared/schema";

export interface UpsellModalProps {
  isOpen: boolean;
  onClose: () => void;
  variant: 'compare' | 'evidence' | 'news' | 'actioncards' | 'api' | 'exports';
  currentPlan?: 'free' | 'pro_single' | 'pro_country' | 'regional_global';
  onUpgrade?: (planKey: string) => void;
}

const FEATURE_CONTENT = {
  compare: {
    icon: <TrendingUp className="w-6 h-6" />,
    title: "Unlock Competitor Intelligence",
    description: "See how you stack up against competitors with detailed comparison charts and market position insights.",
    features: [
      "Compare against up to 3 competitors",
      "Detailed GPPI score breakdowns", 
      "Market position analytics",
      "Performance gap analysis"
    ]
  },
  evidence: {
    icon: <Lock className="w-6 h-6" />,
    title: "Access Evidence Details",
    description: "Get behind-the-scenes proof and documentation for every metric and claim.",
    features: [
      "Download evidence bundles",
      "Confidence ratings and sources",
      "Screenshot galleries",
      "Verification audit trails"
    ]
  },
  news: {
    icon: <Globe className="w-6 h-6" />,
    title: "Stay Ahead with Market News",
    description: "Monitor industry trends and competitive moves with comprehensive news intelligence.",
    features: [
      "Unlimited news access",
      "Advanced topic filtering", 
      "Regional market insights",
      "Breaking news alerts"
    ]
  },
  actioncards: {
    icon: <Sparkles className="w-6 h-6" />,
    title: "Get Actionable Insights",
    description: "Turn analytics into results with prioritized action recommendations.",
    features: [
      "Detailed improvement plans",
      "Impact and effort scoring",
      "Evidence-backed recommendations", 
      "Implementation roadmaps"
    ]
  },
  api: {
    icon: <Zap className="w-6 h-6" />,
    title: "Integrate with Your Systems", 
    description: "Access GPPI data programmatically through our powerful API.",
    features: [
      "RESTful API access",
      "Real-time data feeds",
      "Webhook notifications",
      "Usage analytics"
    ]
  },
  exports: {
    icon: <TrendingUp className="w-6 h-6" />,
    title: "Export Your Data",
    description: "Download comprehensive reports and datasets for deeper analysis.",
    features: [
      "CSV bulk exports",
      "Custom report generation",
      "Historical data access",
      "Scheduled exports"
    ]
  }
};

const getFeatureListForPlan = (plan: Plan, variant: string) => {
  const features = plan.features;
  
  switch (variant) {
    case 'compare':
      return [
        `Compare against up to ${features.maxCompetitors} competitors`,
        "Detailed GPPI score breakdowns",
        "Market position analytics",
        "Performance gap analysis"
      ];
    case 'evidence':
      return [
        "Download evidence bundles",
        "Confidence ratings and sources",
        "Screenshot galleries",
        "Verification audit trails"
      ];
    case 'news':
      return [
        "Unlimited news access",
        "Advanced topic filtering",
        `${features.cohortScope === 'all' ? 'Global' : features.cohortScope === 'country_region' ? 'Regional' : 'Limited'} market insights`,
        `${features.refreshCadence.charAt(0).toUpperCase() + features.refreshCadence.slice(1)} updates`
      ];
    case 'actioncards':
      return [
        "Detailed improvement plans",
        "Impact and effort scoring",
        "Evidence-backed recommendations",
        "Implementation roadmaps"
      ];
    case 'api':
      return [
        "RESTful API access",
        "Real-time data feeds",
        "Webhook notifications",
        "Usage analytics"
      ];
    case 'exports':
      return [
        "CSV bulk exports",
        "Custom report generation",
        "Historical data access",
        "Scheduled exports"
      ];
    default:
      return [];
  }
};

export default function UpsellModal({ 
  isOpen, 
  onClose, 
  variant, 
  currentPlan = 'free',
  onUpgrade 
}: UpsellModalProps) {
  const content = FEATURE_CONTENT[variant];

  const { data: nextPlan, isLoading, isError } = useQuery<Plan>({
    queryKey: [`/api/plans/next/${currentPlan}`],
    enabled: isOpen,
  });

  const handleUpgrade = () => {
    if (nextPlan) {
      onUpgrade?.(nextPlan.planKey);
    }
    onClose();
  };

  const dynamicFeatures = nextPlan ? getFeatureListForPlan(nextPlan, variant) : [];

  if (isLoading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md" data-testid="modal-upsell">
          <div className="flex items-center justify-center p-8">
            <div className="text-muted-foreground">Loading...</div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (isError || !nextPlan) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md" data-testid="modal-upsell">
          <DialogHeader>
            <DialogTitle className="text-xl">Already at Top Tier</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              You're already on the highest plan available. Enjoy all premium features!
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end">
            <Button onClick={onClose} data-testid="button-close-upsell">
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" data-testid="modal-upsell">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400">
              {content.icon}
            </div>
            <Badge variant="outline" className="text-xs">
              {nextPlan.name} Feature
            </Badge>
          </div>
          <DialogTitle className="text-xl" data-testid="text-upsell-title">
            {content.title}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {content.description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            {dynamicFeatures.map((feature, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                <span>{feature}</span>
              </div>
            ))}
          </div>

          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-sm font-medium mb-1">Upgrade to {nextPlan.name}</div>
            <div className="text-xs text-muted-foreground">{nextPlan.priceAnchor}</div>
          </div>

          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={onClose}
              className="flex-1"
              data-testid="button-cancel-upsell"
            >
              Maybe Later
            </Button>
            <Button 
              onClick={handleUpgrade}
              className="flex-1"
              data-testid="button-upgrade-plan"
            >
              Upgrade Now
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}