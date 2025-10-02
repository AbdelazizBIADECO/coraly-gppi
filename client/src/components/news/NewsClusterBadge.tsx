import { Badge } from "@/components/ui/badge";
import { Copy } from "lucide-react";
import { cn } from "@/lib/utils";

interface NewsClusterBadgeProps {
  clusterSize: number;
  className?: string;
}

export default function NewsClusterBadge({ clusterSize, className }: NewsClusterBadgeProps) {
  if (clusterSize <= 1) return null;

  return (
    <Badge 
      variant="outline" 
      className={cn("text-xs bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-300", className)}
      data-testid="cluster-badge"
    >
      <Copy className="w-3 h-3 mr-1" />
      {clusterSize} sources
    </Badge>
  );
}