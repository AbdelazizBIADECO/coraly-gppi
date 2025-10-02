import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Newspaper, Filter, Globe, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  type: 'no-results' | 'no-news' | 'loading-failed';
  onRetry?: () => void;
  onClearFilters?: () => void;
  className?: string;
}

export default function EmptyState({ 
  type, 
  onRetry, 
  onClearFilters, 
  className 
}: EmptyStateProps) {
  const getContent = () => {
    switch (type) {
      case 'no-results':
        return {
          icon: <Filter className="w-16 h-16 text-muted-foreground" />,
          title: "No news found",
          description: "No articles match your current filters. Try adjusting your search criteria or clearing some filters.",
          actions: onClearFilters ? (
            <Button onClick={onClearFilters} data-testid="button-clear-filters">
              Clear Filters
            </Button>
          ) : null
        };
      
      case 'no-news':
        return {
          icon: <Newspaper className="w-16 h-16 text-muted-foreground" />,
          title: "No news available",
          description: "We haven't found any news articles for this portal yet. Check back later for updates.",
          actions: onRetry ? (
            <Button onClick={onRetry} variant="outline" data-testid="button-refresh">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          ) : null
        };
      
      case 'loading-failed':
        return {
          icon: <Globe className="w-16 h-16 text-muted-foreground" />,
          title: "Failed to load news",
          description: "We couldn't load the latest news articles. Please check your connection and try again.",
          actions: onRetry ? (
            <Button onClick={onRetry} data-testid="button-retry">
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          ) : null
        };
      
      default:
        return {
          icon: <Newspaper className="w-16 h-16 text-muted-foreground" />,
          title: "Nothing here yet",
          description: "Check back later for updates.",
          actions: null
        };
    }
  };

  const content = getContent();

  return (
    <Card className={cn("border-dashed", className)}>
      <CardContent className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-6" data-testid="empty-state-icon">
          {content.icon}
        </div>
        
        <h3 
          className="text-lg font-semibold text-foreground mb-2" 
          data-testid="empty-state-title"
        >
          {content.title}
        </h3>
        
        <p 
          className="text-muted-foreground mb-6 max-w-sm" 
          data-testid="empty-state-description"
        >
          {content.description}
        </p>
        
        {content.actions && (
          <div data-testid="empty-state-actions">
            {content.actions}
          </div>
        )}
      </CardContent>
    </Card>
  );
}