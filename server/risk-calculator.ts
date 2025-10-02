import type { Snapshot, NewsItem, ForumEvidence } from "@shared/schema";

// Normalization helpers
export function clamp(x: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, x));
}

// Map 0–100 "health" to 0–10 "risk" (inverse)
export function healthToRisk10(score0to100: number): number {
  const risk = (100 - clamp(score0to100, 0, 100)) / 10.0;
  return risk;
}

// Map a proportion (0–1) to risk 0–10
export function propToRisk10(p: number): number {
  return clamp(p, 0, 1) * 10;
}

// Bucket to label
export function riskLabel(r10: number): "Low" | "Medium" | "High" {
  if (r10 < 4) return "Low";
  if (r10 < 7) return "Medium";
  return "High";
}

export function confidenceLabel(c: number): "Low" | "Medium" | "High" {
  if (c >= 0.7) return "High";
  if (c >= 0.4) return "Medium";
  return "Low";
}

// Recency boost for news items (linear over 180 days)
function recencyBoost(publishedAt: Date): number {
  const now = new Date();
  const daysSince = Math.floor((now.getTime() - publishedAt.getTime()) / (1000 * 60 * 60 * 24));
  if (daysSince > 180) return 0;
  return 0.5 * (1 - daysSince / 180); // 0 to 0.5
}

interface RegulatoryRiskResult {
  score: number;
  newsRegScore: number;
  communityScamScore: number;
  newsItems: number;
  scamRate: number;
}

export function calculateRegulatoryRisk(
  newsItems: NewsItem[],
  forumEvidence: ForumEvidence[]
): RegulatoryRiskResult {
  const NEWS_DENOM = 6.0;
  
  // Filter regulatory/legal news items from last 180 days
  const now = new Date();
  const sixMonthsAgo = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
  
  const regulatoryTopics = ["regulation", "legal", "antitrust", "privacy", "data_breach"];
  const items = newsItems.filter(item => {
    const hasRegulatoryTopic = item.topics?.some(t => regulatoryTopics.includes(t)) || false;
    const publishedAt = new Date(item.publishedAt);
    return hasRegulatoryTopic && publishedAt >= sixMonthsAgo;
  });
  
  // Calculate weighted items
  const wItems = items.map(it => {
    const sourcesCount = it.clusterSize || 1;
    const weight = 1.0 
      + 0.5 * (sourcesCount >= 2 ? 1 : 0)
      + recencyBoost(new Date(it.publishedAt));
    return weight;
  });
  
  const sumW = wItems.reduce((acc, w) => acc + w, 0);
  const normNews = clamp(sumW / NEWS_DENOM, 0, 1);
  const newsRegScore = propToRisk10(normNews);
  
  // Community scam score
  const scamDrivers = ["scam_reports", "fraud", "impersonation"];
  const scamMentions = forumEvidence.filter(f => 
    f.drivers?.some(d => scamDrivers.some(sd => d.toLowerCase().includes(sd.toLowerCase())))
  ).length;
  const totalMentions = forumEvidence.length;
  const scamRate = totalMentions > 0 ? scamMentions / totalMentions : 0;
  const communityScamScore = propToRisk10(scamRate);
  
  // Combine
  const score = clamp(0.6 * newsRegScore + 0.4 * communityScamScore, 0, 10);
  
  return {
    score,
    newsRegScore,
    communityScamScore,
    newsItems: items.length,
    scamRate
  };
}

interface TechnicalRiskResult {
  score: number;
  dshiRisk: number;
  cwvRisk: number;
  pfosRisk: number;
  cwvPassRate: number;
}

export function calculateTechnicalRisk(snapshot: Snapshot): TechnicalRiskResult {
  // DSHI inverse
  const dshiScore = snapshot.dshi?.score || 50;
  const dshiRisk = healthToRisk10(dshiScore);
  
  // CWV fail component (use mobile pass rate as proxy)
  const cwvPassRate = snapshot.dshi?.components?.performance?.mobilePassRate 
    ? snapshot.dshi.components.performance.mobilePassRate / 100 // convert % to decimal
    : 0.5;
  const cwvRisk = propToRisk10(1 - clamp(cwvPassRate, 0, 1));
  
  // Combine DSHI side (70%)
  const techBase = clamp(0.7 * (0.7 * dshiRisk + 0.3 * cwvRisk), 0, 7);
  
  // PFOS inverse (30%)
  const pfosScore = snapshot.pfos?.score || 50;
  const pfosRisk = healthToRisk10(pfosScore) * 0.3;
  
  // Technical risk
  const score = clamp(techBase + pfosRisk, 0, 10);
  
  return {
    score,
    dshiRisk,
    cwvRisk,
    pfosRisk: pfosRisk / 0.3, // normalize back
    cwvPassRate
  };
}

interface MarketRiskResult {
  score: number;
  lqiComponentRisk: number;
  meiNegRisk: number;
  negDriverRate: number;
}

