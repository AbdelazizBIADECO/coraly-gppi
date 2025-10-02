export type EvidenceItem = {
  source: string;
  claim: string;
  snippet: string;
  confidence: "low" | "medium" | "high";
};

export type AreaStat = { area: string; listings?: number; impressions?: number };

export type TamModel = {
  agenciesTotal?: number;
  adoptionPct?: number;   // %
  pfSharePct?: number;    // %
  arpuRange?: [number, number]; // min,max in USD
};

export type Peer = { name: string; traffic?: number | null; proxyArpu?: number | null; notes?: string | null };

export type TechStackBrief = {
  frontend?: string;
  backend?: string;
  infra?: string;
  aiMlUsage?: string[];
};

export type PerformanceBrief = {
  androidInstalls?: string | number;
  webVisitsMonthly?: number;
  pagesPerVisit?: number;
  bounceRate?: number;   // 0–1
  lastObserved?: string; // ISO
};