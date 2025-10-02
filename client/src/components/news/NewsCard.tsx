import { NewsItem } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ExternalLink, Calendar, Globe2, Building2, Lock, Zap, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import NewsClusterBadge from "./NewsClusterBadge";

interface NewsCardProps {
  item: NewsItem & { affects_user_portal?: boolean };
  onReadMore?: () => void;
  className?: string;
}

export default function NewsCard({ item, onReadMore, className }: NewsCardProps) {
  const getTopicColor = (topic: string) => {
    const colors = {
      'legal': 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-300',
      'regulation': 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-300',
      'product': 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300',
      'funding': 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-300',
      'earnings': 'bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-300',
      'expansion': 'bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-300',
      'partnership': 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-300',
      'ai': 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/20 dark:text-cyan-300',
      'innovation': 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/20 dark:text-cyan-300',
      'competition': 'bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300',
      'industry': 'bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-300',
      'm&a': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300',
      'compliance': 'bg-rose-100 text-rose-700 dark:bg-rose-900/20 dark:text-rose-300'
    };
    return colors[topic as keyof typeof colors] || 'bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-300';
  };

  const getPortalLogo = (portalId: string) => {
    const logos = {
      'portal-1': '/logos/property-finder.png',
      'portal-2': '/logos/bayut.png', 
      'portal-3': '/logos/olx.png'
    };
    return logos[portalId as keyof typeof logos];
  };

  const getPortalName = (portalId: string) => {
    const names = {
      'portal-1': 'Property Finder',
      'portal-2': 'Bayut',
      'portal-3': 'OLX'
    };
    return names[portalId as keyof typeof names] || portalId;
  };

  return (
    <Card 
      className={cn(
        "transition-all duration-200 hover:shadow-md card-hover",
        item.flags?.breaking && "border-l-4 border-l-red-500",
        className
      )}
      data-testid={`news-card-${item.id}`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              {item.flags?.breaking && (
                <Badge variant="destructive" className="text-xs" data-testid="breaking-badge">
                  <Zap className="w-3 h-3 mr-1" />
                  Breaking
                </Badge>
              )}
              {item.affects_user_portal && (
                <Badge 
                  variant="default" 
                  className="text-xs bg-blue-500 hover:bg-blue-600 text-white" 
                  data-testid="affects-portal-badge"
                >
                  <AlertCircle className="w-3 h-3 mr-1" />
                  Affects your portal
                </Badge>
              )}
              {item.clusterId && (
                <NewsClusterBadge clusterSize={item.clusterSize || 1} />
              )}
              {item.isPaywalled && (
                <Badge variant="outline" className="text-xs" data-testid="paywall-badge">
                  <Lock className="w-3 h-3 mr-1" />
                  Premium
                </Badge>
              )}
            </div>
            
            <h3 
              className="font-semibold text-foreground leading-tight mb-2 cursor-pointer hover:text-primary"
              onClick={onReadMore}
              data-testid="news-title"
            >
              {item.title}
            </h3>
            
            <p className="text-sm text-muted-foreground line-clamp-2" data-testid="news-summary">
              {item.summary}
            </p>
          </div>
          
          {item.portals && item.portals.length > 0 && (
            <div className="flex-shrink-0">
              {item.portals.slice(0, 2).map((portal, index) => (
                <div key={portal.id} className="flex items-center gap-1 mb-1">
                  <img 
                    src={getPortalLogo(portal.id)} 
                    alt={getPortalName(portal.id)}
                    className="w-6 h-6 rounded object-contain"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                  <Building2 className="w-4 h-4 text-muted-foreground" />
                </div>
              ))}
              {item.portals.length > 2 && (
                <span className="text-xs text-muted-foreground">
                  +{item.portals.length - 2} more
                </span>
              )}
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {/* Topics */}
        {item.topics && item.topics.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {item.topics.slice(0, 4).map((topic) => (
              <Badge 
                key={topic}
                variant="secondary"
                className={cn("text-xs", getTopicColor(topic))}
                data-testid={`topic-${topic}`}
              >
                {topic}
              </Badge>
            ))}
            {item.topics.length > 4 && (
              <Badge variant="outline" className="text-xs">
                +{item.topics.length - 4}
              </Badge>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              <span data-testid="news-date">
                {formatDistanceToNow(new Date(item.publishedAt), { addSuffix: true })}
              </span>
            </div>
            
            <div className="flex items-center gap-1">
              <Globe2 className="w-3 h-3" />
              <span data-testid="news-source">{item.sourceName}</span>
            </div>

            {item.regions && item.regions.length > 0 && (
              <span data-testid="news-regions">
                {item.regions.join(', ')}
              </span>
            )}
          </div>

          <div className="flex gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onReadMore}
              data-testid="button-read-more"
            >
              Read More
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              asChild
              data-testid="button-view-source"
            >
              <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="w-3 h-3 mr-1" />
                Source
              </a>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}