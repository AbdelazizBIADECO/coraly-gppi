import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lock, Newspaper, ArrowRight, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export interface NewsPreviewItem {
  id: string;
  title: string;
  summary: string;
  sourceName: string;
  publishedAt: Date;
  topics: string[];
  isBreaking?: boolean;
}

export interface NewsPreviewComponentProps {
  newsItems: NewsPreviewItem[];
  maxItems?: number;
  onUpgrade: () => void;
  className?: string;
}

export default function NewsPreviewComponent({ 
  newsItems, 
  maxItems = 3,
  onUpgrade,
  className = ""
}: NewsPreviewComponentProps) {
  const previewItems = newsItems.slice(0, maxItems);
  const hasMoreItems = newsItems.length > maxItems;

  return (
    <div className={`space-y-4 ${className}`} data-testid="component-news-preview">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Newspaper className="w-5 h-5" />
          <h3 className="text-lg font-semibold">Latest News</h3>
        </div>
        <Badge variant="outline" className="text-xs">
          <Lock className="w-3 h-3 mr-1" />
          Limited Preview
        </Badge>
      </div>
      
      <div className="space-y-3">
        {previewItems.map((item, index) => (
          <Card 
            key={item.id} 
            className="cursor-pointer hover:shadow-md transition-shadow"
            data-testid={`card-news-preview-${index}`}
          >
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {item.isBreaking && (
                      <Badge variant="destructive" className="text-xs">
                        Breaking
                      </Badge>
                    )}
                    {item.topics.slice(0, 2).map((topic) => (
                      <Badge key={topic} variant="secondary" className="text-xs">
                        {topic}
                      </Badge>
                    ))}
                  </div>
                  <CardTitle className="text-sm font-medium leading-tight">
                    {item.title}
                  </CardTitle>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="pt-0">
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                {item.summary}
              </p>
              
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{item.sourceName}</span>
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{formatDistanceToNow(item.publishedAt, { addSuffix: true })}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {hasMoreItems && (
        <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 rounded-lg text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
              {newsItems.length - maxItems} more articles available
            </span>
          </div>
          <p className="text-xs text-blue-700 dark:text-blue-300 mb-3">
            Get unlimited access to market intelligence and breaking news alerts
          </p>
          <Button 
            size="sm" 
            onClick={onUpgrade}
            className="text-xs"
            data-testid="button-unlock-news"
          >
            Unlock Full News Feed
            <ArrowRight className="w-3 h-3 ml-1" />
          </Button>
        </div>
      )}
    </div>
  );
}