import { Lock } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface EvidenceDisplayProps {
  count: number;
  isLocked?: boolean;
  className?: string;
}

export function EvidenceDisplay({ count, isLocked = false, className }: EvidenceDisplayProps) {
  return (
    <div className={cn("flex items-center gap-2", className)} data-testid="evidence-display">
      <span className={cn(
        "text-sm",
        count > 0 ? "text-green-600 dark:text-green-400" : "text-muted-foreground"
      )}>
        Evidence: {count}
      </span>
      {isLocked && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Lock className="w-4 h-4 text-muted-foreground" data-testid="evidence-lock-icon" />
          </TooltipTrigger>
          <TooltipContent>
            <p>Evidence Drawer locked in your plan</p>
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}
