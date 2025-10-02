import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { CheckCircle, AlertTriangle, Shield } from "lucide-react";
import { EvidenceItem } from "@/types/marketplace";

type EvidenceChipProps = { 
  item: EvidenceItem; 
  onClick?: () => void; 
  compact?: boolean;
};

export default function EvidenceChip({ item, onClick, compact = false }: EvidenceChipProps) {
  const getConfidenceIcon = () => {
    switch (item.confidence) {
      case "high":
        return <CheckCircle className="w-3 h-3 text-green-500" />;
      case "medium":
        return <Shield className="w-3 h-3 text-blue-500" />;
      case "low":
        return <AlertTriangle className="w-3 h-3 text-yellow-500" />;
      default:
        return <AlertTriangle className="w-3 h-3 text-gray-400" />;
    }
  };

  const getConfidenceColor = () => {
    switch (item.confidence) {
      case "high":
        return "bg-green-50 text-green-700 border-green-200 hover:bg-green-100 dark:bg-green-950 dark:text-green-300 dark:border-green-800";
      case "medium":
        return "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800";
      case "low":
        return "bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100 dark:bg-yellow-950 dark:text-yellow-300 dark:border-yellow-800";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100 dark:bg-gray-950 dark:text-gray-300 dark:border-gray-800";
    }
  };

  if (compact) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={onClick}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium border cursor-pointer transition-colors ${getConfidenceColor()}`}
              data-testid={`evidence-chip-${item.confidence}`}
            >
              {getConfidenceIcon()}
              {item.source}
            </button>
          </TooltipTrigger>
          <TooltipContent side="top" className="max-w-xs">
            <div className="space-y-1">
              <p className="font-medium">{item.claim}</p>
              <p className="text-sm text-muted-foreground">{item.snippet}</p>
              <p className="text-xs text-muted-foreground">Confidence: {item.confidence}</p>
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <Badge
      variant="outline"
      className={`cursor-pointer transition-colors ${getConfidenceColor()}`}
      onClick={onClick}
      data-testid={`evidence-chip-${item.confidence}`}
    >
      <div className="flex items-center gap-1.5">
        {getConfidenceIcon()}
        <span className="text-xs font-medium">{item.source}</span>
      </div>
    </Badge>
  );
}