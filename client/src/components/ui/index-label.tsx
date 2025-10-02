import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface IndexLabelProps {
  type: 'lqi' | 'mei' | 'dshi' | 'pfos' | 'tsqi' | 'gppi';
  size?: 'sm' | 'md' | 'lg';
  showTooltip?: boolean;
}

const INDEX_CONFIG = {
  lqi: {
    label: 'Listing Quality',
    acronym: 'LQI',
    tooltip: 'How complete, fresh, and media-rich your listings are.'
  },
  mei: {
    label: 'Market Experience',
    acronym: 'MEI',
    tooltip: 'How consumers, agents, and employees feel about your portal.'
  },
  dshi: {
    label: 'Discoverability',
    acronym: 'DSHI',
    tooltip: 'Your SEO visibility, crawl health, structured data, and ease of being found.'
  },
  pfos: {
    label: 'Product & Features',
    acronym: 'PFOS',
    tooltip: 'How strong your portal\'s features are for users and monetization.'
  },
  tsqi: {
    label: 'Technology & Performance',
    acronym: 'TSQI',
    tooltip: 'Your platform\'s speed, security, and engineering maturity.'
  },
  gppi: {
    label: 'Global Portal Performance',
    acronym: 'GPPI',
    tooltip: 'Overall performance composite score across all indices.'
  }
} as const;

export function IndexLabel({ type, size = 'md', showTooltip = true }: IndexLabelProps) {
  const config = INDEX_CONFIG[type];
  
  const sizeClasses = {
    sm: { label: 'text-sm', acronym: 'text-xs' },
    md: { label: 'text-base', acronym: 'text-sm' },
    lg: { label: 'text-lg', acronym: 'text-base' }
  };
  
  const content = (
    <div className="flex flex-col" data-testid={`index-label-${type}`}>
      <span className={`font-medium ${sizeClasses[size].label}`}>
        {config.label}
      </span>
      <span className={`text-muted-foreground ${sizeClasses[size].acronym}`}>
        ({config.acronym})
      </span>
    </div>
  );

  if (showTooltip) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="cursor-help">
            {content}
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p className="max-w-xs">{config.tooltip}</p>
        </TooltipContent>
      </Tooltip>
    );
  }

  return content;
}
