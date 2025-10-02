import type { PlanKey } from "./schema";

export interface PlanFeatures {
  news: boolean;
  compare: boolean;
  evidence: boolean;
  cohortScope: 'country_only' | 'limited' | 'country_region' | 'all';
  refreshCadence: 'none' | 'monthly' | 'weekly' | 'daily';
  maxCompetitors: number;
  apiEnabled: boolean;
  exportsEnabled: boolean;
}

export interface PlanMetadata {
  name: string;
  description: string;
  price: string;
  features: PlanFeatures;
  limits: {
    newsItemsLimit?: number;
    apiCallsPerDay?: number | 'unlimited';
  };
}

export const PLAN_CONFIG: Record<PlanKey, PlanMetadata> = {
  free: {
    name: "Free",
    description: "Own portal only, limited insights",
    price: "Free",
    features: {
      news: false,
      compare: false,
      evidence: false,
      cohortScope: 'country_only',
      refreshCadence: 'none',
      maxCompetitors: 0,
      apiEnabled: false,
      exportsEnabled: false,
    },
    limits: {
      newsItemsLimit: 3,
      apiCallsPerDay: 0,
    },
  },
  pro_single: {
    name: "Pro Single",
    description: "Own portal + 2 competitors, weekly refresh",
    price: "$12,000+/year",
    features: {
      news: true,
      compare: true,
      evidence: false,
      cohortScope: 'country_only',
      refreshCadence: 'weekly',
      maxCompetitors: 2,
      apiEnabled: true,
      exportsEnabled: false,
    },
    limits: {
      newsItemsLimit: undefined,
      apiCallsPerDay: 10,
    },
  },
  pro_country: {
    name: "Pro Country",
    description: "+5 competitors, daily refresh, evidence insights",
    price: "$30,000-$60,000/year",
    features: {
      news: true,
      compare: true,
      evidence: true,
      cohortScope: 'country_region',
      refreshCadence: 'daily',
      maxCompetitors: 5,
      apiEnabled: true,
      exportsEnabled: true,
    },
    limits: {
      newsItemsLimit: undefined,
      apiCallsPerDay: 50,
    },
  },
  regional_global: {
    name: "Regional/Global Enterprise",
    description: "+10 competitors, real-time refresh, white-label exports",
    price: "$75,000-$150,000+/year",
    features: {
      news: true,
      compare: true,
      evidence: true,
      cohortScope: 'all',
      refreshCadence: 'daily',
      maxCompetitors: 10,
      apiEnabled: true,
      exportsEnabled: true,
    },
    limits: {
      newsItemsLimit: undefined,
      apiCallsPerDay: 'unlimited',
    },
  },
};

export function getPlanFeatures(plan: PlanKey): PlanFeatures {
  return PLAN_CONFIG[plan].features;
}

export function getPlanMetadata(plan: PlanKey): PlanMetadata {
  return PLAN_CONFIG[plan];
}

export function canUpgradePlan(currentPlan: PlanKey, targetPlan: PlanKey): boolean {
  const planOrder: PlanKey[] = ['free', 'pro_single', 'pro_country', 'regional_global'];
  const currentIndex = planOrder.indexOf(currentPlan);
  const targetIndex = planOrder.indexOf(targetPlan);
  return targetIndex > currentIndex;
}
