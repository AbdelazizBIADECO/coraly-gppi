import {
  type User,
  type InsertUser,
  type Brand,
  type InsertBrand,
  type Portal,
  type InsertPortal,
  type Portfolio,
  type InsertPortfolio,
  type Snapshot,
  type InsertSnapshot,
  type MarketplaceProfile,
  type InsertMarketplaceProfile,
  type RiskAssessment,
  type InsertRiskAssessment,
  type ActionItem,
  type InsertActionItem,
  type Evidence,
  type InsertEvidence,
  type NewsItem,
  type InsertNewsItem,
  type Plan,
  type InsertPlan,
  type BillingEvent,
  type InsertBillingEvent,
  type TelemetryEvent,
  type InsertTelemetryEvent,
  type ForumEvidence,
  type InsertForumEvidence,
  type PlanKey,
} from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcrypt";
import { getPlanFeatures } from "@shared/planConfig";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  verifyUserCredentials(
    username: string,
    password: string,
  ): Promise<User | null>;

  // Brands
  getBrand(id: string): Promise<Brand | undefined>;
  getAllBrands(): Promise<Brand[]>;
  createBrand(brand: InsertBrand): Promise<Brand>;

  // Portals
  getPortal(id: string): Promise<Portal | undefined>;
  getAllPortals(): Promise<Portal[]>;
  getPortalsByBrand(brandId: string): Promise<Portal[]>;
  createPortal(portal: InsertPortal): Promise<Portal>;

  // Portfolios
  getPortfolio(id: string): Promise<Portfolio | undefined>;
  getPortfoliosByUser(userId: string): Promise<Portfolio[]>;
  createPortfolio(portfolio: InsertPortfolio): Promise<Portfolio>;

  // Snapshots
  getSnapshot(id: string): Promise<Snapshot | undefined>;
  getLatestSnapshotByPortal(portalId: string): Promise<Snapshot | undefined>;
  getSnapshotsByPortal(portalId: string): Promise<Snapshot[]>;
  getAllSnapshots(): Promise<Snapshot[]>;
  createSnapshot(snapshot: InsertSnapshot): Promise<Snapshot>;

  // Marketplace Profiles
  getMarketplaceProfile(
    portalId: string,
  ): Promise<MarketplaceProfile | undefined>;
  createMarketplaceProfile(
    profile: InsertMarketplaceProfile,
  ): Promise<MarketplaceProfile>;

  // Risk Assessments
  getRiskAssessment(portalId: string): Promise<RiskAssessment | undefined>;
  createRiskAssessment(
    assessment: InsertRiskAssessment,
  ): Promise<RiskAssessment>;

  // Action Items
  getActionItem(id: string): Promise<ActionItem | undefined>;
  getActionItemsByPortal(portalId: string): Promise<ActionItem[]>;
  createActionItem(actionItem: InsertActionItem): Promise<ActionItem>;
  updateActionItemStatus(
    id: string,
    status: string,
  ): Promise<ActionItem | undefined>;

  // Evidence
  getEvidenceByClaimKey(claimKey: string): Promise<Evidence | undefined>;
  listEvidenceByPortal(portalId: string): Promise<Evidence[]>;
  getAllEvidences(): Promise<Evidence[]>;
  upsertEvidence(evidence: InsertEvidence): Promise<Evidence>;
  coverageForKeys(
    keys: string[],
  ): Promise<{ total: number; evidenced: number; missingKeys: string[] }>;

  // News
  getNewsItem(id: string): Promise<NewsItem | undefined>;
  getNewsForPortal(
    portalId: string,
    filters?: NewsFilters,
  ): Promise<{ items: NewsItem[]; nextCursor?: string }>;
  getGlobalNews(
    filters?: GlobalNewsFilters,
  ): Promise<{ items: NewsItem[]; nextCursor?: string }>;
  createNewsItem(newsItem: InsertNewsItem): Promise<NewsItem>;

  // Plans & Billing
  getPlan(planKey: PlanKey): Promise<Plan | undefined>;
  getAllPlans(): Promise<Plan[]>;
  createPlan(plan: InsertPlan): Promise<Plan>;
  updateUserPlan(
    userId: string,
    planKey: PlanKey,
    features?: any,
  ): Promise<User | undefined>;
  getUserWithFeatures(userId: string): Promise<User | undefined>;

  // Billing Events
  createBillingEvent(event: InsertBillingEvent): Promise<BillingEvent>;
  getBillingEventsByUser(userId: string): Promise<BillingEvent[]>;

  // Telemetry
  createTelemetryEvent(event: InsertTelemetryEvent): Promise<TelemetryEvent>;
  getTelemetryEventsByUser(
    userId: string,
    limit?: number,
  ): Promise<TelemetryEvent[]>;

  // Forum Evidence
  getForumEvidence(
    portalId: string,
    country?: string,
    limit?: number,
  ): Promise<ForumEvidence[]>;
  getForumDrivers(
    portalId: string,
    window?: string,
  ): Promise<{
    positive: { driver: string; count: number }[];
    negative: { driver: string; count: number }[];
  }>;
  createForumEvidence(evidence: InsertForumEvidence): Promise<ForumEvidence>;
}

export interface NewsFilters {
  topics?: string[];
  regions?: string[];
  countries?: string[];
  sort?: "top" | "new";
  cursor?: string;
  limit?: number;
  since?: string;
}

export interface GlobalNewsFilters {
  regions?: string[];
  countries?: string[];
  portals?: string[];
  topics?: string[];
  sort?: "top" | "new";
  cursor?: string;
  limit?: number;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private brands: Map<string, Brand>;
  private portals: Map<string, Portal>;
  private portfolios: Map<string, Portfolio>;
  private snapshots: Map<string, Snapshot>;
  private marketplaceProfiles: Map<string, MarketplaceProfile>;
  private riskAssessments: Map<string, RiskAssessment>;
  private actionItems: Map<string, ActionItem>;
  private evidences: Map<string, Evidence>;
  private newsItems: Map<string, NewsItem>;
  private plans: Map<string, Plan>;
  private billingEvents: Map<string, BillingEvent>;
  private telemetryEvents: Map<string, TelemetryEvent>;
  private forumEvidences: Map<string, ForumEvidence>;

