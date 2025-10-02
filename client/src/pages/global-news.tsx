import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { NewsCard, FiltersBar, EmptyState, NewsFilters } from "@/components/news";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, TrendingUp, AlertTriangle, Globe, Lock } from "lucide-react";
import { NewsItem } from "@shared/schema";
import { PlanGate, NewsPreviewComponent, UpsellModal } from "@/components/paywall";
import { useSession } from "@/contexts/SessionContext";
import type { NewsPreviewItem } from "@/components/paywall";
import { useToast } from "@/hooks/use-toast";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface PlanCapabilities {
  filters: string[];
  limit: number;
  cohort: string;
}

interface EnrichedNewsItem extends NewsItem {
  affects_user_portal?: boolean;
}

interface GlobalNewsResponse {
  capabilities?: PlanCapabilities;
  items: EnrichedNewsItem[];
  nextCursor?: string;
}

export default function GlobalNewsPage() {
  const [filters, setFilters] = useState<NewsFilters>({ sort: 'new' });
  const [loadingMore, setLoadingMore] = useState(false);
  const [allItems, setAllItems] = useState<EnrichedNewsItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | undefined>(undefined);
  const [showUpsell, setShowUpsell] = useState(false);
  const [upsellVariant, setUpsellVariant] = useState<'news' | 'compare' | 'evidence'>('news');
  const [capabilities, setCapabilities] = useState<PlanCapabilities | null>(null);
  const { hasFeature, user } = useSession();
  const { toast } = useToast();

  const buildQueryParams = (filters: NewsFilters) => {
    const params = new URLSearchParams();
    
    if (filters.topics?.length) params.set('topics', filters.topics.join(','));
    if (filters.regions?.length) params.set('regions', filters.regions.join(','));
    if (filters.countries?.length) params.set('countries', filters.countries.join(','));
    if (filters.portals?.length) params.set('portals', filters.portals.join(','));
    if (filters.sort) params.set('sort', filters.sort);
    if (filters.since) params.set('since', filters.since);
    
    return params.toString();
  };

  const { 
    data, 
    isLoading, 
    error, 
    refetch 
  } = useQuery({
    queryKey: ['/api/news/global', filters],
    queryFn: async () => {
      const response = await fetch(`/api/news/global?${buildQueryParams(filters)}`, {
        credentials: 'include'
      });
      
      // Handle 403 - filter not allowed
      if (response.status === 403) {
        const errorData = await response.json();
        
        // Log telemetry for filter locked
        fetch('/api/telemetry/intent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            user_id: user?.id,
            plan: user?.plan,
            feature: 'news_filter_locked',
            context: JSON.stringify(errorData.disallowedFilters || []),
            ts: new Date().toISOString()
          })
        }).catch(console.error);
        
        // Set capabilities from error response
        const caps = errorData.capabilities || { filters: [], limit: 3, cohort: 'country_only' };
        setCapabilities(caps);
        
        // Show upsell modal
        setUpsellVariant('news');
        setShowUpsell(true);
        
        // Reset to no filters and refetch
        setFilters({ sort: 'new' });
        
        // Return empty result to avoid error state
        return {
          capabilities: caps,
          items: [],
          nextCursor: undefined
        };
      }
      
      if (!response.ok) {
        throw new Error('Failed to fetch global news');
      }
      
      const result = await response.json() as GlobalNewsResponse;
      setNextCursor(result.nextCursor);
      
      // Set capabilities from response
      if (result.capabilities) {
        setCapabilities(result.capabilities);
      }
      
      return result;
    }
  });

  // Track "Affects your portal" views
  useEffect(() => {
    if (data?.items) {
      const affectedItems = data.items.filter(item => item.affects_user_portal);
      if (affectedItems.length > 0) {
        fetch('/api/telemetry/intent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            user_id: user?.id,
            plan: user?.plan,
            feature: 'news_affects_portal_seen',
            context: `${affectedItems.length} items affect user portal`,
            ts: new Date().toISOString()
          })
        }).catch(console.error);
      }
    }
  }, [data?.items, user]);

  const loadMore = async () => {
    if (!nextCursor || loadingMore) return;
    
    setLoadingMore(true);
    try {
      const params = buildQueryParams(filters);
      const response = await fetch(`/api/news/global?${params}&cursor=${nextCursor}`);
      if (response.ok) {
        const newData: GlobalNewsResponse = await response.json();
        setAllItems(prev => [...prev, ...newData.items]);
        setNextCursor(newData.nextCursor);
      }
    } catch (error) {
      console.error('Failed to load more news:', error);
    } finally {
      setLoadingMore(false);
    }
  };

  // Combine initial data with loaded items
  const displayItems = data ? [...data.items, ...allItems] : [];
  const hasMore = nextCursor && !loadingMore;

  // Calculate insights from the news data
  const insights = displayItems.length > 0 ? {
    breakingCount: displayItems.filter(item => item.flags?.breaking).length,
    topTopics: Object.entries(
      displayItems.reduce((acc, item) => {
        item.topics?.forEach(topic => {
          acc[topic] = (acc[topic] || 0) + 1;
        });
        return acc;
      }, {} as Record<string, number>)
    )
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([topic, count]) => ({ topic, count })),
    regionCoverage: Object.entries(
      displayItems.reduce((acc, item) => {
        item.regions?.forEach(region => {
          acc[region] = (acc[region] || 0) + 1;
        });
        return acc;
      }, {} as Record<string, number>)
    )
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([region, count]) => ({ region, count }))
  } : null;

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <EmptyState 
          type="loading-failed"
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6" data-testid="global-news-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2" data-testid="page-title">
            <Globe className="w-6 h-6" />
            Global News Overview
          </h1>
          <p className="text-muted-foreground">
            Latest news and insights from the global real estate portal ecosystem
          </p>
        </div>
        
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => refetch()}
          disabled={isLoading}
          data-testid="button-refresh"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Insights Cards */}
      {insights && !isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {/* Breaking News Count */}
          <Card>
            <CardHeader className="pb-3">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <CardTitle className="text-sm font-medium flex items-center gap-2 cursor-help">
                      <AlertTriangle className="w-4 h-4 text-red-500" />
                      Breaking News
                    </CardTitle>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Count of stories tagged Breaking in the last 7 days</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600" data-testid="breaking-count">
                {insights.breakingCount}
              </div>
              <p className="text-xs text-muted-foreground">Active stories</p>
            </CardContent>
          </Card>

          {/* Top Topics */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-500" />
                Trending Topics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1">
                {insights.topTopics.slice(0, 3).map(({ topic, count }) => (
                  <Badge key={topic} variant="secondary" className="text-xs" data-testid={`trending-topic-${topic}`}>
                    {topic} ({count})
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Regional Coverage */}
          <Card>
            <CardHeader className="pb-3">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <CardTitle className="text-sm font-medium flex items-center gap-2 cursor-help">
                      <Globe className="w-4 h-4 text-green-500" />
                      Regional Activity
                    </CardTitle>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Recent stories in the selected time window by region</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                {insights.regionCoverage.slice(0, 2).map(({ region, count }) => (
                  <div key={region} className="flex justify-between text-xs">
                    <span data-testid={`region-${region}`}>{region}</span>
                    <span className="text-muted-foreground">{count}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      {hasFeature('news') && capabilities && (
        <FiltersBar 
          filters={filters}
          onFiltersChange={(newFilters) => {
            setFilters(newFilters);
            setAllItems([]); // Reset loaded items when filters change
            setNextCursor(undefined); // Reset cursor when filters change
          }}
          showPortalFilter={capabilities.filters.includes('portal')}
        />
      )}

      {/* Content */}
      <div className="space-y-4">
        {isLoading ? (
          // Loading skeletons
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="p-4 border rounded-lg space-y-3">
                <div className="flex justify-between">
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                  <Skeleton className="h-8 w-8 rounded" />
                </div>
                <Skeleton className="h-12 w-full" />
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-6 w-20" />
                  <Skeleton className="h-6 w-14" />
                </div>
              </div>
            ))}
          </div>
        ) : displayItems.length === 0 ? (
          // Empty state
          <EmptyState 
            type="no-results"
            onClearFilters={() => setFilters({ sort: 'new' })}
          />
        ) : (
          // News items
          <PlanGate 
            feature="news"
            fallback={
              <NewsPreviewComponent
                newsItems={displayItems.slice(0, 3).map(item => ({
                  id: item.id,
                  title: item.title,
                  summary: item.summary || '',
                  sourceName: item.sourceName || 'Unknown',
                  publishedAt: new Date(item.publishedAt),
                  topics: item.topics || [],
                  isBreaking: item.flags?.breaking || false
                }))}
                maxItems={3}
                onUpgrade={() => {
                  // Log telemetry for show more locked
                  fetch('/api/telemetry/intent', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({
                      user_id: user?.id,
                      plan: user?.plan,
                      feature: 'news_show_more_locked',
                      context: 'Global news feed upgrade click',
                      ts: new Date().toISOString()
                    })
                  }).catch(console.error);
                  
                  setUpsellVariant('news');
                  setShowUpsell(true);
                }}
              />
            }
          >
            <>
              <div className="grid gap-4" data-testid="news-items">
                {displayItems.map((item) => (
                  <NewsCard 
                    key={item.id}
                    item={item}
                    onReadMore={() => {
                      // Navigate to news item detail
                      window.location.href = `/news/${item.id}`;
                    }}
                  />
                ))}
              </div>

              {/* Load More */}
              {hasMore && (
                <div className="flex justify-center pt-6">
                  <Button 
                    variant="outline" 
                    onClick={loadMore}
                    disabled={loadingMore}
                    data-testid="button-load-more"
                  >
                    {loadingMore ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      'Load More Articles'
                    )}
                  </Button>
                </div>
              )}
            </>
          </PlanGate>
        )}
      </div>

      {/* Summary footer */}
      {displayItems.length > 0 && (
        <div className="text-center text-sm text-muted-foreground pt-6 border-t">
          Showing {displayItems.length} articles from {insights?.regionCoverage.length || 0} regions
          {hasMore && ' • More available'}
        </div>
      )}

      {/* Upsell Modal */}
      <UpsellModal
        isOpen={showUpsell}
        onClose={() => setShowUpsell(false)}
        variant={upsellVariant}
        currentPlan={user?.plan}
        onUpgrade={(planKey) => {
          console.log(`Upgrade to ${planKey} requested`);
          setShowUpsell(false);
        }}
      />
    </div>
  );
}