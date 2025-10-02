import { ActionItem } from "@shared/schema";
import { AlertTriangle, AlertCircle, Info, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ActionCardProps {
  action: ActionItem;
  onViewEvidence?: () => void;
  onTakeAction?: () => void;
  className?: string;
}

export default function ActionCard({
  action,
  onViewEvidence,
  onTakeAction,
  className
}: ActionCardProps) {
  const getPriorityIcon = () => {
    switch (action.priority) {
      case "critical":
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case "high":
        return <AlertCircle className="w-4 h-4 text-orange-500" />;
      default:
        return <Info className="w-4 h-4 text-yellow-600" />;
    }
  };

  const getPriorityColor = () => {
    switch (action.priority) {
      case "critical":
        return "border-red-200 bg-red-50/50 dark:border-red-800 dark:bg-red-950/50";
      case "high":
        return "border-orange-200 bg-orange-50/50 dark:border-orange-800 dark:bg-orange-950/50";
      default:
        return "border-yellow-200 bg-yellow-50/50 dark:border-yellow-800 dark:bg-yellow-950/50";
    }
  };

  const getPriorityTextColor = () => {
    switch (action.priority) {
      case "critical":
        return "text-red-700 dark:text-red-300";
      case "high":
        return "text-orange-700 dark:text-orange-300";
      default:
        return "text-yellow-700 dark:text-yellow-300";
    }
  };

  return (
    <div 
      className={cn(
        "border rounded-lg p-4 card-hover",
        getPriorityColor(),
        className
      )}
      data-testid={`action-card-${action.id}`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          {getPriorityIcon()}
          <Badge 
            variant="secondary" 
            className={cn("text-sm font-medium", getPriorityTextColor())}
            data-testid="action-priority"
          >
            {action.priority.charAt(0).toUpperCase() + action.priority.slice(1)}
          </Badge>
        </div>
        <span className="text-xs text-muted-foreground" data-testid="action-impact">
          {action.indexAffected.toUpperCase()} Impact: {action.impactPoints} pts
        </span>
      </div>

      <h4 className="font-medium text-foreground mb-2" data-testid="action-title">
        {action.title}
      </h4>
      
      <p className="text-sm text-muted-foreground mb-3" data-testid="action-description">
        {action.description}
      </p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span data-testid="action-effort">Effort: {action.effort}</span>
          <span data-testid="action-impact-level">Impact: {action.impact}</span>
          <span data-testid="action-owner">Owner: {action.owner}</span>
        </div>
        
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onViewEvidence}
            data-testid="button-view-evidence"
          >
            <ExternalLink className="w-3 h-3 mr-1" />
            View Evidence
          </Button>
          <Button 
            size="sm" 
            onClick={onTakeAction}
            data-testid="button-take-action"
          >
            {action.priority === "critical" ? "Fix Now" : "Open Playbook"}
          </Button>
        </div>
      </div>
    </div>
  );
}
