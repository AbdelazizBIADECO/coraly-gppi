import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { NewsCard, FiltersBar, EmptyState, NewsFilters } from "@/components/news";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { RefreshCw, ArrowUpRight } from "lucide-react";
import { NewsItem } from "@shared/schema";
import { PlanGate, NewsPreviewComponent } from "@/components/paywall";
import { useSession } from "@/contexts/SessionContext";
import type { NewsPreviewItem } from "@/components/paywall";

interface PortalNewsResponse {
  items: NewsItem[];
  nextCursor?: string;
}

export default function PortalNewsPage() {
  const [match, params] = useRoute("/explorer/:portalId/news");
  const [filters, setFilters] = useState<NewsFilters>({ sort: 'new' });
  const [loadingMore, setLoadingMore] = useState(false);
  const [allItems, setAllItems] = useState<NewsItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | undefined>(undefined);
  const [showUpsell, setShowUpsell] = useState(false);
  const { hasFeature } = useSession();

  const portalId = params?.portalId || '';

  // Get portal name for display
  const getPortalName = (portalId: string) => {
    const names = {
      'portal-1': 'Property Finder',
      'portal-2': 'Bayut', 
      'portal-3': 'OLX'
    };
    return names[portalId as keyof typeof names] || portalId;
  };

  const buildQueryParams = (filters: NewsFilters) => {
    const params = new URLSearchParams();
    params.set('portal_id', portalId);
    
    if (filters.topics?.length) params.set('topics', filters.topics.join(','));
    if (filters.regions?.length) params.set('regions', filters.regions.join(','));
    if (filters.countries?.length) params.set('countries', filters.countries.join(','));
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
    queryKey: ['/api/news', portalId, filters],
    queryFn: async () => {
      const response = await fetch(`/api/news?${buildQueryParams(filters)}`);
      if (!response.ok) {
        throw new Error('Failed to fetch news');
      }
      const result = await response.json() as PortalNewsResponse;
      setNextCursor(result.nextCursor);
      return result;
    },
    enabled: !!portalId
  });

  const loadMore = async () => {
    if (!nextCursor || loadingMore) return;
    
    setLoadingMore(true);
    try {
      const params = buildQueryParams(filters);
      const response = await fetch(`/api/news?${params}&cursor=${nextCursor}`);
      if (response.ok) {
        const newData: PortalNewsResponse = await response.json();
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

  if (!match) return null;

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
    <div className="container mx-auto p-6 space-y-6" data-testid="portal-news-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground" data-testid="page-title">
            {getPortalName(portalId)} News
          </h1>
          <p className="text-muted-foreground">
            Latest news and updates about {getPortalName(portalId)}
          </p>
        </div>
        
        <div className="flex gap-2">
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
          <Button 
            variant="outline" 
            size="sm" 
            asChild
            data-testid="button-global-news"
          >
            <a href="/news/global">
              <ArrowUpRight className="w-4 h-4 mr-2" />
              Global News
            </a>
          </Button>
        </div>
      </div>

      {/* Filters */}
      <FiltersBar 
        filters={filters}
        onFiltersChange={(newFilters) => {
          setFilters(newFilters);
          setAllItems([]); // Reset loaded items when filters change
          setNextCursor(undefined); // Reset cursor when filters change
        }}
        showPortalFilter={false}
      />

      {/* Content */}
      <div className="space-y-4">
        {isLoading ? (
          // Loading skeletons
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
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
                maxItems={2}
                onUpgrade={() => setShowUpsell(true)}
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
                      'Load More'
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
          Showing {displayItems.length} articles
          {hasMore && ' • More available'}
        </div>
      )}
    </div>
  );
}