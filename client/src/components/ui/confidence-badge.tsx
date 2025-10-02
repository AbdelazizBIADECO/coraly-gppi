import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface ConfidenceBadgeProps {
  level: 'low' | 'medium' | 'high';
  reason?: string;
  className?: string;
}

const CONFIDENCE_CONFIG = {
  low: {
    label: 'Low',
    color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
    defaultReason: 'Limited data coverage or sample size'
  },
  medium: {
    label: 'Med',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    defaultReason: 'Moderate data coverage and sample size'
  },
  high: {
    label: 'High',
    color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    defaultReason: 'Strong data coverage and large sample size'
  }
} as const;

export function ConfidenceBadge({ level, reason, className }: ConfidenceBadgeProps) {
  const config = CONFIDENCE_CONFIG[level] || CONFIDENCE_CONFIG.medium;
  const tooltipText = reason || config.defaultReason;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge 
          variant="secondary" 
          className={cn(config.color, "cursor-help", className)}
          data-testid={`confidence-badge-${level || 'medium'}`}
        >
          {config.label}
        </Badge>
      </TooltipTrigger>
      <TooltipContent>
        <p className="max-w-xs">{tooltipText}</p>
      </TooltipContent>
    </Tooltip>
  );
}
