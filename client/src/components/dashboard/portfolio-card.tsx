import { Portal, Brand } from "@shared/schema";
import { cn } from "@/lib/utils";

interface PortfolioCardProps {
  brand: Brand;
  portals: Portal[];
  scores?: {
    lqi: number;
    mei: number;
    dshi: number;
    pfos: number;
  };
  className?: string;
}

function MiniGauge({ score, size = 32 }: { score: number; size?: number }) {
  const getColor = (score: number) => {
    if (score >= 80) return "#2EB67D";
    if (score >= 50) return "#F5A524";
    return "#E5484D";
  };

  const radius = (size - 3) / 2;
  const circumference = radius * 2 * Math.PI;
  const percentage = Math.min(score / 100, 1);
  const strokeDasharray = `${percentage * circumference} ${circumference}`;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="hsl(var(--muted))"
          strokeWidth="3"
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={getColor(score)}
          strokeWidth="3"
          strokeDasharray={strokeDasharray}
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-medium">{Math.round(score)}</span>
      </div>
    </div>
  );
}

export default function PortfolioCard({
  brand,
  portals,
  scores = { lqi: 0, mei: 0, dshi: 0, pfos: 0 },
  className
}: PortfolioCardProps) {
  const primaryPortal = portals?.[0];
  const countryFlag = primaryPortal?.countryCode === "AE" ? "🇦🇪" : "🏳️";

  return (
    <div 
      className={cn(
        "flex items-center justify-between p-4 bg-muted/50 rounded-lg card-hover", 
        className
      )}
      data-testid={`portfolio-card-${brand?.name?.toLowerCase()?.replace(/\s+/g, '-') || 'unknown'}`}
    >
      <div className="flex items-center gap-3">
        <div 
          className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm"
          style={{ backgroundColor: brand?.name?.includes("Property") ? "#3B82F6" : "#10B981" }}
        >
          {brand?.name?.charAt(0) || '?'}
        </div>
        <div>
          <h4 className="font-medium text-foreground" data-testid="portfolio-brand-name">
            {brand?.name || 'Unknown Brand'}
          </h4>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="text-lg">{countryFlag}</span>
            <span>{primaryPortal?.countryCode || "Unknown"}</span>
            <span>•</span>
            <span data-testid="portfolio-domain-count">
              {(portals || []).reduce((total, portal) => total + portal.domains.length, 0)} domains
            </span>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-3">
        <div className="text-center">
          <MiniGauge score={scores.lqi} />
          <span className="text-xs text-muted-foreground mt-1 block">LQI</span>
        </div>
        <div className="text-center">
          <MiniGauge score={scores.mei} />
          <span className="text-xs text-muted-foreground mt-1 block">MEI</span>
        </div>
        <div className="text-center">
          <MiniGauge score={scores.dshi} />
          <span className="text-xs text-muted-foreground mt-1 block">DSHI</span>
        </div>
        <div className="text-center">
          <MiniGauge score={scores.pfos} />
          <span className="text-xs text-muted-foreground mt-1 block">PFOS</span>
        </div>
      </div>
    </div>
  );
}
