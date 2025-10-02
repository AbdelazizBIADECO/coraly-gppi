import { Brand, Portal, Snapshot, ActionItem, MarketplaceProfile, RiskAssessment } from "@shared/schema";

export const mockBrands: Brand[] = [
  {
    id: "brand-1",
    name: "Property Finder Group",
    logoUrl: "https://via.placeholder.com/40x40/3B82F6/FFFFFF?text=PF",
    description: "Leading real estate platform in the Middle East",
    founded: 2005,
    headquarters: "Dubai, UAE"
  },
  {
    id: "brand-2", 
    name: "Bayut Group",
    logoUrl: "https://via.placeholder.com/40x40/10B981/FFFFFF?text=B",
    description: "Premier property portal in UAE",
    founded: 2008,
    headquarters: "Dubai, UAE"
  },
  {
    id: "brand-3",
    name: "Dubizzle Group",
    logoUrl: "https://via.placeholder.com/40x40/F59E0B/FFFFFF?text=D",
    description: "Leading classifieds platform in MENA",
    founded: 2005,
    headquarters: "Dubai, UAE"
  }
];

export const mockPortals: Portal[] = [
  {
    id: "portal-1",
    brandId: "brand-1",
    name: "Property Finder UAE",
    domains: ["propertyfinder.ae", "propertyfinder.com"],
    countryCode: "AE",
    logoUrl: "https://via.placeholder.com/40x40/3B82F6/FFFFFF?text=PF",
    assets: { faviconUrl: "", logoUrl: "https://via.placeholder.com/40x40/3B82F6/FFFFFF?text=PF" }
  },
  {
    id: "portal-2",
    brandId: "brand-2",
    name: "Bayut UAE", 
    domains: ["bayut.com", "bayut.ae"],
    countryCode: "AE",
    logoUrl: "https://via.placeholder.com/40x40/10B981/FFFFFF?text=B",
    assets: { faviconUrl: "", logoUrl: "https://via.placeholder.com/40x40/10B981/FFFFFF?text=B" }
  },
  {
    id: "portal-3",
    brandId: "brand-3",
    name: "Dubizzle UAE",
    domains: ["dubizzle.com", "dubizzle.ae"],
    countryCode: "AE",
    logoUrl: "https://via.placeholder.com/40x40/F59E0B/FFFFFF?text=D",
    assets: { faviconUrl: "", logoUrl: "https://via.placeholder.com/40x40/F59E0B/FFFFFF?text=D" }
  }
];

export const generateTrendData = (score: number, trend: number, points: number = 30): number[] => {
  const baseValue = score - trend;
  return Array.from({ length: points }, (_, i) => {
    const progress = i / (points - 1);
    const noise = (Math.random() - 0.5) * 2;
    return Math.max(0, Math.min(100, baseValue + (trend * progress) + noise));
  });
};

export const getScoreColor = (score: number): string => {
  if (score >= 80) return "text-green-600";
  if (score >= 50) return "text-yellow-600";
  return "text-red-600";
};

export const getScoreBgColor = (score: number): string => {
  if (score >= 80) return "bg-green-500";
  if (score >= 50) return "bg-yellow-500";
  return "bg-red-500";
};

export const getScoreLabel = (score: number): string => {
  if (score >= 80) return "Excellent";
  if (score >= 65) return "Good";
  if (score >= 50) return "Fair";
  return "Poor";
};

export const formatNumber = (num: number): string => {
  if (num >= 1000000000) {
    return `${(num / 1000000000).toFixed(1)}B`;
  }
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

export const formatPercentage = (value: number, decimals: number = 1): string => {
  return `${value.toFixed(decimals)}%`;
};

// Country flags mapping
export const countryFlags: Record<string, string> = {
  'AE': '🇦🇪',
  'SA': '🇸🇦',
  'QA': '🇶🇦',
  'BH': '🇧🇭',
  'KW': '🇰🇼',
  'OM': '🇴🇲',
  'EG': '🇪🇬',
  'JO': '🇯🇴',
  'LB': '🇱🇧',
  'MA': '🇲🇦'
};

export const mockHeatmapData = [
  { label: "Dubai Marina", value: 93, country: "🇦🇪" },
  { label: "UAE National", value: 92, country: "🇦🇪" },
  { label: "JLT", value: 88, country: "🇦🇪" },
  { label: "Qatar Central", value: 87, country: "🇶🇦" },
  { label: "Abu Dhabi", value: 85, country: "🇦🇪" },
  { label: "Sharjah", value: 76, country: "🇦🇪" },
  { label: "Bahrain", value: 73, country: "🇧🇭" },
  { label: "Riyadh", value: 71, country: "🇸🇦" },
  { label: "KSA Central", value: 68, country: "🇸🇦" },
  { label: "Jeddah", value: 65, country: "🇸🇦" },
  { label: "Cairo", value: 52, country: "🇪🇬" },
  { label: "Alexandria", value: 41, country: "🇪🇬" },
  { label: "Egypt North", value: 45, country: "🇪🇬" },
  { label: "Kuwait City", value: 78, country: "🇰🇼" },
  { label: "Oman", value: 71, country: "🇴🇲" }
];

// Mock evidence data for evidence drawer
export const mockEvidenceData = {
  screenshots: [
    "https://images.unsplash.com/photo-1516455590571-18256e5bb9ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250",
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200"
  ],
  codeSnippets: [
    `{
  "listing_id": "PF123456",
  "images_count": 3,
  "has_3d_tour": false,
  "description_length": 847,
  "last_updated": "2024-01-15"
}`,
    `<!-- Missing alt text example -->
<img src="property-image.jpg" />
<!-- Should be: -->
<img src="property-image.jpg" alt="Luxury 2BR apartment in Dubai Marina" />`
  ],
  reviewExcerpts: [
    { text: "Missing virtual tour makes it hard to get a feel for the space", source: "User Review", rating: 2 },
    { text: "Would like to see more photos and maybe a 3D walkthrough", source: "App Store" },
    { text: "Great listings but some have very few images", source: "User Feedback" }
  ],
  sourceLinks: [
    { label: "View in PageSpeed Insights", url: "https://pagespeed.web.dev/" },
    { label: "Check on Web.dev", url: "https://web.dev/" },
    { label: "Original Listing URL", url: "#" },
    { label: "Accessibility Report", url: "#" }
  ]
};
