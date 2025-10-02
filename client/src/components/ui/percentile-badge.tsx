import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface PercentileBadgeProps {
  percentile: number;
  cohortLabel: string;
  className?: string;
}

export function PercentileBadge({ percentile, cohortLabel, className }: PercentileBadgeProps) {
  // Determine color based on percentile
  const getColor = () => {
    if (percentile >= 75) return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
    if (percentile >= 50) return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
    if (percentile >= 25) return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300';
    return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
  };

  const ordinalSuffix = (n: number) => {
    const s = ['th', 'st', 'nd', 'rd'];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge 
          variant="secondary"
          className={cn(getColor(), "cursor-help", className)}
          data-testid="percentile-badge"
        >
          {ordinalSuffix(percentile)} %tile vs {cohortLabel}
        </Badge>
      </TooltipTrigger>
      <TooltipContent>
        <p>Cohort = {cohortLabel}</p>
      </TooltipContent>
    </Tooltip>
  );
}
