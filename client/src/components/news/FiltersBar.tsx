import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, Filter } from "lucide-react";
import { cn } from "@/lib/utils";

export interface NewsFilters {
  topics?: string[];
  regions?: string[];
  countries?: string[];
  portals?: string[];
  sort?: 'top' | 'new';
  since?: string;
}

interface FiltersBarProps {
  filters: NewsFilters;
  onFiltersChange: (filters: NewsFilters) => void;
  showPortalFilter?: boolean;
  className?: string;
}

const TOPIC_OPTIONS = [
  'legal', 'regulation', 'product', 'funding', 'earnings', 'expansion', 
  'partnership', 'ai', 'innovation', 'competition', 'industry', 'm&a', 'compliance'
];

const REGION_OPTIONS = [
  'GLOBAL', 'MENA', 'EMEA', 'APAC', 'LATAM', 'NA'
];

const COUNTRY_OPTIONS = [
  'AE', 'GB', 'US', 'DE', 'FR', 'ES', 'IT', 'BR', 'AR', 'CO', 'SG', 'AU'
];

const PORTAL_OPTIONS = [
  { id: 'portal-1', name: 'Property Finder' },
  { id: 'portal-2', name: 'Bayut' },
  { id: 'portal-3', name: 'OLX' }
];

const SINCE_OPTIONS = [
  { value: '1d', label: 'Last 24 hours' },
  { value: '3d', label: 'Last 3 days' },
  { value: '7d', label: 'Last week' },
  { value: '30d', label: 'Last month' },
  { value: '90d', label: 'Last 3 months' }
];