  constructor() {
    this.users = new Map();
    this.brands = new Map();
    this.portals = new Map();
    this.portfolios = new Map();
    this.snapshots = new Map();
    this.marketplaceProfiles = new Map();
    this.riskAssessments = new Map();
    this.actionItems = new Map();
    this.evidences = new Map();
    this.newsItems = new Map();
    this.plans = new Map();
    this.billingEvents = new Map();
    this.telemetryEvents = new Map();
    this.forumEvidences = new Map();
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Create sample brands
    const propertyFinderBrand: Brand = {
      id: "brand-1",
      name: "Property Finder Group",
      logoUrl: "https://via.placeholder.com/40x40/3B82F6/FFFFFF?text=PF",
      description: "Leading real estate platform in the Middle East",
      founded: 2005,
      headquarters: "Dubai, UAE",
    };

    const bayutBrand: Brand = {
      id: "brand-2",
      name: "Bayut Group",
      logoUrl: "https://via.placeholder.com/40x40/10B981/FFFFFF?text=B",
      description: "Premier property portal in UAE",
      founded: 2008,
      headquarters: "Dubai, UAE",
    };

    const olxBrasilBrand: Brand = {
      id: "brand-3",
      name: "OLX Brasil (Grupo OLX)",
      logoUrl: "https://via.placeholder.com/40x40/FF6B35/FFFFFF?text=OLX",
      description: "Leading online classifieds marketplace in Brazil",
      founded: 2010,
      headquarters: "Rio de Janeiro, Brazil",
    };

    this.brands.set(propertyFinderBrand.id, propertyFinderBrand);
    this.brands.set(bayutBrand.id, bayutBrand);
    this.brands.set(olxBrasilBrand.id, olxBrasilBrand);

    // Create sample portals
    const propertyFinderPortal: Portal = {
      id: "portal-1",
      brandId: "brand-1",
      name: "Property Finder UAE",
      domains: ["propertyfinder.ae", "propertyfinder.com"],
      countryCode: "AE",
      logoUrl: "https://via.placeholder.com/40x40/3B82F6/FFFFFF?text=PF",
      assets: {
        faviconUrl: "",
        logoUrl: "https://via.placeholder.com/40x40/3B82F6/FFFFFF?text=PF",
      },
    };

    // Create sample portals
    const propertyFinderPortal2: Portal = {
      id: "portal-2222",
      brandId: "brand-1",
      name: "Zillow US",
      domains: ["zillow.com", "zillow.com"],
      countryCode: "US",
      logoUrl:
        "https://www.zillowstatic.com/s3/pfs/static/z-logo-default-visual-refresh.svg",
      assets: {
        faviconUrl: "",
        logoUrl:
          "https://www.zillowstatic.com/s3/pfs/static/z-logo-default-visual-refresh.svg",
      },
    };

    const bayutPortal: Portal = {
      id: "portal-2",
      brandId: "brand-2",
      name: "Bayut UAE",
      domains: ["bayut.com", "bayut.ae"],
      countryCode: "AE",
      logoUrl: "https://via.placeholder.com/40x40/10B981/FFFFFF?text=B",
      assets: {
        faviconUrl: "",
        logoUrl: "https://via.placeholder.com/40x40/10B981/FFFFFF?text=B",
      },
    };

    const olxBrasilPortal: Portal = {
      id: "portal-3",
      brandId: "brand-3",
      name: "OLX Brasil",
      domains: ["olx.com.br"],
      countryCode: "BR",
      logoUrl: "https://via.placeholder.com/40x40/FF6B35/FFFFFF?text=OLX",
      assets: {
        faviconUrl: "",
        logoUrl: "https://via.placeholder.com/40x40/FF6B35/FFFFFF?text=OLX",
      },
    };

    this.portals.set(propertyFinderPortal.id, propertyFinderPortal);
    this.portals.set(propertyFinderPortal2.id, propertyFinderPortal2);
    this.portals.set(bayutPortal.id, bayutPortal);
    this.portals.set(olxBrasilPortal.id, olxBrasilPortal);
    // Create sample snapshots with realistic scores
    const pfSnapshot: Snapshot = {
      id: "snapshot-1",
      portalId: "portal-1",
      asOf: new Date(),
      lqi: {
        portal: "propertyfinder.ae",
        country: "AE",
        as_of: new Date().toISOString().split("T")[0],
        sample_size: 1247,
        samples: {
          total_listings: 1247,
          photo_count_median: 12.4,
          image_quality_mean: 82.0,
          brightness_mean: 65.0,
          pct_low_res_images: 0.15,
          pct_listings_watermarked: 0.12,
          pct_listings_with_privacy_exposure: 0.08,
          pct_listings_with_render: 0.45,
          core_room_coverage_share_4of4: 0.35,
          core_room_coverage_share_3plus: 0.68,
          pct_with_exterior: 0.52,
          pct_with_floorplan: 0.28,
          pct_with_vt360: 0.08,
          pct_with_video: 0.15,
          freshness_mean: 0.78,
          desc_word_count_median: 847.0,
          grammar_errors_mean: 0.8,
          dup_intra_rate_mean: 0.085,
        },
        distributions: {
          image_quality_distribution: {
            "0_3": 0.096,
            "3_6": 0.545,
            "6_8": 0.123,
            "8_10": 0.077,
          },
          freshness_distribution: {
            fresh_pct: 0.32,
            recent_pct: 0.45,
            stale_pct: 0.23,
          },
          duplication_breakdown: {
            dup_ratio: 0.085,
            cluster_ratio: 0.12,
            exact: 156,
            near: 89,
            suspected: 43,
          },
        },
        components: {
          image_quality: 82.0,
          image_diversity: 68.0,
          watermark: 88.0,
          privacy: 92.0,
          render_labeling: 45.0,
          exterior_mix: 52.0,
          freshness: 78.0,
          copy_quality: 85.0,
          media_richness: 72.0,
          dup_intra: 91.5,
          low_resolution: 85.0,
          schema_markup: 95.0,
        },
        lqi_overall: 78.0,
        confidence: "High",
        top_issues: [
          {
            issue: "Low resolution images",
            evidence: "15% of listings have low resolution images.",
            recommended_action:
              "Enforce minimum image resolution requirements (1920x1080) during upload.",
            estimated_uplift_points: 3.5,
            assumptions:
              "Assume partners can provide higher resolution images.",
          },
          {
            issue: "Watermark issues",
            evidence: "12% of listings have watermarked images.",
            recommended_action:
              "Update content policy to prohibit watermarks and auto-reject during moderation.",
            estimated_uplift_points: 2.8,
            assumptions:
              "Assume watermark-free versions are available from partners.",
          },
          {
            issue: "Duplication clusters",
            evidence: "8.5% duplication rate with 156 exact matches.",
            recommended_action:
              "Implement automated duplicate detection and merge workflow.",
            estimated_uplift_points: 4.2,
            assumptions:
              "Assume duplicate resolution can be automated with 90% accuracy.",
          },
        ],
        meta: {
          weights_used: {
            image_quality: 0.15,
            image_diversity: 0.1,
            watermark: 0.05,
            privacy: 0.03,
            render_labeling: 0.06,
            exterior_mix: 0.03,
            freshness: 0.15,
            copy_quality: 0.12,
            media_richness: 0.08,
            dup_intra: 0.1,
            low_resolution: 0.05,
            schema_markup: 0.08,
          },
          weight_sum_used: 1.0,
          missing_fields: [],
          notes: "Full v2.2 data available with complete component coverage",
          flags: [
            "low_resolution_detected",
            "watermark_present",
            "duplication_moderate",
          ],
          confidence_factors: {
            sample_size: 1247,
            missing_ratio: 0.0,
            recency_days: 0,
          },
        },
        percentile: 85,
        trend: 2.3,
      },
      mei: {
        score: 65,
        percentile: 68,
        trend: -1.2,
        cohortLabel: "UAE",
        confidence: "medium",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 5,
        weights: { consumers: 0.4, agents: 0.4, employees: 0.2 },
        components: {
          consumers: {
            perceivedSentiment: 7.2,
            inputs: {
              ios: 4.2,
              android: 4.1,
              trustpilot: 4.0,
              counts: { ios: 2300, android: 1800, trustpilot: 892 },
              lastObserved: "2024-12-15",
            },
          },
          agents: {
            satisfaction: 6.8,
            efficiency: 7.1,
            ops: {
              responseSlaPct: 87.5,
              ttfReplyMin: 18,
              leadAcceptPct: 68,
              churnPct: 12,
            },
            sampleSize: 247,
            lastObserved: "2024-12-10",
          },
          employees: {
            glassdoor: 3.9,
            satisfaction: 6.5,
            culture: {
              workLife: 3.2,
              culture: 4.1,
              career: 3.8,
              compensation: 4.0,
            },
            counts: { reviews: 156 },
            lastObserved: "2024-11-28",
          },
          mediaSignals: { imagesAvg: 12.4, videoPct: 15, tourPct: 8 },
        },
        evidenceRefs: [
          "app-store-ios",
          "google-play-android",
          "trustpilot-reviews",
          "internal-agent-survey",
          "glassdoor-profile",
        ],
        uncertainty: [
          "Agent CSAT sample skewed to top 20 agencies",
          "Low Glassdoor review volume",
        ],
      },
      dshi: {
        score: 92,
        percentile: 95,
        trend: 4.7,
        cohortLabel: "UAE",
        confidence: "high",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 4,
        components: {
          performance: {
            mobilePassRate: 0,
            desktopPassRate: 100,
            cwvScore: 78,
          },
          seoMarketing: {
            organicReach: {
              keywordsAll: 1400000,
              keywordsTop3: 231000,
              trafficEstimates: 15300000,
              trafficValue: 3200000,
            },
            backlinkHealth: { dr: 78, refDomains: 12500, backlinks: 890000 },
            indexability: {
              coverageErrors: 122271,
              robotsDisallows: ["/imm/", "/psm/"],
            },
            aiSurfaces: { aio: 3100, chatgpt: 1500, copilot: 556 },
          },
        },
      },
      pfos: {
        score: 71,
        percentile: 72,
        trend: 0,
        cohortLabel: "UAE",
        confidence: "medium",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 3,
        facets: {
          navigationClarity: 5,
          leadCtas: 5,
          accessibility: 4,
          mobileResponsiveness: 2,
          searchInnovation: 3,
          mediaRichness: 5,
          duplicationHandling: 1,
        },
        monetizationSignals: {
          displayAds: true,
          featuredBadges: true,
          accountPromos: true,
          leadActionsGated: false,
        },
      },
      tsqi: {
        score: 60,
        percentile: 65,
        trend: 1.5,
        cohortLabel: "UAE",
        confidence: "medium",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 8,
        components: {
          contentModeration: {
            qualityScore: 68,
            flaggedRate: 2.3,
            responseTime: 4.2,
          },
          fraudPrevention: {
            verificationRate: 82,
            reportedScams: 15,
            blockedAgents: 23,
          },
          privacyCompliance: {
            gdprScore: 75,
            dataHandling: 78,
            userControl: 72,
          },
          disputeResolution: {
            avgResolutionDays: 5.8,
            satisfactionScore: 6.5,
            escalationRate: 8.2,
          },
        },
      },
      gppi: {
        score: 72.6,
        percentile: 75,
        trend30d: 1.2,
        trend90d: 3.5,
        weights: { lqi: 0.3, mei: 0.25, dshi: 0.25, pfos: 0.15, tsqi: 0.05 },
        computation: {
          calculatedAt: new Date().toISOString(),
          method: "weighted_average",
          version: "2.0",
        },
        benchmarks: {
          categoryMedian: 68.5,
          quartiles: { q1: 55, q2: 68.5, q3: 82 },
          rankVsPeers: 12,
        },
      },
    };
    // Create sample snapshots with realistic scores
    const pf2Snapshot: Snapshot = {
      id: "snapshot-2222",
      portalId: "portal-2222",
      asOf: new Date(),
      lqi: {
        portal: "propertyfinder.ae",
        country: "AE",
        as_of: new Date().toISOString().split("T")[0],
        sample_size: 1247,
        samples: {
          total_listings: 1247,
          photo_count_median: 12.4,
          image_quality_mean: 82.0,
          brightness_mean: 65.0,
          pct_low_res_images: 0.15,
          pct_listings_watermarked: 0.12,
          pct_listings_with_privacy_exposure: 0.08,
          pct_listings_with_render: 0.45,
          core_room_coverage_share_4of4: 0.35,
          core_room_coverage_share_3plus: 0.68,
          pct_with_exterior: 0.52,
          pct_with_floorplan: 0.28,
          pct_with_vt360: 0.08,
          pct_with_video: 0.15,
          freshness_mean: 0.78,
          desc_word_count_median: 847.0,
          grammar_errors_mean: 0.8,
          dup_intra_rate_mean: 0.085,
        },
        distributions: {
          image_quality_distribution: {
            "0_3": 0.096,
            "3_6": 0.545,
            "6_8": 0.123,
            "8_10": 0.077,
          },
          freshness_distribution: {
            fresh_pct: 0.32,
            recent_pct: 0.45,
            stale_pct: 0.23,
          },
          duplication_breakdown: {
            dup_ratio: 0.085,
            cluster_ratio: 0.12,
            exact: 156,
            near: 89,
            suspected: 43,
          },
        },
        components: {
          image_quality: 82.0,
          image_diversity: 68.0,
          watermark: 88.0,
          privacy: 92.0,
          render_labeling: 45.0,
          exterior_mix: 52.0,
          freshness: 78.0,
          copy_quality: 85.0,
          media_richness: 72.0,
          dup_intra: 91.5,
          low_resolution: 85.0,
          schema_markup: 95.0,
        },
        lqi_overall: 78.0,
        confidence: "High",
        top_issues: [
          {
            issue: "Low resolution images",
            evidence: "15% of listings have low resolution images.",
            recommended_action:
              "Enforce minimum image resolution requirements (1920x1080) during upload.",
            estimated_uplift_points: 3.5,
            assumptions:
              "Assume partners can provide higher resolution images.",
          },
          {
            issue: "Watermark issues",
            evidence: "12% of listings have watermarked images.",
            recommended_action:
              "Update content policy to prohibit watermarks and auto-reject during moderation.",
            estimated_uplift_points: 2.8,
            assumptions:
              "Assume watermark-free versions are available from partners.",
          },
          {
            issue: "Duplication clusters",
            evidence: "8.5% duplication rate with 156 exact matches.",
            recommended_action:
              "Implement automated duplicate detection and merge workflow.",
            estimated_uplift_points: 4.2,
            assumptions:
              "Assume duplicate resolution can be automated with 90% accuracy.",
          },
        ],
        meta: {
          weights_used: {
            image_quality: 0.15,
            image_diversity: 0.1,
            watermark: 0.05,
            privacy: 0.03,
            render_labeling: 0.06,
            exterior_mix: 0.03,
            freshness: 0.15,
            copy_quality: 0.12,
            media_richness: 0.08,
            dup_intra: 0.1,
            low_resolution: 0.05,
            schema_markup: 0.08,
          },
          weight_sum_used: 1.0,
          missing_fields: [],
          notes: "Full v2.2 data available with complete component coverage",
          flags: [
            "low_resolution_detected",
            "watermark_present",
            "duplication_moderate",
          ],
          confidence_factors: {
            sample_size: 1247,
            missing_ratio: 0.0,
            recency_days: 0,
          },
        },
        percentile: 85,
        trend: 2.3,
      },
      mei: {
        score: 65,
        percentile: 68,
        trend: -1.2,
        cohortLabel: "UAE",
        confidence: "medium",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 5,
        weights: { consumers: 0.4, agents: 0.4, employees: 0.2 },
        components: {
          consumers: {
            perceivedSentiment: 7.2,
            inputs: {
              ios: 4.2,
              android: 4.1,
              trustpilot: 4.0,
              counts: { ios: 2300, android: 1800, trustpilot: 892 },
              lastObserved: "2024-12-15",
            },
          },
          agents: {
            satisfaction: 6.8,
            efficiency: 7.1,
            ops: {
              responseSlaPct: 87.5,
              ttfReplyMin: 18,
              leadAcceptPct: 68,
              churnPct: 12,
            },
            sampleSize: 247,
            lastObserved: "2024-12-10",
          },
          employees: {
            glassdoor: 3.9,
            satisfaction: 6.5,
            culture: {
              workLife: 3.2,
              culture: 4.1,
              career: 3.8,
              compensation: 4.0,
            },
            counts: { reviews: 156 },
            lastObserved: "2024-11-28",
          },
          mediaSignals: { imagesAvg: 12.4, videoPct: 15, tourPct: 8 },
        },
        evidenceRefs: [
          "app-store-ios",
          "google-play-android",
          "trustpilot-reviews",
          "internal-agent-survey",
          "glassdoor-profile",
        ],
        uncertainty: [
          "Agent CSAT sample skewed to top 20 agencies",
          "Low Glassdoor review volume",
        ],
      },
      dshi: {
        score: 92,
        percentile: 95,
        trend: 4.7,
        cohortLabel: "UAE",
        confidence: "high",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 4,
        components: {
          performance: {
            mobilePassRate: 0,
            desktopPassRate: 100,
            cwvScore: 78,
          },
          seoMarketing: {
            organicReach: {
              keywordsAll: 1400000,
              keywordsTop3: 231000,
              trafficEstimates: 15300000,
              trafficValue: 3200000,
            },
            backlinkHealth: { dr: 78, refDomains: 12500, backlinks: 890000 },
            indexability: {
              coverageErrors: 122271,
              robotsDisallows: ["/imm/", "/psm/"],
            },
            aiSurfaces: { aio: 3100, chatgpt: 1500, copilot: 556 },
          },
        },
      },
      pfos: {
        score: 71,
        percentile: 72,
        trend: 0,
        cohortLabel: "UAE",
        confidence: "medium",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 3,
        facets: {
          navigationClarity: 5,
          leadCtas: 5,
          accessibility: 4,
          mobileResponsiveness: 2,
          searchInnovation: 3,
          mediaRichness: 5,
          duplicationHandling: 1,
        },
        monetizationSignals: {
          displayAds: true,
          featuredBadges: true,
          accountPromos: true,
          leadActionsGated: false,
        },
      },
      tsqi: {
        score: 60,
        percentile: 65,
        trend: 1.5,
        cohortLabel: "UAE",
        confidence: "medium",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 8,
        components: {
          contentModeration: {
            qualityScore: 68,
            flaggedRate: 2.3,
            responseTime: 4.2,
          },
          fraudPrevention: {
            verificationRate: 82,
            reportedScams: 15,
            blockedAgents: 23,
          },
          privacyCompliance: {
            gdprScore: 75,
            dataHandling: 78,
            userControl: 72,
          },
          disputeResolution: {
            avgResolutionDays: 5.8,
            satisfactionScore: 6.5,
            escalationRate: 8.2,
          },
        },
      },
      gppi: {
        score: 72.6,
        percentile: 75,
        trend30d: 1.2,
        trend90d: 3.5,
        weights: { lqi: 0.3, mei: 0.25, dshi: 0.25, pfos: 0.15, tsqi: 0.05 },
        computation: {
          calculatedAt: new Date().toISOString(),
          method: "weighted_average",
          version: "2.0",
        },
        benchmarks: {
          categoryMedian: 68.5,
          quartiles: { q1: 55, q2: 68.5, q3: 82 },
          rankVsPeers: 12,
        },
      },
    };

    const bayutSnapshot: Snapshot = {
      id: "snapshot-2",
      portalId: "portal-2",
      asOf: new Date("2025-10-02"),
      lqi: {
        portal: "bayut.ae",
        country: "AE",
        as_of: "2025-10-02",
        sample_size: 77,
        samples: {
          total_listings: 77,
          photo_count_median: 12.0,
          image_quality_mean: 73.9421,
          brightness_mean: 57.4811,
          pct_low_res_images: null,
          pct_listings_watermarked: 0.0,
          pct_listings_with_privacy_exposure: 0.7532,
          pct_listings_with_render: 0.6104,
          core_room_coverage_share_4of4: 0.0,
          core_room_coverage_share_3plus: 0.0,
          pct_with_exterior: 0.0,
          pct_with_floorplan: null,
          pct_with_vt360: null,
          pct_with_video: null,
          freshness_mean: 0.9602,
          desc_word_count_median: 1336.0,
          grammar_errors_mean: 1.8312,
          dup_intra_rate_mean: null,
        },
        distributions: {
          image_quality_distribution: {
            "0_3": 0.0,
            "3_6": 0.013,
            "6_8": 0.987,
            "8_10": 0.0,
          },
          freshness_distribution: {
            fresh_pct: 0.9481,
            recent_pct: 0.0,
            stale_pct: 0.0519,
          },
          duplication_breakdown: {
            dup_ratio: null,
            cluster_ratio: null,
            exact: 0,
            near: 0,
            suspected: 0,
          },
        },
        components: {
          image_quality: 73.94,
          image_diversity: 0.0,
          watermark: 100.0,
          privacy: 24.68,
          render_labeling: 38.96,
          exterior_mix: 0.0,
          freshness: 96.02,
          copy_quality: 81.69,
          media_richness: null,
          dup_intra: null,
          low_resolution: null,
          schema_markup: null,
        },
        lqi_overall: 62.9,
        confidence: "Medium",
        top_issues: [
          {
            issue: "Privacy exposure (faces/plates)",
            evidence: "75.3% show faces/plates.",
            recommended_action:
              "Auto-blur faces and license plates during ingestion.",
            estimated_uplift_points: 6.0,
            assumptions: "Assume automated redaction in upload pipeline.",
          },
          {
            issue: "Low core-room coverage",
            evidence: "0.0% have ≥3 of 4 core rooms.",
            recommended_action:
              "Enforce uploader checklist and reject photo sets missing core rooms.",
            estimated_uplift_points: 8.0,
            assumptions:
              "Assume partners can capture missing rooms in next content cycle.",
          },
          {
            issue: "Weak exterior mix",
            evidence: "0.0% show exterior.",
            recommended_action:
              "Prompt for at least one exterior shot; add template reminders in CMS.",
            estimated_uplift_points: 3.0,
            assumptions: "Assume outdoor photo is available for most listings.",
          },
        ],
        meta: {
          weights_used: {
            image_quality: 0.15,
            image_diversity: 0.1,
            watermark: 0.05,
            privacy: 0.03,
            render_labeling: 0.06,
            exterior_mix: 0.03,
            freshness: 0.15,
            copy_quality: 0.12,
          },
          weight_sum_used: 0.69,
          missing_fields: [
            "resolution_px",
            "dup_intra_rate",
            "dup_cluster_id",
            "floorplan_present",
            "vt360_present",
            "video_present",
            "schema_markup_detected",
            "crawl_date",
          ],
          notes:
            "country inferred from TLD; thresholds used for freshness distribution",
          flags: [
            "privacy_exposure_high",
            "core_room_coverage_missing",
            "low_sample_confidence",
          ],
          confidence_factors: {
            sample_size: 77,
            missing_ratio: 0.1154,
            recency_days: 0,
          },
        },
        percentile: 45,
        trend: -2.1,
      },
      mei: {
        score: 77,
        percentile: 82,
        trend: 0.8,
        cohortLabel: "UAE",
        confidence: "medium",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 5,
        weights: { consumers: 0.4, agents: 0.4, employees: 0.2 },
        components: {
          consumers: {
            perceivedSentiment: 7.8,
            inputs: {
              ios: 4.5,
              android: 4.3,
              trustpilot: 4.2,
              counts: { ios: 1950, android: 1200, trustpilot: 567 },
              lastObserved: "2024-12-12",
            },
          },
          agents: {
            satisfaction: 7.5,
            efficiency: 7.8,
            ops: {
              responseSlaPct: 92.1,
              ttfReplyMin: 12,
              leadAcceptPct: 75,
              churnPct: 8,
            },
            sampleSize: 189,
            lastObserved: "2024-12-08",
          },
          employees: {
            glassdoor: 4.1,
            satisfaction: 7.2,
            culture: {
              workLife: 3.8,
              culture: 4.3,
              career: 4.0,
              compensation: 4.2,
            },
            counts: { reviews: 89 },
            lastObserved: "2024-11-25",
          },
          mediaSignals: { imagesAvg: 15.2, videoPct: 22, tourPct: 12 },
        },
        evidenceRefs: [
          "app-store-ios-bayut",
          "google-play-android-bayut",
          "trustpilot-bayut",
          "agent-satisfaction-survey",
          "glassdoor-bayut",
        ],
        uncertainty: ["Limited employee review sample size"],
      },
      dshi: {
        score: 88,
        percentile: 89,
        trend: 2.1,
        cohortLabel: "UAE",
        confidence: "high",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 4,
        components: {
          performance: {
            mobilePassRate: 65,
            desktopPassRate: 95,
            cwvScore: 85,
          },
          seoMarketing: {
            organicReach: {
              keywordsAll: 1200000,
              keywordsTop3: 189000,
              trafficEstimates: 12800000,
              trafficValue: 2800000,
            },
            backlinkHealth: { dr: 74, refDomains: 9800, backlinks: 675000 },
            indexability: {
              coverageErrors: 98500,
              robotsDisallows: ["/admin/", "/api/"],
            },
            aiSurfaces: { aio: 2800, chatgpt: 1200, copilot: 445 },
          },
        },
      },
      pfos: {
        score: 82,
        percentile: 88,
        trend: 1.5,
        cohortLabel: "UAE",
        confidence: "medium",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 3,
        facets: {
          navigationClarity: 6,
          leadCtas: 6,
          accessibility: 5,
          mobileResponsiveness: 4,
          searchInnovation: 4,
          mediaRichness: 6,
          duplicationHandling: 3,
        },
        monetizationSignals: {
          displayAds: true,
          featuredBadges: true,
          accountPromos: false,
          leadActionsGated: true,
        },
      },
      tsqi: {
        score: 74,
        percentile: 78,
        trend: 2.1,
        cohortLabel: "UAE",
        confidence: "high",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 9,
        components: {
          contentModeration: {
            qualityScore: 78,
            flaggedRate: 1.8,
            responseTime: 3.5,
          },
          fraudPrevention: {
            verificationRate: 88,
            reportedScams: 8,
            blockedAgents: 15,
          },
          privacyCompliance: {
            gdprScore: 82,
            dataHandling: 85,
            userControl: 79,
          },
          disputeResolution: {
            avgResolutionDays: 4.2,
            satisfactionScore: 7.8,
            escalationRate: 5.5,
          },
        },
      },
      gppi: {
        score: 76.8,
        percentile: 82,
        trend30d: 1.5,
        trend90d: 2.8,
        weights: { lqi: 0.3, mei: 0.25, dshi: 0.25, pfos: 0.15, tsqi: 0.05 },
        computation: {
          calculatedAt: new Date().toISOString(),
          method: "weighted_average",
          version: "2.0",
        },
        benchmarks: {
          categoryMedian: 68.5,
          quartiles: { q1: 55, q2: 68.5, q3: 82 },
          rankVsPeers: 8,
        },
      },
    };

    const olxBrasilSnapshot: Snapshot = {
      id: "snapshot-3",
      portalId: "portal-3",
      asOf: new Date("2025-10-02"),
      lqi: {
        portal: "olx.com.br",
        country: "BR",
        as_of: "2025-10-02",
        sample_size: 1850,
        samples: {
          total_listings: 1850,
          photo_count_median: 8.2,
          image_quality_mean: 68.5,
          brightness_mean: 62.3,
          pct_low_res_images: 0.28,
          pct_listings_watermarked: 0.42,
          pct_listings_with_privacy_exposure: 0.15,
          pct_listings_with_render: 0.12,
          core_room_coverage_share_4of4: 0.18,
          core_room_coverage_share_3plus: 0.45,
          pct_with_exterior: 0.38,
          pct_with_floorplan: 0.08,
          pct_with_vt360: 0.02,
          pct_with_video: 0.05,
          freshness_mean: 0.65,
          desc_word_count_median: 420.0,
          grammar_errors_mean: 2.1,
          dup_intra_rate_mean: 0.15,
        },
        distributions: {
          image_quality_distribution: {
            "0_3": 0.15,
            "3_6": 0.52,
            "6_8": 0.28,
            "8_10": 0.05,
          },
          freshness_distribution: {
            fresh_pct: 0.25,
            recent_pct: 0.42,
            stale_pct: 0.33,
          },
          duplication_breakdown: {
            dup_ratio: 0.15,
            cluster_ratio: 0.18,
            exact: 245,
            near: 132,
            suspected: 78,
          },
        },
        components: {
          image_quality: 68.5,
          image_diversity: 55.0,
          watermark: 58.0,
          privacy: 85.0,
          render_labeling: 12.0,
          exterior_mix: 38.0,
          freshness: 65.0,
          copy_quality: 72.0,
          media_richness: 45.0,
          dup_intra: 85.0,
          low_resolution: 72.0,
          schema_markup: 78.0,
        },
        lqi_overall: 65.2,
        confidence: "High",
        top_issues: [
          {
            issue: "High watermark rate",
            evidence: "42% of listings have watermarks on images.",
            recommended_action: "Implement policy to discourage watermarked images from agents.",
            estimated_uplift_points: 5.5,
            assumptions: "Assume agents can provide unwatermarked versions.",
          },
          {
            issue: "Low 3D/VR content",
            evidence: "Only 2% of listings include virtual tours.",
            recommended_action: "Partner with VR providers to increase 3D tour availability.",
            estimated_uplift_points: 4.2,
            assumptions: "Assume premium segment willing to invest in VR content.",
          },
        ],
        meta: {
          weights_used: {
            image_quality: 0.15,
            image_diversity: 0.1,
            watermark: 0.05,
            privacy: 0.03,
            render_labeling: 0.06,
            exterior_mix: 0.03,
            freshness: 0.15,
            copy_quality: 0.12,
          },
          weight_sum_used: 0.69,
          missing_fields: [],
          notes: "Brazil market data with typical classifieds platform characteristics",
          flags: ["watermark_rate_high", "media_richness_low"],
          confidence_factors: {
            sample_size: 1850,
            missing_ratio: 0.0,
            recency_days: 0,
          },
        },
        percentile: 58,
        trend: 1.5,
      },
      mei: {
        score: 71,
        percentile: 68,
        trend: 0.5,
        cohortLabel: "Brazil",
        confidence: "medium",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 4,
        weights: { consumers: 0.4, agents: 0.4, employees: 0.2 },
        components: {
          consumers: {
            perceivedSentiment: 7.2,
            inputs: {
              ios: 4.1,
              android: 4.3,
              trustpilot: 3.9,
              counts: { ios: 8200, android: 15400, trustpilot: 1234 },
              lastObserved: "2024-12-10",
            },
          },
          agents: {
            satisfaction: 6.8,
            efficiency: 7.1,
            ops: {
              responseSlaPct: 85.5,
              ttfReplyMin: 18,
              leadAcceptPct: 68,
              churnPct: 12,
            },
            sampleSize: 445,
            lastObserved: "2024-12-05",
          },
          employees: {
            glassdoor: 3.8,
            satisfaction: 6.5,
            culture: {
              workLife: 3.5,
              culture: 3.9,
              career: 3.7,
              compensation: 3.8,
            },
            counts: { reviews: 234 },
            lastObserved: "2024-11-20",
          },
          mediaSignals: { imagesAvg: 8.2, videoPct: 5, tourPct: 2 },
        },
        evidenceRefs: [
          "app-store-ios-olx",
          "google-play-android-olx",
          "trustpilot-olx",
          "glassdoor-olx",
        ],
        uncertainty: ["Consumer sentiment varies by region within Brazil"],
      },
      dshi: {
        score: 75,
        percentile: 72,
        trend: 1.2,
        cohortLabel: "Brazil",
        confidence: "high",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 3,
        components: {
          performance: {
            mobilePassRate: 58,
            desktopPassRate: 82,
            cwvScore: 72,
          },
          seoMarketing: {
            organicReach: {
              keywordsAll: 2800000,
              keywordsTop3: 385000,
              trafficEstimates: 28500000,
              trafficValue: 3200000,
            },
            backlinkHealth: { dr: 78, refDomains: 18500, backlinks: 1250000 },
            indexability: {
              coverageErrors: 125000,
              robotsDisallows: ["/admin/", "/api/"],
            },
            aiSurfaces: { aio: 4200, chatgpt: 1800, copilot: 680 },
          },
        },
      },
      pfos: {
        score: 69,
        percentile: 65,
        trend: 0.8,
        cohortLabel: "Brazil",
        confidence: "medium",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 2,
        facets: {
          navigationClarity: 5,
          leadCtas: 7,
          accessibility: 4,
          mobileResponsiveness: 6,
          searchInnovation: 5,
          mediaRichness: 3,
          duplicationHandling: 4,
        },
        monetizationSignals: {
          displayAds: true,
          featuredBadges: true,
          accountPromos: true,
          leadActionsGated: false,
        },
      },
      tsqi: {
        score: 68,
        percentile: 64,
        trend: 0.9,
        cohortLabel: "Brazil",
        confidence: "medium",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 5,
        components: {
          contentModeration: {
            qualityScore: 72,
            flaggedRate: 3.2,
            responseTime: 6.5,
          },
          fraudPrevention: {
            verificationRate: 75,
            reportedScams: 18,
            blockedAgents: 35,
          },
          privacyCompliance: {
            gdprScore: 68,
            dataHandling: 72,
            userControl: 65,
          },
          disputeResolution: {
            avgResolutionDays: 7.5,
            satisfactionScore: 6.2,
            escalationRate: 9.5,
          },
        },
      },
      gppi: {
        score: 69.8,
        percentile: 68,
        trend30d: 1.0,
        trend90d: 2.2,
        weights: { lqi: 0.3, mei: 0.25, dshi: 0.25, pfos: 0.15, tsqi: 0.05 },
        computation: {
          calculatedAt: new Date().toISOString(),
          method: "weighted_average",
          version: "2.0",
        },
        benchmarks: {
          categoryMedian: 68.5,
          quartiles: { q1: 55, q2: 68.5, q3: 82 },
          rankVsPeers: 15,
        },
      },
    };

    this.snapshots.set(pfSnapshot.id, pfSnapshot);
    this.snapshots.set(pf2Snapshot.id, pf2Snapshot);
    this.snapshots.set(bayutSnapshot.id, bayutSnapshot);
    this.snapshots.set(olxBrasilSnapshot.id, olxBrasilSnapshot);

    // Create sample action items
    const criticalAction: ActionItem = {
      id: "action-1",
      portalId: "portal-1",
      title: "Missing 3D Tours on Premium Listings",
      description:
        "847 premium listings lack 3D virtual tours, impacting user engagement and MEI score",
      priority: "critical",
      effort: "medium",
      impact: "high",
      indexAffected: "mei",
      impactPoints: -15,
      owner: "Content Team",
      status: "open",
      evidenceUrls: ["https://example.com/evidence1"],
      howToFix:
        "Implement mandatory 3D tour requirement for premium listings above $500K",
      createdAt: new Date(),
    };

    const highAction: ActionItem = {
      id: "action-2",
      portalId: "portal-1",
      title: "Core Web Vitals Below Threshold",
      description:
        "Mobile CLS score of 0.18 exceeds Google's 0.1 threshold for good UX",
      priority: "high",
      effort: "high",
      impact: "high",
      indexAffected: "dshi",
      impactPoints: -8,
      owner: "Engineering",
      status: "open",
      evidenceUrls: ["https://pagespeed.web.dev/example"],
      howToFix:
        "Optimize image loading and reduce layout shifts on mobile devices",
      createdAt: new Date(),
    };

    this.actionItems.set(criticalAction.id, criticalAction);
    this.actionItems.set(highAction.id, highAction);

    // Create sample user
    const sampleUser: User = {
      id: "user-1",
      username: "john.doe",
      password: "hashed_password",
      email: "john.doe@example.com",
      role: "admin",
      plan: "free",
      seatsUsed: 1,
      seatsLimit: 1,
      billingEmail: null,
      stripeCustomerId: null,
      subscriptionStatus: "active",
      subscriptionEndsAt: null,
      features: {
        news: false,
        compare: false,
        evidence: false,
        cohortScope: "country_only",
        refreshCadence: "none",
        maxCompetitors: 0,
        apiEnabled: false,
        exportsEnabled: false,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.users.set(sampleUser.id, sampleUser);

    // Create sample plans
    const freePlan: Plan = {
      id: "plan-free",
      name: "Free",
      planKey: "free",
      description: "Basic portal monitoring with limited features",
      priceAnchor: "Free",
      seatsIncluded: 1,
      features: {
        news: false,
        compare: false,
        evidence: false,
        cohortScope: "country_only",
        refreshCadence: "none",
        maxCompetitors: 0,
        apiEnabled: false,
        exportsEnabled: false,
      },
      isActive: true,
      sortOrder: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const proPlan: Plan = {
      id: "plan-pro",
      name: "Pro",
      planKey: "pro_single",
      description: "Enhanced analytics with competitor comparisons",
      priceAnchor: "Starting at $12k/yr",
      seatsIncluded: 2,
      features: {
        news: true,
        compare: true,
        evidence: false, // Evidence is Pro Country+ only
        cohortScope: "limited",
        refreshCadence: "monthly",
        maxCompetitors: 3,
        apiEnabled: false,
        exportsEnabled: true,
      },
      isActive: true,
      sortOrder: 2,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const countryPlan: Plan = {
      id: "plan-country",
      name: "Country",
      planKey: "pro_country",
      description: "Full country-wide market intelligence",
      priceAnchor: "$30k–$60k/yr",
      seatsIncluded: 5,
      features: {
        news: true,
        compare: true,
        evidence: true,
        cohortScope: "country_region",
        refreshCadence: "weekly",
        maxCompetitors: 10,
        apiEnabled: false,
        exportsEnabled: true,
      },
      isActive: true,
      sortOrder: 3,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const regionalPlan: Plan = {
      id: "plan-regional",
      name: "Regional",
      planKey: "regional_global",
      description: "Global marketplace intelligence with API access",
      priceAnchor: "$75k–$150k+/yr",
      seatsIncluded: 10,
      features: {
        news: true,
        compare: true,
        evidence: true,
        cohortScope: "all",
        refreshCadence: "daily",
        maxCompetitors: 50,
        apiEnabled: true,
        exportsEnabled: true,
      },
      isActive: true,
      sortOrder: 4,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.plans.set(freePlan.id, freePlan);
    this.plans.set(proPlan.id, proPlan);
    this.plans.set(countryPlan.id, countryPlan);
    this.plans.set(regionalPlan.id, regionalPlan);

    // Create sample portfolio
    const samplePortfolio: Portfolio = {
      id: "portfolio-1",
      name: "UAE Real Estate Portfolio",
      description: "Primary portfolio tracking major UAE real estate platforms",
      ownerUserId: "user-1",
      personaHint: "pe_investor",
      portalIds: ["portal-1", "portal-2"],
      createdAt: new Date(),
    };

    this.portfolios.set(samplePortfolio.id, samplePortfolio);

    // Create sample evidence
    const fundingEvidence: Evidence = {
      id: "evidence-1",
      portalId: "portal-1",
      claimKey: "marketplaceProfile:portal-1:funding.raisedToDate",
      sourceUrl: "https://crunchbase.com/organization/property-finder",
      sourceType: "vendor",
      claimText: "Property Finder Group has raised $755M total funding to date",
      snippet:
        "Property Finder has completed multiple funding rounds totaling $755 million in equity financing since its founding in 2005.",
      confidenceLevel: 0.95,
      dateObserved: new Date(),
      verificationStatus: "analyst-verified",
      tags: ["funding", "crunchbase", "total-raised"],
    };

    const lastRoundEvidence: Evidence = {
      id: "evidence-2",
      portalId: "portal-1",
      claimKey: "marketplaceProfile:portal-1:funding.lastRound.amount",
      sourceUrl:
        "https://techcrunch.com/2025/09/15/property-finder-raises-525m",
      sourceType: "news",
      claimText:
        "Property Finder raises $525M in latest Series D funding round",
      snippet:
        "The Dubai-based real estate platform announced today it has secured $525 million in Series D funding, marking one of the largest proptech rounds in MENA.",
      confidenceLevel: 0.98,
      dateObserved: new Date(),
      verificationStatus: "analyst-verified",
      tags: ["funding", "series-d", "latest-round"],
    };

    const valuationEvidence: Evidence = {
      id: "evidence-3",
      portalId: "portal-1",
      claimKey: "marketplaceProfile:portal-1:funding.valuation",
      sourceUrl: "https://bloomberg.com/news/property-finder-valuation-2b",
      sourceType: "news",
      claimText:
        "Property Finder valued at $2.0B following latest funding round",
      snippet:
        "Sources close to the deal confirm Property Finder's valuation has reached $2.0 billion, representing a 25% increase from the previous round.",
      confidenceLevel: 0.9,
      dateObserved: new Date(),
      verificationStatus: "machine-verified",
      tags: ["valuation", "2-billion", "post-money"],
    };

    const employeeEvidence: Evidence = {
      id: "evidence-4",
      portalId: "portal-1",
      claimKey: "marketplaceProfile:portal-1:employees.size",
      sourceUrl: "https://linkedin.com/company/property-finder",
      sourceType: "site-scrape",
      claimText: "Property Finder Group employs 500-1000 people",
      snippet:
        "Company size: 501-1,000 employees as listed on LinkedIn company profile, last updated September 2025.",
      confidenceLevel: 0.85,
      dateObserved: new Date(),
      verificationStatus: "machine-verified",
      tags: ["employees", "linkedin", "headcount"],
    };

    this.evidences.set(fundingEvidence.id, fundingEvidence);
    this.evidences.set(lastRoundEvidence.id, lastRoundEvidence);
    this.evidences.set(valuationEvidence.id, valuationEvidence);
    this.evidences.set(employeeEvidence.id, employeeEvidence);

    // Create evidence for OLX Brasil
    const olxFundingEvidence: Evidence = {
      id: "evidence-5",
      portalId: "portal-3",
      claimKey: "marketplaceProfile:portal-3:funding.raisedToDate",
      sourceUrl: "https://www.cade.gov.br/decisoes/2020/grupo-zap-acquisition",
      sourceType: "news",
      claimText:
        "OLX Brasil (Grupo OLX) acquired Grupo ZAP for R$2.9B in 2020 through 50/50 JV funding",
      snippet:
        "The acquisition of Grupo ZAP by OLX Group and Adevinta joint venture was completed for R$2.9 billion, financed equally by both JV partners.",
      confidenceLevel: 0.92,
      dateObserved: new Date(),
      verificationStatus: "analyst-verified",
      tags: ["funding", "acquisition", "grupo-zap"],
    };

    const olxValuationEvidence: Evidence = {
      id: "evidence-6",
      portalId: "portal-3",
      claimKey: "marketplaceProfile:portal-3:funding.valuation",
      sourceUrl: "https://www.prosus.com/investor-relations/fy25-commentary",
      sourceType: "vendor",
      claimText:
        "OLX Brasil valuation reflects margin restoration focus from FY25 trough with scaled category leadership",
      snippet:
        "The joint venture structure prioritizes margin restoration and sustainable growth over explicit valuation metrics during the current market consolidation phase.",
      confidenceLevel: 0.75,
      dateObserved: new Date(),
      verificationStatus: "machine-verified",
      tags: ["valuation", "jv-structure", "margin-focus"],
    };

    this.evidences.set(olxFundingEvidence.id, olxFundingEvidence);
    this.evidences.set(olxValuationEvidence.id, olxValuationEvidence);

    // Create sample news items
    const propertyFinderLegalNews: NewsItem = {
      id: "news_2025-09-28_pf_legal_001",
      title:
        "Property Finder Faces Regulatory Review Over Market Dominance Claims",
      summary:
        "The UAE's Competition Authority announced a preliminary investigation into Property Finder's market practices following complaints from smaller real estate platforms about anti-competitive behavior in listing distribution.",
      sourceName: "Arabian Business",
      sourceUrl:
        "https://arabianbusiness.com/industries/real-estate/property-finder-regulatory-review-2025",
      isPaywalled: false,
      publishedAt: new Date("2025-09-28T09:15:00Z"),
      firstSeenAt: new Date("2025-09-28T09:20:00Z"),
      lang: "en",
      originalLang: "en",
      topics: ["legal", "regulation", "competition"],
      entities: ["Property Finder", "UAE Competition Authority"],
      portals: [
        { id: "portal-1", match_reason: "exact_name", confidence: 0.98 },
      ],
      regions: ["MENA"],
      countries: ["AE"],
      rankScore: 0.87,
      clusterId: "cluster_pf_legal_001",
      clusterSize: 3,
      flags: { breaking: true, affects_user_portal: true },
    };

    const bayutProductNews: NewsItem = {
      id: "news_2025-09-26_bayut_product_001",
      title: "Bayut Launches AI-Powered Property Valuation Tool for UAE Market",
      summary:
        "Bayut unveiled its new artificial intelligence platform that provides instant property valuations using machine learning algorithms trained on historical transaction data and market trends across Dubai and Abu Dhabi.",
      sourceName: "TechCrunch Middle East",
      sourceUrl:
        "https://techcrunch.com/2025/09/26/bayut-ai-valuation-tool-uae/",
      isPaywalled: false,
      publishedAt: new Date("2025-09-26T14:30:00Z"),
      firstSeenAt: new Date("2025-09-26T14:35:00Z"),
      lang: "en",
      originalLang: "en",
      topics: ["product", "ai", "innovation"],
      entities: ["Bayut", "AI", "Dubai", "Abu Dhabi"],
      portals: [
        { id: "portal-2", match_reason: "exact_name", confidence: 0.96 },
      ],
      regions: ["MENA"],
      countries: ["AE"],
      rankScore: 0.72,
      clusterId: "cluster_bayut_ai_001",
      clusterSize: 1,
      flags: { affects_user_portal: true },
    };

    const olxGlobalNews: NewsItem = {
      id: "news_2025-09-25_olx_global_001",
      title:
        "OLX Group Reports 15% Growth in Real Estate Listings Across Latin America",
      summary:
        "OLX Group announced strong performance in Q3 2025 with real estate vertical showing 15% year-over-year growth in active listings, driven by expansion in Brazil, Argentina, and Colombia markets.",
      sourceName: "Reuters",
      sourceUrl:
        "https://reuters.com/business/olx-group-q3-growth-latam-real-estate-2025",
      isPaywalled: true,
      publishedAt: new Date("2025-09-25T11:45:00Z"),
      firstSeenAt: new Date("2025-09-25T11:50:00Z"),
      lang: "en",
      originalLang: "en",
      topics: ["earnings", "growth", "expansion"],
      entities: ["OLX Group", "Brazil", "Argentina", "Colombia"],
      portals: [
        { id: "portal-3", match_reason: "brand_match", confidence: 0.89 },
      ],
      regions: ["LATAM"],
      countries: ["BR", "AR", "CO"],
      rankScore: 0.64,
      clusterId: "cluster_olx_earnings_001",
      clusterSize: 2,
      flags: { affects_user_portal: true },
    };

    const industryMarketNews: NewsItem = {
      id: "news_2025-09-27_industry_market_001",
      title:
        "Global PropTech Investment Reaches $8.2B in Q3 2025, Led by Portal Acquisitions",
      summary:
        "Venture capital investment in property technology companies hit a quarterly record of $8.2 billion, with major portal acquisitions and AI-driven platforms attracting the largest funding rounds across North America, Europe, and Asia-Pacific markets.",
      sourceName: "PitchBook",
      sourceUrl:
        "https://pitchbook.com/news/articles/proptech-investment-q3-2025-record",
      isPaywalled: true,
      publishedAt: new Date("2025-09-27T16:20:00Z"),
      firstSeenAt: new Date("2025-09-27T16:25:00Z"),
      lang: "en",
      originalLang: "en",
      topics: ["funding", "m&a", "industry"],
      entities: ["PropTech", "Venture Capital"],
      portals: [],
      regions: ["GLOBAL"],
      countries: ["US", "GB", "SG"],
      rankScore: 0.78,
      clusterId: "cluster_proptech_funding_001",
      clusterSize: 4,
      flags: { breaking: false },
    };

    const regulatoryNews: NewsItem = {
      id: "news_2025-09-24_eu_regulation_001",
      title:
        "EU Proposes New Digital Services Act Requirements for Real Estate Platforms",
      summary:
        "The European Commission released draft regulations requiring property portals with over 10 million monthly users to implement enhanced transparency measures for listing authenticity, pricing accuracy, and agent verification starting January 2026.",
      sourceName: "European Commission",
      sourceUrl:
        "https://ec.europa.eu/commission/presscorner/detail/en/IP_25_4567",
      isPaywalled: false,
      publishedAt: new Date("2025-09-24T08:00:00Z"),
      firstSeenAt: new Date("2025-09-24T08:05:00Z"),
      lang: "en",
      originalLang: "en",
      topics: ["legal", "regulation", "compliance"],
      entities: ["European Commission", "DSA"],
      portals: [],
      regions: ["EMEA"],
      countries: ["GB", "DE", "FR", "ES", "IT"],
      rankScore: 0.91,
      clusterId: "cluster_eu_dsa_001",
      clusterSize: 6,
      flags: { breaking: true },
    };

    this.newsItems.set(propertyFinderLegalNews.id, propertyFinderLegalNews);
    this.newsItems.set(bayutProductNews.id, bayutProductNews);
    this.newsItems.set(olxGlobalNews.id, olxGlobalNews);
    this.newsItems.set(industryMarketNews.id, industryMarketNews);
    this.newsItems.set(regulatoryNews.id, regulatoryNews);

    // Create sample marketplace profile for Property Finder
    const propertyFinderProfile: MarketplaceProfile = {
      id: "profile-1",
      portalId: "portal-1",
      generalInfo: {
        name: "Property Finder Group",
        logo: "https://via.placeholder.com/80x80/3B82F6/FFFFFF?text=PF",
        country: "United Arab Emirates",
        domains: [
          "propertyfinder.ae",
          "propertyfinder.com",
          "propertyfinder.sa",
        ],
        languages: ["English", "Arabic"],
        yearFounded: 2005,
        hqAddress: "Dubai, United Arab Emirates",
      },
      ownership: {
        parentGroup: "Property Finder Holdings",
        subsidiaries: [
          "Property Finder UAE",
          "Property Finder KSA",
          "Property Finder Qatar",
        ],
        mergers: [
          "Acquisition of Zingat (2019)",
          "Merger with regional portals (2020)",
        ],
      },
      employees: {
        size: "500-1000",
        glassdoorScore: 3.9,
        cultureRatings: {
          "Work-Life Balance": 4.2,
          "Culture & Values": 4.0,
          "Career Opportunities": 3.8,
          "Compensation & Benefits": 4.1,
          "Senior Management": 3.7,
        },
        reviewCount: 234,
        lastUpdated: "2025-09-19",
      },
      funding: {
        stage: "Growth Stage",
        raisedToDate: 755000000,
        lastRound: {
          date: "September 2025",
          amount: 525000000,
          investors: ["Permira", "Blackstone", "General Atlantic"],
        },
        valuation: 2000000000,
        rounds: [
          {
            date: "2019-05-15",
            investor: "Series A - Acremen Capital",
            amount: 15000000,
            notes: "Initial expansion funding",
          },
          {
            date: "2021-03-10",
            investor: "Series B - General Atlantic",
            amount: 120000000,
            notes: "Regional expansion",
          },
          {
            date: "2023-11-20",
            investor: "Series C - Multiple",
            amount: 95000000,
          },
          {
            date: "2025-09-01",
            investor: "Growth Round - Permira",
            amount: 525000000,
            notes: "Market leadership consolidation",
          },
        ],
      },
      businessModel: {
        monetization: [
          "Subscription fees",
          "Lead generation",
          "Premium listings",
          "Display advertising",
        ],
        tam: 12000000000,
        geography: ["UAE", "Saudi Arabia", "Qatar", "Bahrain", "Egypt"],
        brandPerception:
          "Market leader in MENA real estate with strong brand recognition",
        arpuEstimateUsd: 450,
        sam: 3200000000,
        assumptionNotes: "Based on comparable markets and agent adoption rates",
      },
      productTechnology: {
        featureSetSummary: [
          "AI-powered search",
          "Virtual tours",
          "Mortgage calculator",
          "Market analytics",
          "Agent CRM",
        ],
        techStack: {
          frontend: "React, Next.js",
          backend: "Node.js, Python, AWS",
          infra: "AWS, Kubernetes, CDN",
          aiMlUsage: ["Property valuation", "Search ranking", "Lead scoring"],
        },
        performance: {
          androidInstalls: "1M+",
          webVisitsMonthly: 45000000,
          pagesPerVisit: 3.2,
          bounceRate: 0.28,
          lastObserved: "2025-09-19",
        },
      },
      traction: {
        sessions: 12500000,
        monthlyUsers: 8200000,
        vendorOrListingCount: 185000,
        engagement: {
          retentionRate: 0.72,
          usageFrequency: 2.8,
        },
      },
      risksDetail: {
        regulatory: [
          "Data privacy compliance (GDPR/local)",
          "Real estate licensing requirements",
        ],
        technical: [
          "Platform scalability during peak demand",
          "Legacy system modernization",
        ],
        competitive: [
          "Market saturation in core regions",
          "New entrants with different business models",
        ],
        dependencies: [
          "Third-party data providers",
          "Payment processor relationships",
        ],
      },
      opportunitiesDetail: {
        growthLevers: [
          "AI-enhanced property matching",
          "Expansion to new verticals",
          "B2B SaaS offerings",
        ],
        featureWhiteSpaces: [
          "PropTech integrations",
          "Blockchain property verification",
          "IoT property monitoring",
        ],
        moats: [
          "Network effects",
          "Data moat",
          "Brand recognition",
          "Regulatory barriers",
        ],
      },
      investmentFit: {
        stage: "Growth/Pre-IPO",
        valuationReasonableness:
          "Premium but justified by market leadership and growth trajectory",
        expectedReturnFactors: [
          "Market expansion",
          "Technology differentiation",
          "Operational leverage",
        ],
        keyMilestones: [
          "IPO preparation",
          "International expansion",
          "Technology platform unification",
        ],
      },
      compliance: {
        pdplStatus: "Compliant with UAE PDPL and KSA PDPL",
        advertisingPermitIntegration:
          "Integrated with UAE RERA and KSA Ministry systems",
        policyLinks: [
          "https://propertyfinder.ae/privacy",
          "https://propertyfinder.ae/terms",
        ],
      },
      insights: {
        liquidity: {
          responseSlaPct: 87.5,
          duplicateRate: 0.04,
          deListTimeDays: 28,
          listingsByArea: [],
        },
        leadQuality: {
          qualifiedRatio: 0.34,
          brokerAcceptRate: 0.78,
        },
        mortgageAttach: {
          preapprovalRate: 0.28,
          lendersIntegrated: 12,
          tatHours: 18,
        },
        tamModel: {
          agenciesTotal: 15000,
          adoptionPct: 35,
          pfSharePct: 45,
          arpuRange: [250, 750] as [number, number],
        },
        benchmarks: {
          peers: [
            {
              name: "Zoopla",
              traffic: 41000000,
              proxyArpu: 520,
              notes: "UK market leader",
            },
            {
              name: "Rightmove",
              traffic: 138000000,
              proxyArpu: 680,
              notes: "Premium positioning",
            },
            {
              name: "Realtor.com",
              traffic: 89000000,
              proxyArpu: 430,
              notes: "US market",
            },
          ],
        },
      },
      evidenceRefs: [
        "annual-report-2024",
        "funding-announcement-series-c",
        "market-research-mena-proptech",
      ],
      uncertainty: [
        "TAM calculation methodology",
        "Competitive response to expansion",
        "Regulatory changes in target markets",
      ],
    };

    this.marketplaceProfiles.set(
      propertyFinderProfile.id,
      propertyFinderProfile,
    );

    // Create marketplace profile for OLX Brasil
    const olxBrasilProfile: MarketplaceProfile = {
      id: "profile-3",
      portalId: "portal-3",
      generalInfo: {
        name: "OLX Brasil (Grupo OLX)",
        logo: "https://via.placeholder.com/40x40/FF6B35/FFFFFF?text=OLX",
        country: "Brazil",
        domains: ["olx.com.br"],
        languages: ["Portuguese"],
        yearFounded: 2010,
        hqAddress:
          "Rio de Janeiro, Brazil (Rua do Catete, 359); office in São Paulo (Morumbi)",
      },
      ownership: {
        parentGroup:
          "50/50 joint venture between Prosus (OLX Group) and Adevinta",
        subsidiaries: [
          "ZAP Imóveis",
          "Viva Real",
          "DataZAP+",
          "Altimus (autos SaaS)",
        ],
        mergers: [
          "2020: Acquisition of Grupo ZAP for R$2.9B (financed equally by JV partners)",
        ],
      },
      employees: {
        size: "Not specified",
        glassdoorScore: 0,
        cultureRatings: {},
        reviewCount: 0,
        lastUpdated: "2025-01-01",
      },
      funding: {
        stage: "Scaled category leader (JV) with multi-vertical footprint",
        raisedToDate: 2900000000,
        lastRound: {
          date: "2020",
          amount: 2900000000,
          investors: ["Prosus (OLX Group)", "Adevinta"],
        },
        valuation: 0,
        rounds: [
          {
            date: "2020",
            investor: "Prosus/Adevinta JV",
            amount: 2900000000,
            notes:
              "Acquisition of Grupo ZAP for R$2.9B (financed equally by JV partners)",
          },
        ],
      },
      businessModel: {
        monetization: [
          "B2B subscriptions and vendor-paid advertising (real estate)",
          "Buyer-paid service fee on horizontal pay-and-ship transactions",
          "Display/native advertising",
          "Dealer SaaS (Altimus)",
        ],
        tam: 36300000000,
        geography: ["Brazil (nationwide)"],
        brandPerception:
          "Leading online classifieds marketplace in Brazil with ~70% of real-estate portal visits",
        arpuEstimateUsd: null,
        sam: 500000000,
        assumptionNotes:
          "TAM includes E-commerce US$36.3B (2025 Brazil); Digital ads US$14.3B (2024)→US$34.4B (2030); Recommerce ~US$3.66B (2025)",
      },
      productTechnology: {
        featureSetSummary: [
          "OLX horizontal: listings, chat, online pay & ship, buyer protection",
          "Real estate: ZAP/Viva/OLX Imóveis with cross-posting, pro tools, DataZAP+ analytics, FipeZAP indices",
          "Autos: classifieds plus Altimus dealer SaaS",
          "Ecosystem events: Conecta Imobi / Conecta Autos",
        ],
        techStack: {
          frontend: "React/Next.js",
          backend: "Modern JS/Node and services",
          infra: "Not fully disclosed publicly",
          aiMlUsage: [
            "DataZAP+ AVMs and pricing models",
            "portal data feeding FipeZAP indices",
          ],
        },
        performance: {
          webVisitsMonthly: 83000000,
          androidInstalls: "Not specified",
          pagesPerVisit: null,
          bounceRate: null,
          lastObserved: "Aug-2025",
        },
      },
      traction: {
        sessions: 83200000,
        monthlyUsers: 55000000,
        vendorOrListingCount: 60000000,
        engagement: {
          retentionRate: null,
          usageFrequency: null,
        },
      },
      risksDetail: {
        regulatory: [
          "LGPD enforcement tightening (ANPD sanctions framework, SCCs, investigations)",
          "CADE scrutiny on future M&A",
        ],
        technical: [
          "Fraud/abuse and payments risk in P2P transactions",
          "Data governance and security obligations for FipeZAP/DataZAP datasets",
        ],
        competitive: [
          "Time/attention and ad share competition vs. MercadoLibre/Shopee/Amazon",
          "Vertical-specific challengers (e.g., QuintoAndar, Webmotors)",
        ],
        dependencies: [
          "Real estate revenue concentration",
          "JV governance (50/50) potentially slowing certain pivots",
        ],
      },
      opportunitiesDetail: {
        growthLevers: [
          "Expand buyer-fee adoption and optimize take-rates",
          "Monetize DataZAP+ deeper (developer/lender tools, consumer-facing pricing tools)",
          "Grow dealer SaaS (Altimus) ARR",
          "Expand pro tooling and VPA in real estate",
        ],
        featureWhiteSpaces: [
          "End-to-end rental journey (KYC, insurance, deposit products)",
          "Expanded protection/escrow for higher-ticket horizontals",
          "Seller financing/BNPL adjacencies within pay-and-ship",
        ],
        moats: [
          "Network effects at national scale",
          "Embedded data assets (FipeZAP, AVMs)",
          "Sticky pro integrations (XML/CRM), multi-portal syndication",
        ],
      },
      insights: {
        tamModel: {
          agenciesTotal: 120000,
          adoptionPct: 55,
          pfSharePct: 70,
          arpuRange: [180, 420] as [number, number],
        },
        benchmarks: {
          peers: [
            {
              name: "MercadoLibre",
              traffic: 89000000,
              proxyArpu: 320,
              notes: "E-commerce leader with classified segments",
            },
            {
              name: "imovelweb.com.br",
              traffic: 12000000,
              proxyArpu: 280,
              notes: "Real estate focused",
            },
            {
              name: "Webmotors",
              traffic: 15000000,
              proxyArpu: 190,
              notes: "Auto classifieds",
            },
          ],
        },
      },
      investmentFit: {
        stage: "Scaled category leader (JV) with multi-vertical footprint",
        valuationReasonableness:
          "Reasonable contingent on restoring margins from FY25 trough and sustaining low-teens top-line growth; comps would hinge on portal peers and local ad-tech multiples.",
        expectedReturnFactors: [
          "Fee-model uplift in horizontal",
          "ARPU expansion in real estate via VPA + data",
          "SaaS ARR growth in autos",
          "Cost discipline and operating leverage",
        ],
        keyMilestones: [
          "Paying-lister trends and churn in real estate",
          "GMV and take-rate progression post buyer-fee shift",
          "Traffic share vs. e-commerce giants",
          "Compliance strengthening under LGPD",
        ],
      },
      compliance: {
        pdplStatus: "LGPD compliance ongoing - enforcement tightening",
        advertisingPermitIntegration: "Not specified",
        policyLinks: [],
      },
      insights: {
        liquidity: {
          responseSlaPct: null,
          duplicateRate: null,
          deListTimeDays: null,
          listingsByArea: [],
        },
        leadQuality: {
          qualifiedRatio: null,
          brokerAcceptRate: null,
        },
        mortgageAttach: {
          preapprovalRate: null,
          lendersIntegrated: null,
          tatHours: null,
        },
        tamModel: {
          agenciesTotal: null,
          adoptionPct: null,
          pfSharePct: 70,
          arpuRange: [null, null],
        },
        benchmarks: {
          peers: [],
        },
      },
      evidenceRefs: [
        "exame-interview-2023",
        "similarweb-aug-2025",
        "prosus-commentary-fy25",
        "cade-approval-2020",
      ],
      uncertainty: [
        "Revenue estimates based on company interview rather than official filings",
        "Market share percentages from third-party sources",
        "Exact tech stack details not fully disclosed",
        "ARPU and engagement metrics not publicly available",
      ],
    };

    this.marketplaceProfiles.set(olxBrasilProfile.id, olxBrasilProfile);

    // Create sample forum evidence for Property Finder (portal-1)
    const propertyFinderForums: ForumEvidence[] = [
      {
        id: "forum-1",
        portalId: "portal-1",
        country: "AE",
        forumId: "ae_propertycommunity",
        forumName: "Property Community UAE",
        threadUrl:
          "https://www.propertycommunity.ae/forums/dubai-real-estate/property-finder-vs-bayut-which-one-is-better",
        threadTitle: "Property Finder vs Bayut - which one is better?",
        postedAt: new Date("2025-09-15"),
        lastActiveAt: new Date("2025-09-18"),
        quote:
          "Property Finder has better filters and more detailed listings than Bayut.",
        sentiment: "positive",
        drivers: ["filters", "coverage"],
        activity: "high",
        confidence: 0.85,
        lang: "en",
        createdAt: new Date(),
      },
      {
        id: "forum-2",
        portalId: "portal-1",
        country: "AE",
        forumId: "ae_dubaiforums",
        forumName: "Dubai Forums",
        threadUrl:
          "https://www.dubaiforums.com/threads/property-finder-outdated-listings.html",
        threadTitle: "Property Finder - outdated listings problem",
        postedAt: new Date("2025-09-10"),
        lastActiveAt: new Date("2025-09-16"),
        quote:
          "Half the ads on Property Finder are no longer valid or outdated.",
        sentiment: "negative",
        drivers: ["outdated_listings", "duplicate_ads"],
        activity: "high",
        confidence: 0.78,
        lang: "en",
        createdAt: new Date(),
      },
      {
        id: "forum-3",
        portalId: "portal-1",
        country: "AE",
        forumId: "ae_expatwoman",
        forumName: "ExpatWoman Dubai",
        threadUrl: "https://www.expatwoman.com/forums/property-finder-reviews",
        threadTitle: "Anyone used Property Finder recently?",
        postedAt: new Date("2025-09-05"),
        lastActiveAt: new Date("2025-09-12"),
        quote:
          "Great app for finding properties but agents don't always respond quickly.",
        sentiment: "neutral",
        drivers: ["app_performance", "agent_response"],
        activity: "medium",
        confidence: 0.72,
        lang: "en",
        createdAt: new Date(),
      },
      {
        id: "forum-4",
        portalId: "portal-1",
        country: "UK",
        forumId: "uk_property118",
        forumName: "Property118",
        threadUrl:
          "https://www.property118.com/property-finder-uae-expansion-uk/",
        threadTitle: "Property Finder UAE looking to expand to UK market",
        postedAt: new Date("2025-08-28"),
        lastActiveAt: new Date("2025-09-02"),
        quote:
          "Property Finder's UAE success with strong search features could work well here.",
        sentiment: "positive",
        drivers: ["filters", "market_expansion"],
        activity: "medium",
        confidence: 0.68,
        lang: "en",
        createdAt: new Date(),
      },
      {
        id: "forum-5",
        portalId: "portal-1",
        country: "AE",
        forumId: "ae_reddit_dubai",
        forumName: "Reddit r/dubai",
        threadUrl:
          "https://www.reddit.com/r/dubai/comments/xyz/property_finder_vs_dubizzle",
        threadTitle: "Property Finder vs Dubizzle for apartment hunting?",
        postedAt: new Date("2025-09-20"),
        lastActiveAt: new Date("2025-09-21"),
        quote:
          "Property Finder UI is cleaner but some listings have bait pricing issues.",
        sentiment: "negative",
        drivers: ["bait_pricing", "ui_design"],
        activity: "high",
        confidence: 0.81,
        lang: "en",
        createdAt: new Date(),
      },
    ];

    propertyFinderForums.forEach((forum) => {
      this.forumEvidences.set(forum.id, forum);
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const plan = insertUser.plan || "free";
    const features = insertUser.features || getPlanFeatures(plan);

    const user: User = {
      ...insertUser,
      id,
      password: hashedPassword,
      role: insertUser.role || "viewer",
      plan,
      seatsUsed: insertUser.seatsUsed || 1,
      seatsLimit: insertUser.seatsLimit || 1,
      billingEmail: insertUser.billingEmail || null,
      stripeCustomerId: insertUser.stripeCustomerId || null,
      subscriptionStatus: insertUser.subscriptionStatus || "active",
      subscriptionEndsAt: insertUser.subscriptionEndsAt || null,
      features,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async verifyUserCredentials(
    username: string,
    password: string,
  ): Promise<User | null> {
    const user = await this.getUserByUsername(username);
    if (!user) {
      return null;
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return null;
    }

    return user;
  }

  // Brand methods
  async getBrand(id: string): Promise<Brand | undefined> {
    return this.brands.get(id);
  }

  async getAllBrands(): Promise<Brand[]> {
    return Array.from(this.brands.values());
  }

  async createBrand(insertBrand: InsertBrand): Promise<Brand> {
    const id = randomUUID();
    const brand: Brand = {
      ...insertBrand,
      id,
      logoUrl: insertBrand.logoUrl || null,
      description: insertBrand.description || null,
      founded: insertBrand.founded || null,
      headquarters: insertBrand.headquarters || null,
    };
    this.brands.set(id, brand);
    return brand;
  }

  // Portal methods
  async getPortal(id: string): Promise<Portal | undefined> {
    return this.portals.get(id);
  }

  async getAllPortals(): Promise<Portal[]> {
    return Array.from(this.portals.values());
  }

  async getPortalsByBrand(brandId: string): Promise<Portal[]> {
    return Array.from(this.portals.values()).filter(
      (portal) => portal.brandId === brandId,
    );
  }

  async createPortal(insertPortal: InsertPortal): Promise<Portal> {
    const id = randomUUID();
    const portal: Portal = {
      ...insertPortal,
      id,
      brandId: insertPortal.brandId || null,
      logoUrl: insertPortal.logoUrl || null,
      domains: insertPortal.domains as string[],
      assets: insertPortal.assets as {
        faviconUrl?: string;
        logoUrl?: string;
      } | null,
    };
    this.portals.set(id, portal);
    return portal;
  }

  // Portfolio methods
  async getPortfolio(id: string): Promise<Portfolio | undefined> {
    return this.portfolios.get(id);
  }

  async getPortfoliosByUser(userId: string): Promise<Portfolio[]> {
    return Array.from(this.portfolios.values()).filter(
      (portfolio) => portfolio.ownerUserId === userId,
    );
  }

  async createPortfolio(insertPortfolio: InsertPortfolio): Promise<Portfolio> {
    const id = randomUUID();
    const portfolio: Portfolio = {
      ...insertPortfolio,
      id,
      description: insertPortfolio.description || null,
      ownerUserId: insertPortfolio.ownerUserId || null,
      personaHint: insertPortfolio.personaHint || null,
      portalIds: insertPortfolio.portalIds as string[],
      createdAt: new Date(),
    };
    this.portfolios.set(id, portfolio);
    return portfolio;
  }

  // Snapshot methods
  async getSnapshot(id: string): Promise<Snapshot | undefined> {
    return this.snapshots.get(id);
  }

  async getLatestSnapshotByPortal(
    portalId: string,
  ): Promise<Snapshot | undefined> {
    const portalSnapshots = Array.from(this.snapshots.values())
      .filter((snapshot) => snapshot.portalId === portalId)
      .sort((a, b) => new Date(b.asOf).getTime() - new Date(a.asOf).getTime());

    return portalSnapshots[0];
  }

  async getSnapshotsByPortal(portalId: string): Promise<Snapshot[]> {
    return Array.from(this.snapshots.values())
      .filter((snapshot) => snapshot.portalId === portalId)
      .sort((a, b) => new Date(b.asOf).getTime() - new Date(a.asOf).getTime());
  }

  async getAllSnapshots(): Promise<Snapshot[]> {
    return Array.from(this.snapshots.values());
  }

  async createSnapshot(insertSnapshot: InsertSnapshot): Promise<Snapshot> {
    const id = randomUUID();
    const snapshot: Snapshot = {
      ...insertSnapshot,
      id,
      portalId: insertSnapshot.portalId || null,
      lqi: (insertSnapshot.lqi as any) || null,
      mei: (insertSnapshot.mei as any) || null,
      dshi: (insertSnapshot.dshi as any) || null,
      pfos: (insertSnapshot.pfos as any) || null,
    };
    this.snapshots.set(id, snapshot);
    return snapshot;
  }

  // Marketplace Profile methods
  async getMarketplaceProfile(
    portalId: string,
  ): Promise<MarketplaceProfile | undefined> {
    return Array.from(this.marketplaceProfiles.values()).find(
      (profile) => profile.portalId === portalId,
    );
  }

  async createMarketplaceProfile(
    insertProfile: InsertMarketplaceProfile,
  ): Promise<MarketplaceProfile> {
    const id = randomUUID();
    const profile: MarketplaceProfile = {
      ...insertProfile,
      id,
      portalId: insertProfile.portalId || null,
      employees: insertProfile.employees
        ? {
            ...insertProfile.employees,
            reviewCount: insertProfile.employees.reviewCount as
              | number
              | undefined,
            lastUpdated: insertProfile.employees.lastUpdated as
              | string
              | undefined,
          }
        : null,
      generalInfo: insertProfile.generalInfo
        ? {
            ...insertProfile.generalInfo,
            domains: insertProfile.generalInfo.domains as string[],
            languages: insertProfile.generalInfo.languages as string[],
            hqAddress: insertProfile.generalInfo.hqAddress as
              | string
              | undefined,
          }
        : null,
      ownership: insertProfile.ownership
        ? {
            parentGroup: insertProfile.ownership.parentGroup as
              | string
              | undefined,
            subsidiaries: insertProfile.ownership.subsidiaries as string[],
            mergers: insertProfile.ownership.mergers as string[],
          }
        : null,
      funding: insertProfile.funding
        ? {
            ...insertProfile.funding,
            lastRound: insertProfile.funding.lastRound
              ? {
                  ...insertProfile.funding.lastRound,
                  investors: insertProfile.funding.lastRound
                    .investors as string[],
                }
              : insertProfile.funding.lastRound,
            rounds: insertProfile.funding.rounds as
              | {
                  date: string;
                  investor: string;
                  amount: number;
                  notes?: string | undefined;
                }[]
              | undefined,
          }
        : null,
      businessModel: insertProfile.businessModel
        ? {
            ...insertProfile.businessModel,
            monetization: insertProfile.businessModel.monetization as string[],
            geography: insertProfile.businessModel.geography as string[],
            arpuEstimateUsd: insertProfile.businessModel.arpuEstimateUsd as
              | number
              | undefined,
            sam: insertProfile.businessModel.sam as number | undefined,
            assumptionNotes: insertProfile.businessModel.assumptionNotes as
              | string
              | undefined,
          }
        : null,
      productTechnology: insertProfile.productTechnology || null,
      traction: insertProfile.traction || null,
      risksDetail: insertProfile.risksDetail || null,
      opportunitiesDetail: insertProfile.opportunitiesDetail || null,
      investmentFit: insertProfile.investmentFit || null,
      compliance: insertProfile.compliance || null,
      insights: insertProfile.insights || null,
      evidenceRefs: insertProfile.evidenceRefs as string[] | null,
      uncertainty: insertProfile.uncertainty as string[] | null,
    };
    this.marketplaceProfiles.set(id, profile);
    return profile;
  }

  // Risk Assessment methods
  async getRiskAssessment(
    portalId: string,
  ): Promise<RiskAssessment | undefined> {
    return Array.from(this.riskAssessments.values()).find(
      (assessment) => assessment.portalId === portalId,
    );
  }

  async createRiskAssessment(
    insertAssessment: InsertRiskAssessment,
  ): Promise<RiskAssessment> {
    const id = randomUUID();
    const assessment: RiskAssessment = {
      ...insertAssessment,
      id,
      portalId: insertAssessment.portalId || null,
      assessmentDate: new Date(),
      financialMetrics: insertAssessment.financialMetrics
        ? {
            ...insertAssessment.financialMetrics,
            moatSignals: insertAssessment.financialMetrics
              .moatSignals as string[],
          }
        : null,
      risks: insertAssessment.risks
        ? {
            ...insertAssessment.risks,
            regulatory: insertAssessment.risks.regulatory
              ? {
                  ...insertAssessment.risks.regulatory,
                  issues: insertAssessment.risks.regulatory.issues as string[],
                }
              : insertAssessment.risks.regulatory,
            technical: insertAssessment.risks.technical
              ? {
                  ...insertAssessment.risks.technical,
                  issues: insertAssessment.risks.technical.issues as string[],
                }
              : insertAssessment.risks.technical,
            competitive: insertAssessment.risks.competitive
              ? {
                  ...insertAssessment.risks.competitive,
                  issues: insertAssessment.risks.competitive.issues as string[],
                }
              : insertAssessment.risks.competitive,
            market: insertAssessment.risks.market
              ? {
                  ...insertAssessment.risks.market,
                  issues: insertAssessment.risks.market.issues as string[],
                }
              : insertAssessment.risks.market,
          }
        : null,
      opportunities: insertAssessment.opportunities
        ? {
            ...insertAssessment.opportunities,
            expansionMarkets: insertAssessment.opportunities
              .expansionMarkets as string[],
          }
        : null,
    };
    this.riskAssessments.set(id, assessment);
    return assessment;
  }

  // Action Item methods
  async getActionItem(id: string): Promise<ActionItem | undefined> {
    return this.actionItems.get(id);
  }

  async getActionItemsByPortal(portalId: string): Promise<ActionItem[]> {
    return Array.from(this.actionItems.values())
      .filter((item) => item.portalId === portalId)
      .sort((a, b) => {
        const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
        return (
          priorityOrder[a.priority as keyof typeof priorityOrder] -
          priorityOrder[b.priority as keyof typeof priorityOrder]
        );
      });
  }

  async createActionItem(
    insertActionItem: InsertActionItem,
  ): Promise<ActionItem> {
    const id = randomUUID();
    const actionItem: ActionItem = {
      ...insertActionItem,
      id,
      portalId: insertActionItem.portalId || null,
      status: insertActionItem.status || "open",
      impactPoints: insertActionItem.impactPoints || null,
      owner: insertActionItem.owner || null,
      evidenceUrls: (insertActionItem.evidenceUrls as string[]) || null,
      howToFix: insertActionItem.howToFix || null,
      createdAt: new Date(),
    };
    this.actionItems.set(id, actionItem);
    return actionItem;
  }

  async updateActionItemStatus(
    id: string,
    status: string,
  ): Promise<ActionItem | undefined> {
    const actionItem = this.actionItems.get(id);
    if (actionItem) {
      actionItem.status = status;
      this.actionItems.set(id, actionItem);
    }
    return actionItem;
  }

  // Evidence methods
  async getEvidenceByClaimKey(claimKey: string): Promise<Evidence | undefined> {
    return Array.from(this.evidences.values()).find(
      (evidence) => evidence.claimKey === claimKey,
    );
  }

  async listEvidenceByPortal(portalId: string): Promise<Evidence[]> {
    return Array.from(this.evidences.values())
      .filter((evidence) => evidence.portalId === portalId)
      .sort(
        (a, b) =>
          new Date(b.dateObserved).getTime() -
          new Date(a.dateObserved).getTime(),
      );
  }

  async getAllEvidences(): Promise<Evidence[]> {
    return Array.from(this.evidences.values());
  }

  async upsertEvidence(insertEvidence: InsertEvidence): Promise<Evidence> {
    // Check if evidence with this claimKey already exists
    const existing = await this.getEvidenceByClaimKey(insertEvidence.claimKey);

    if (existing) {
      // Update existing evidence
      const updated: Evidence = {
        ...existing,
        ...insertEvidence,
        verificationStatus:
          insertEvidence.verificationStatus || existing.verificationStatus,
        dateObserved: new Date(),
      };
      this.evidences.set(existing.id, updated);
      return updated;
    } else {
      // Create new evidence
      const id = randomUUID();
      const evidence: Evidence = {
        ...insertEvidence,
        id,
        portalId: insertEvidence.portalId || null,
        verificationStatus: insertEvidence.verificationStatus || "unverified",
        tags: (insertEvidence.tags || []) as string[],
        dateObserved: new Date(),
      };
      this.evidences.set(id, evidence);
      return evidence;
    }
  }

  async coverageForKeys(
    keys: string[],
  ): Promise<{ total: number; evidenced: number; missingKeys: string[] }> {
    const evidenceKeys = Array.from(this.evidences.values()).map(
      (e) => e.claimKey,
    );
    const missingKeys = keys.filter((key) => !evidenceKeys.includes(key));

    return {
      total: keys.length,
      evidenced: keys.length - missingKeys.length,
      missingKeys,
    };
  }

  // News methods
  async getNewsItem(id: string): Promise<NewsItem | undefined> {
    return this.newsItems.get(id);
  }

  async getNewsForPortal(
    portalId: string,
    filters?: NewsFilters,
  ): Promise<{ items: NewsItem[]; nextCursor?: string }> {
    let items = Array.from(this.newsItems.values()).filter(
      (item) => item.portals?.some((portal) => portal.id === portalId) || false,
    );

    // Apply filters
    if (filters?.topics && filters.topics.length > 0) {
      items = items.filter(
        (item) =>
          item.topics?.some((topic) => filters.topics!.includes(topic)) ||
          false,
      );
    }

    if (filters?.regions && filters.regions.length > 0) {
      items = items.filter(
        (item) =>
          item.regions?.some((region) => filters.regions!.includes(region)) ||
          false,
      );
    }

    if (filters?.countries && filters.countries.length > 0) {
      items = items.filter(
        (item) =>
          item.countries?.some((country) =>
            filters.countries!.includes(country),
          ) || false,
      );
    }

    if (filters?.since) {
      const sinceDate = new Date(filters.since);
      items = items.filter((item) => new Date(item.publishedAt) >= sinceDate);
    }

    // Sort items
    const sort = filters?.sort || "new";
    if (sort === "top") {
      items = items.sort((a, b) => (b.rankScore || 0) - (a.rankScore || 0));
    } else {
      items = items.sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
      );
    }

    const limit = filters?.limit || 30;
    const limitedItems = items.slice(0, limit);

    return {
      items: limitedItems,
      nextCursor: items.length > limit ? `cursor_${limit}` : undefined,
    };
  }

  async getGlobalNews(
    filters?: GlobalNewsFilters,
  ): Promise<{ items: NewsItem[]; nextCursor?: string }> {
    let items = Array.from(this.newsItems.values());

    // Apply filters
    if (filters?.regions && filters.regions.length > 0) {
      items = items.filter(
        (item) =>
          item.regions?.some((region) => filters.regions!.includes(region)) ||
          false,
      );
    }

    if (filters?.countries && filters.countries.length > 0) {
      items = items.filter(
        (item) =>
          item.countries?.some((country) =>
            filters.countries!.includes(country),
          ) || false,
      );
    }

    if (filters?.portals && filters.portals.length > 0) {
      items = items.filter(
        (item) =>
          item.portals?.some((portal) =>
            filters.portals!.includes(portal.id),
          ) || false,
      );
    }

    if (filters?.topics && filters.topics.length > 0) {
      items = items.filter(
        (item) =>
          item.topics?.some((topic) => filters.topics!.includes(topic)) ||
          false,
      );
    }

    // Sort items
    const sort = filters?.sort || "new";
    if (sort === "top") {
      items = items.sort((a, b) => (b.rankScore || 0) - (a.rankScore || 0));
    } else {
      items = items.sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
      );
    }

    const limit = filters?.limit || 50;
    const limitedItems = items.slice(0, limit);

    return {
      items: limitedItems,
      nextCursor: items.length > limit ? `cursor_${limit}` : undefined,
    };
  }

  async createNewsItem(insertNewsItem: InsertNewsItem): Promise<NewsItem> {
    const newsItem: NewsItem = {
      ...insertNewsItem,
      isPaywalled: insertNewsItem.isPaywalled || false,
      lang: insertNewsItem.lang || "en",
      originalLang: insertNewsItem.originalLang || "en",
      rankScore: insertNewsItem.rankScore || 0,
      clusterSize: insertNewsItem.clusterSize || 1,
      topics: insertNewsItem.topics || [],
      entities: insertNewsItem.entities || [],
      portals: insertNewsItem.portals || [],
      regions: insertNewsItem.regions || [],
      countries: insertNewsItem.countries || [],
      flags: insertNewsItem.flags || {},
      clusterId: insertNewsItem.clusterId || null,
      publishedAt:
        typeof insertNewsItem.publishedAt === "string"
          ? new Date(insertNewsItem.publishedAt)
          : insertNewsItem.publishedAt,
      firstSeenAt:
        typeof insertNewsItem.firstSeenAt === "string"
          ? new Date(insertNewsItem.firstSeenAt)
          : insertNewsItem.firstSeenAt,
    };

    this.newsItems.set(newsItem.id, newsItem);
    return newsItem;
  }

  // Plans & Billing Methods
  async getPlan(planKey: PlanKey): Promise<Plan | undefined> {
    return Array.from(this.plans.values()).find(
      (plan) => plan.planKey === planKey,
    );
  }

  async getAllPlans(): Promise<Plan[]> {
    return Array.from(this.plans.values()).sort(
      (a, b) => a.sortOrder - b.sortOrder,
    );
  }

  async createPlan(insertPlan: InsertPlan): Promise<Plan> {
    const plan: Plan = {
      id: randomUUID(),
      ...insertPlan,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.plans.set(plan.id, plan);
    return plan;
  }

  async updateUserPlan(
    userId: string,
    planKey: PlanKey,
    features?: any,
  ): Promise<User | undefined> {
    const user = this.users.get(userId);
    if (!user) return undefined;

    const plan = await this.getPlan(planKey);
    if (!plan) return undefined;

    const updatedUser: User = {
      ...user,
      plan: planKey,
      seatsLimit: plan.seatsIncluded,
      features: features || plan.features,
      updatedAt: new Date(),
    };

    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  async getUserWithFeatures(userId: string): Promise<User | undefined> {
    return this.users.get(userId);
  }

  // Billing Events
  async createBillingEvent(
    insertEvent: InsertBillingEvent,
  ): Promise<BillingEvent> {
    const event: BillingEvent = {
      id: randomUUID(),
      ...insertEvent,
      createdAt: new Date(),
    };

    this.billingEvents.set(event.id, event);
    return event;
  }

  async getBillingEventsByUser(userId: string): Promise<BillingEvent[]> {
    return Array.from(this.billingEvents.values())
      .filter((event) => event.userId === userId)
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  // Telemetry
  async createTelemetryEvent(
    insertEvent: InsertTelemetryEvent,
  ): Promise<TelemetryEvent> {
    const event: TelemetryEvent = {
      id: randomUUID(),
      ...insertEvent,
      createdAt: new Date(),
    };

    this.telemetryEvents.set(event.id, event);
    return event;
  }

  async getTelemetryEventsByUser(
    userId: string,
    limit: number = 100,
  ): Promise<TelemetryEvent[]> {
    return Array.from(this.telemetryEvents.values())
      .filter((event) => event.userId === userId)
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime())
      .slice(0, limit);
  }

  // Forum Evidence
  async getForumEvidence(
    portalId: string,
    country?: string,
    limit: number = 5,
  ): Promise<ForumEvidence[]> {
    let forums = Array.from(this.forumEvidences.values()).filter(
      (f) => f.portalId === portalId,
    );

    if (country) {
      forums = forums.filter((f) => f.country === country);
    }

    // Sort by confidence DESC, then by lastActiveAt DESC
    forums.sort((a, b) => {
      const confidenceDiff = b.confidence - a.confidence;
      if (confidenceDiff !== 0) return confidenceDiff;

      const aTime = a.lastActiveAt
        ? a.lastActiveAt.getTime()
        : a.postedAt.getTime();
      const bTime = b.lastActiveAt
        ? b.lastActiveAt.getTime()
        : b.postedAt.getTime();
      return bTime - aTime;
    });

    // Dedupe by forumId (keep highest confidence per forum)
    const seenForums = new Set<string>();
    const deduped = forums.filter((f) => {
      if (seenForums.has(f.forumId)) return false;
      seenForums.add(f.forumId);
      return true;
    });

    return deduped.slice(0, limit);
  }

  async getForumDrivers(
    portalId: string,
    window: string = "90d",
  ): Promise<{
    positive: { driver: string; count: number }[];
    negative: { driver: string; count: number }[];
  }> {
    // Parse window (e.g., "90d" means last 90 days)
    const days = parseInt(window.replace("d", ""));
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const forums = Array.from(this.forumEvidences.values())
      .filter((f) => f.portalId === portalId)
      .filter((f) => f.postedAt >= cutoffDate);

    // Count drivers by sentiment
    const positiveDrivers = new Map<string, number>();
    const negativeDrivers = new Map<string, number>();

    for (const forum of forums) {
      const driverMap =
        forum.sentiment === "positive"
          ? positiveDrivers
          : forum.sentiment === "negative"
            ? negativeDrivers
            : null;

      if (driverMap) {
        for (const driver of forum.drivers) {
          driverMap.set(driver, (driverMap.get(driver) || 0) + 1);
        }
      }
    }

    // Convert to sorted arrays (top 2)
    const toArray = (map: Map<string, number>) =>
      Array.from(map.entries())
        .map(([driver, count]) => ({ driver, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 2);

    return {
      positive: toArray(positiveDrivers),
      negative: toArray(negativeDrivers),
    };
  }

  async createForumEvidence(
    insertEvidence: InsertForumEvidence,
  ): Promise<ForumEvidence> {
    const evidence: ForumEvidence = {
      id: randomUUID(),
      ...insertEvidence,
      createdAt: new Date(),
    };

    this.forumEvidences.set(evidence.id, evidence);
    return evidence;
  }
}

import { DbStorage } from "./dbStorage";

export const storage = new DbStorage();
