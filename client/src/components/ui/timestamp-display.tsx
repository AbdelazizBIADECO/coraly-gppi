import { format, formatDistanceToNow } from "date-fns";
import { Clock } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface TimestampDisplayProps {
  lastRefreshed?: Date | string;
  nextRefresh?: Date | string;
  className?: string;
}

export function TimestampDisplay({ lastRefreshed, nextRefresh, className }: TimestampDisplayProps) {
  if (!lastRefreshed) return null;

  const lastDate = typeof lastRefreshed === 'string' ? new Date(lastRefreshed) : lastRefreshed;
  const nextDate = nextRefresh ? (typeof nextRefresh === 'string' ? new Date(nextRefresh) : nextRefresh) : null;

  return (
    <div className={cn("flex items-center gap-4 text-xs text-muted-foreground", className)}>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center gap-1 cursor-help" data-testid="last-refreshed">
            <Clock className="w-3 h-3" />
            <span>Last refreshed: {formatDistanceToNow(lastDate, { addSuffix: true })}</span>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>{format(lastDate, "PPpp")}</p>
        </TooltipContent>
      </Tooltip>
      
      {nextDate && (
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="cursor-help" data-testid="next-refresh">
              Next refresh: {format(nextDate, "MMM d, yyyy")}
            </span>
          </TooltipTrigger>
          <TooltipContent>
            <p>{format(nextDate, "PPpp")}</p>
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}
