import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { HelpCircle } from "lucide-react";

type AssumptionBadgeProps = { 
  label?: "ESTIMATE" | "INFERRED"; 
  tooltip?: string;
};

export default function AssumptionBadge({ label = "ESTIMATE", tooltip }: AssumptionBadgeProps) {
  const badgeContent = (
    <Badge 
      variant="secondary" 
      className="text-xs bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700"
      data-testid={`assumption-badge-${label.toLowerCase()}`}
    >
      <HelpCircle className="w-3 h-3 mr-1" />
      {label}
    </Badge>
  );

  if (tooltip) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            {badgeContent}
          </TooltipTrigger>
          <TooltipContent side="top" className="max-w-xs">
            <p className="text-sm">{tooltip}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return badgeContent;
}