export function calculateMarketRisk(
  snapshot: Snapshot,
  forumEvidence: ForumEvidence[]
): MarketRiskResult {
  // LQI components
  const fresh = snapshot.lqi?.subs?.freshness?.medianDays 
    ? Math.max(0, 100 - snapshot.lqi.subs.freshness.medianDays * 2) // rough conversion
    : 50;
  const dup = snapshot.lqi?.subs?.duplication?.dupPercent 
    ? Math.max(0, 100 - snapshot.lqi.subs.duplication.dupPercent) // invert duplication %
    : 50;
  const comp = snapshot.lqi?.subs?.description?.charCountAvg 
    ? Math.min(100, snapshot.lqi.subs.description.charCountAvg / 5) // rough proxy
    : 50;
  
  const lqiComponentRisk = clamp(
    0.5 * healthToRisk10(fresh) +
    0.3 * healthToRisk10(dup) +
    0.2 * healthToRisk10(comp),
    0, 10
  );
  
  // MEI negative driver rate
  const negDrivers = ["pricing_fairness", "app_performance", "ad_intrusiveness", "outdated_listings", "duplicate_ads"];
  const negMentions = forumEvidence.filter(f => 
    f.sentiment === "negative" && f.drivers?.some(d => negDrivers.some(nd => d.toLowerCase().includes(nd.toLowerCase())))
  ).length;
  const allDrivers = forumEvidence.length;
  const negRate = allDrivers > 0 ? negMentions / allDrivers : 0;
  const meiNegRisk = propToRisk10(negRate);
  
  // Combine
  const score = clamp(0.6 * lqiComponentRisk + 0.4 * meiNegRisk, 0, 10);
  
  return {
    score,
    lqiComponentRisk,
    meiNegRisk,
    negDriverRate: negRate
  };
}

interface CompetitiveRiskResult {
  score: number;
  deltaRisk: number;
  rankRisk: number;
  gppiDelta: number;
  percentile: number;
}

export function calculateCompetitiveRisk(
  snapshot: Snapshot,
  cohortMedianGppi: number = 0
): CompetitiveRiskResult {
  // Delta vs cohort median
  const gppiScore = snapshot.gppi?.score || 50;
  const gppiDelta = gppiScore - cohortMedianGppi;
  
  // Map delta range [-30, +30] to risk 0–10
  function deltaToRisk(d: number): number {
    const clamped = clamp(-d, 0, 30);
    return (clamped / 30) * 10;
  }
  const deltaRisk = deltaToRisk(gppiDelta);
  
  // Rank-based risk: lower percentile → higher risk
  const pct = snapshot.gppi?.percentile || 50;
  const rankRisk = healthToRisk10(clamp(pct, 0, 100));
  
  const score = clamp(0.7 * deltaRisk + 0.3 * rankRisk, 0, 10);
  
  return {
    score,
    deltaRisk,
    rankRisk,
    gppiDelta,
    percentile: pct
  };
}

interface OverallRiskResult {
  score: number;
  label: "Low" | "Medium" | "High";
}

export function calculateOverallRisk(
  regulatoryRisk: number,
  technicalRisk: number,
  marketRisk: number,
  competitiveRisk: number
): OverallRiskResult {
  const score = clamp(
    0.25 * regulatoryRisk +
    0.25 * technicalRisk +
    0.25 * marketRisk +
    0.25 * competitiveRisk,
    0, 10
  );
  
  return {
    score,
    label: riskLabel(score)
  };
}

interface ConfidenceResult {
  score: number;
  label: "Low" | "Medium" | "High";
  newsCoverage: number;
  forumCoverage: number;
  cohortStrength: number;
  recency: number;
}

export function calculateConfidence(
  newsItems: NewsItem[],
  forumEvidence: ForumEvidence[],
  cohortSize: number,
  daysSinceLastSnapshot: number
): ConfidenceResult {
  // Filter to last 180 days
  const now = new Date();
  const sixMonthsAgo = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
  
  const recentNews = newsItems.filter(n => new Date(n.publishedAt) >= sixMonthsAgo);
  const recentForums = forumEvidence; // already filtered in main logic
  
  // Count unique sources (using sourceName as proxy)
  const uniqueSources = new Set(recentNews.map(n => n.sourceName)).size;
  const newsCoverage = clamp(uniqueSources / 5, 0, 1);
  
  const forumCoverage = clamp(recentForums.length / 10, 0, 1);
  const cohortStrength = clamp(cohortSize / 20, 0, 1);
  const recency = clamp(daysSinceLastSnapshot <= 30 ? 1 : 30 / daysSinceLastSnapshot, 0, 1);
  
  const score = clamp(
    0.35 * newsCoverage +
    0.25 * forumCoverage +
    0.20 * cohortStrength +
    0.20 * recency,
    0, 1
  );
  
  return {
    score,
    label: confidenceLabel(score),
    newsCoverage,
    forumCoverage,
    cohortStrength,
    recency
  };
}

export function calculatePortfolioValue(
  gppiPercentile: number,
  cohortMedianValue: number = 100000000 // $100M default
): { estimate: number; method: string } {
  // Proxy: scale from cohort median based on percentile
  const multiplier = (gppiPercentile / 100) + 0.5; // 0.5x to 1.5x
  return {
    estimate: cohortMedianValue * multiplier,
    method: "Proxy calculated from cohort medians and GPPI percentile"
  };
}

export function calculateValuationMultiple(
  gppiPercentile: number,
  cohortMedianMultiple: number = 3.5 // 3.5x default
): { estimate: number; method: string } {
  // Adjust multiple based on percentile
  const adjustment = (gppiPercentile - 50) / 200;
  return {
    estimate: cohortMedianMultiple * (1 + adjustment),
    method: "Proxy calculated from cohort medians and GPPI percentile"
  };
}