export default function FiltersBar({ 
  filters, 
  onFiltersChange, 
  showPortalFilter = false,
  className 
}: FiltersBarProps) {
  const hasActiveFilters = Object.values(filters).some(value => 
    Array.isArray(value) ? value.length > 0 : value
  );

  const addFilter = (type: keyof NewsFilters, value: string) => {
    const currentValues = filters[type] as string[] || [];
    if (!currentValues.includes(value)) {
      onFiltersChange({
        ...filters,
        [type]: [...currentValues, value]
      });
    }
  };

  const removeFilter = (type: keyof NewsFilters, value: string) => {
    const currentValues = filters[type] as string[] || [];
    onFiltersChange({
      ...filters,
      [type]: currentValues.filter(v => v !== value)
    });
  };

  const clearAllFilters = () => {
    onFiltersChange({
      sort: filters.sort || 'new'
    });
  };

  const getSinceDate = (since: string) => {
    const now = new Date();
    const days = parseInt(since.replace('d', ''));
    const date = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    return date.toISOString().split('T')[0];
  };

  const getSinceKey = (isoDate?: string) => {
    if (!isoDate) return '';
    const date = new Date(isoDate);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    // Find the closest matching option
    if (diffDays <= 1) return '1d';
    if (diffDays <= 3) return '3d';
    if (diffDays <= 7) return '7d';
    if (diffDays <= 30) return '30d';
    if (diffDays <= 90) return '90d';
    return '';
  };

  return (
    <div className={cn("space-y-4", className)}>
      {/* Filter Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium">Filters:</span>
        </div>

        {/* Sort */}
        <Select
          value={filters.sort || 'new'}
          onValueChange={(value) => onFiltersChange({ ...filters, sort: value as 'top' | 'new' })}
        >
          <SelectTrigger className="w-32" data-testid="select-sort">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="new">Latest</SelectItem>
            <SelectItem value="top">Top Stories</SelectItem>
          </SelectContent>
        </Select>

        {/* Time Range */}
        <Select
          value={getSinceKey(filters.since) || undefined}
          onValueChange={(value) => onFiltersChange({ 
            ...filters, 
            since: value ? getSinceDate(value) : undefined 
          })}
        >
          <SelectTrigger className="w-40" data-testid="select-since">
            <SelectValue placeholder="All time" />
          </SelectTrigger>
          <SelectContent>
            {SINCE_OPTIONS.map(option => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Topics */}
        <Select onValueChange={(value) => addFilter('topics', value)}>
          <SelectTrigger className="w-36" data-testid="select-topics">
            <SelectValue placeholder="Add topic" />
          </SelectTrigger>
          <SelectContent>
            {TOPIC_OPTIONS.map(topic => (
              <SelectItem key={topic} value={topic}>
                {topic.charAt(0).toUpperCase() + topic.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Regions */}
        <Select onValueChange={(value) => addFilter('regions', value)}>
          <SelectTrigger className="w-36" data-testid="select-regions">
            <SelectValue placeholder="Add region" />
          </SelectTrigger>
          <SelectContent>
            {REGION_OPTIONS.map(region => (
              <SelectItem key={region} value={region}>
                {region}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Countries */}
        <Select onValueChange={(value) => addFilter('countries', value)}>
          <SelectTrigger className="w-36" data-testid="select-countries">
            <SelectValue placeholder="Add country" />
          </SelectTrigger>
          <SelectContent>
            {COUNTRY_OPTIONS.map(country => (
              <SelectItem key={country} value={country}>
                {country}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Portals (for global view only) */}
        {showPortalFilter && (
          <Select onValueChange={(value) => addFilter('portals', value)}>
            <SelectTrigger className="w-40" data-testid="select-portals">
              <SelectValue placeholder="Add portal" />
            </SelectTrigger>
            <SelectContent>
              {PORTAL_OPTIONS.map(portal => (
                <SelectItem key={portal.id} value={portal.id}>
                  {portal.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {/* Clear All */}
        {hasActiveFilters && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={clearAllFilters}
            data-testid="button-clear-filters"
          >
            Clear All
          </Button>
        )}
      </div>

      {/* Active Filters */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Active filters:</span>
          
          {/* Topics */}
          {filters.topics?.map(topic => (
            <Badge key={topic} variant="secondary" className="text-xs" data-testid={`filter-topic-${topic}`}>
              {topic}
              <Button
                variant="ghost"
                size="sm"
                className="ml-1 h-auto p-0 text-muted-foreground hover:text-foreground"
                onClick={() => removeFilter('topics', topic)}
                data-testid={`remove-topic-${topic}`}
              >
                <X className="w-3 h-3" />
              </Button>
            </Badge>
          ))}

          {/* Regions */}
          {filters.regions?.map(region => (
            <Badge key={region} variant="secondary" className="text-xs" data-testid={`filter-region-${region}`}>
              {region}
              <Button
                variant="ghost"
                size="sm"
                className="ml-1 h-auto p-0 text-muted-foreground hover:text-foreground"
                onClick={() => removeFilter('regions', region)}
                data-testid={`remove-region-${region}`}
              >
                <X className="w-3 h-3" />
              </Button>
            </Badge>
          ))}

          {/* Countries */}
          {filters.countries?.map(country => (
            <Badge key={country} variant="secondary" className="text-xs" data-testid={`filter-country-${country}`}>
              {country}
              <Button
                variant="ghost"
                size="sm"
                className="ml-1 h-auto p-0 text-muted-foreground hover:text-foreground"
                onClick={() => removeFilter('countries', country)}
                data-testid={`remove-country-${country}`}
              >
                <X className="w-3 h-3" />
              </Button>
            </Badge>
          ))}

          {/* Portals */}
          {filters.portals?.map(portalId => {
            const portal = PORTAL_OPTIONS.find(p => p.id === portalId);
            return (
              <Badge key={portalId} variant="secondary" className="text-xs" data-testid={`filter-portal-${portalId}`}>
                {portal?.name || portalId}
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-1 h-auto p-0 text-muted-foreground hover:text-foreground"
                  onClick={() => removeFilter('portals', portalId)}
                  data-testid={`remove-portal-${portalId}`}
                >
                  <X className="w-3 h-3" />
                </Button>
              </Badge>
            );
          })}
        </div>
      )}
    </div>
  );
}