import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, numeric, jsonb, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull(),
  role: text("role").notNull().default("viewer"),
  plan: text("plan").notNull().default("free"), // free, pro_single, pro_country, regional_global
  seatsUsed: integer("seats_used").notNull().default(1),
  seatsLimit: integer("seats_limit").notNull().default(1),
  billingEmail: text("billing_email"),
  stripeCustomerId: text("stripe_customer_id"),
  subscriptionStatus: text("subscription_status").default("active"), // active, past_due, canceled, paused
  subscriptionEndsAt: timestamp("subscription_ends_at"),
  features: jsonb("features").$type<{
    news: boolean;
    compare: boolean;
    evidence: boolean;
    cohortScope: 'country_only' | 'limited' | 'country_region' | 'all';
    refreshCadence: 'none' | 'monthly' | 'weekly' | 'daily';
    maxCompetitors: number;
    apiEnabled: boolean;
    exportsEnabled: boolean;
  }>().default({
    news: false,
    compare: false,
    evidence: false,
    cohortScope: 'country_only',
    refreshCadence: 'none',
    maxCompetitors: 0,
    apiEnabled: false,
    exportsEnabled: false
  }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const refreshTokens = pgTable("refresh_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  token: text("token").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
});

export const brands = pgTable("brands", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  logoUrl: text("logo_url"),
  description: text("description"),
  founded: integer("founded"),
  headquarters: text("headquarters"),
});

export const portals = pgTable("portals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  brandId: varchar("brand_id").references(() => brands.id),
  name: text("name").notNull(),
  domains: jsonb("domains").notNull().$type<string[]>(),
  countryCode: text("country_code").notNull(),
  logoUrl: text("logo_url"),
  assets: jsonb("assets").$type<{ faviconUrl?: string; logoUrl?: string }>(),
});

export const portfolios = pgTable("portfolios", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  ownerUserId: varchar("owner_user_id").references(() => users.id),
  personaHint: text("persona_hint"),
  portalIds: jsonb("portal_ids").notNull().$type<string[]>(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const snapshots = pgTable("snapshots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  portalId: varchar("portal_id").references(() => portals.id),
  asOf: timestamp("as_of").notNull(),
  lqi: jsonb("lqi").$type<{
    // Root metadata
    portal: string;
    country: string;
    as_of: string;
    sample_size: number;
    
    // Raw samples (0-1 percentages for rates)
    samples: {
      total_listings: number;
      photo_count_median: number;
      image_quality_mean: number;
      brightness_mean: number;
      pct_low_res_images: number | null;
      pct_listings_watermarked: number;
      pct_listings_with_privacy_exposure: number;
      pct_listings_with_render: number;
      core_room_coverage_share_4of4: number;
      core_room_coverage_share_3plus: number;
      pct_with_exterior: number;
      pct_with_floorplan: number | null;
      pct_with_vt360: number | null;
      pct_with_video: number | null;
      freshness_mean: number;
      desc_word_count_median: number;
      grammar_errors_mean: number;
      dup_intra_rate_mean: number | null;
    };
    
    // Distributions
    distributions: {
      image_quality_distribution: {
        "0_3": number;
        "3_6": number;
        "6_8": number;
        "8_10": number;
      };
      freshness_distribution: {
        fresh_pct: number;
        recent_pct: number;
        stale_pct: number;
      };
      duplication_breakdown: {
        dup_ratio: number | null;
        cluster_ratio: number | null;
        exact: number;
        near: number;
        suspected: number;
      };
    };
    
    // Components (0-100 derived scores)
    components: {
      image_quality: number;
      image_diversity: number;
      watermark: number;
      privacy: number;
      render_labeling: number;
      exterior_mix: number;
      freshness: number;
      copy_quality: number;
      media_richness: number | null;
      dup_intra: number | null;
      low_resolution: number | null;
      schema_markup: number | null;
    };
    
    // Overall LQI score
    lqi_overall: number;
    confidence: "Low" | "Medium" | "High";
    
    // Top issues (array)
    top_issues: Array<{
      issue: string;
      evidence: string;
      recommended_action: string;
      estimated_uplift_points: number;
      assumptions: string;
    }>;
    
    // Meta information
    meta: {
      weights_used: Record<string, number>;
      weight_sum_used: number;
      missing_fields: string[];
      notes: string;
      flags: string[];
      confidence_factors: {
        sample_size: number;
        missing_ratio: number;
        recency_days: number;
      };
    };
    
    // Server-attached
    percentile: number;
    trend: number;
  }>(),
  mei: jsonb("mei").$type<{
    score: number;               // computed with weights below
    percentile: number;
    trend: number;
    cohortLabel?: string;
    confidence?: "low" | "medium" | "high";
    lastRefreshedAt?: string;
    evidenceCount?: number;
    weights: { consumers: number; agents: number; employees: number }; // sums to 1

    components: {
      consumers: {
        perceivedSentiment: number; // 0–10 (stored composite)
        inputs: {
          ios: number; android: number; trustpilot: number;       // 0–5 stars
          counts?: { ios?: number; android?: number; trustpilot?: number };
          lastObserved?: string;
        };
      };
      agents: {
        satisfaction: number;  // CSAT 0–10 (stored composite)
        efficiency?: number;   // optional legacy field, not used in composite unless you map it
        ops?: { responseSlaPct?: number; ttfReplyMin?: number; leadAcceptPct?: number; churnPct?: number };
        sampleSize?: number;
        lastObserved?: string;
      };
      employees: {
        glassdoor: number;     // 0–5
        satisfaction: number;  // 0–10 normalized composite you persist
        culture?: { workLife?: number; culture?: number; career?: number; compensation?: number }; // 0–5
        counts?: { reviews?: number };
        lastObserved?: string;
      };

      // DEPRECATED for scoring — keep for display only (optional)
      mediaSignals?: { imagesAvg?: number; videoPct?: number; tourPct?: number };
    };

    evidenceRefs?: string[];   // claimKeys per cohort/source
    uncertainty?: string[];    // e.g., "Agent CSAT sample skewed to top 20 agencies"
  }>(),
  dshi: jsonb("dshi").$type<{
    score: number;
    percentile: number;
    trend: number;
    cohortLabel?: string;
    confidence?: "low" | "medium" | "high";
    lastRefreshedAt?: string;
    evidenceCount?: number;
    components: {
      performance: { mobilePassRate: number; desktopPassRate: number; cwvScore: number };
      seoMarketing: {
        organicReach: { keywordsAll: number; keywordsTop3: number; trafficEstimates: number; trafficValue: number };
        backlinkHealth: { dr: number; refDomains: number; backlinks: number };
        indexability: { coverageErrors: number; robotsDisallows: string[] };
        aiSurfaces: { aio: number; chatgpt: number; copilot: number };
      };
    };
  }>(),
  pfos: jsonb("pfos").$type<{
    score: number;
    percentile: number;
    trend: number;
    cohortLabel?: string;
    confidence?: "low" | "medium" | "high";
    lastRefreshedAt?: string;
    evidenceCount?: number;
    facets: {
      navigationClarity: number;
      leadCtas: number;
      accessibility: number;
      mobileResponsiveness: number;
      searchInnovation: number;
      mediaRichness: number;
      duplicationHandling: number;
    };
    monetizationSignals: {
      displayAds: boolean;
      featuredBadges: boolean;
      accountPromos: boolean;
      leadActionsGated: boolean;
    };
  }>(),
  tsqi: jsonb("tsqi").$type<{
    score: number;
    percentile: number;
    trend: number;
    cohortLabel?: string;
    confidence?: "low" | "medium" | "high";
    lastRefreshedAt?: string;
    evidenceCount?: number;
    components: {
      contentModeration: { qualityScore: number; flaggedRate: number; responseTime: number };
      fraudPrevention: { verificationRate: number; reportedScams: number; blockedAgents: number };
      privacyCompliance: { gdprScore: number; dataHandling: number; userControl: number };
      disputeResolution: { avgResolutionDays: number; satisfactionScore: number; escalationRate: number };
    };
  }>(),
  gppi: jsonb("gppi").$type<{
    score: number;
    percentile: number;
    trend30d: number;
    trend90d: number;
    weights: {
      lqi: number;
      mei: number;
      dshi: number;
      pfos: number;
      tsqi: number;
    };
    computation: {
      calculatedAt: string;
      method: string;
      version: string;
    };
    benchmarks?: {
      categoryMedian?: number;
      quartiles?: { q1: number; q2: number; q3: number };
      rankVsPeers?: number;
    };
  }>(),
});

export const marketplaceProfiles = pgTable("marketplace_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  portalId: varchar("portal_id").references(() => portals.id),
  
  // existing fields (enhanced with optional fields)
  generalInfo: jsonb("general_info").$type<{
    name: string;
    logo: string;
    country: string;
    domains: string[];
    languages: string[];
    yearFounded: number;
    hqAddress?: string;
  }>(),
  ownership: jsonb("ownership").$type<{
    parentGroup?: string;
    subsidiaries: string[];
    mergers: string[];
  }>(),
  employees: jsonb("employees").$type<{
    size: string;
    glassdoorScore: number;
    cultureRatings: { [key: string]: number };
    reviewCount?: number;
    lastUpdated?: string;
  }>(),
  funding: jsonb("funding").$type<{
    stage: string;
    raisedToDate: number;
    lastRound: { date: string; amount: number; investors: string[] };
    valuation: number;
    rounds?: { date: string; investor: string; amount: number; notes?: string }[];
  }>(),
  businessModel: jsonb("business_model").$type<{
    monetization: string[];
    tam: number;
    geography: string[];
    brandPerception: string;
    arpuEstimateUsd?: number;
    sam?: number;
    assumptionNotes?: string;
  }>(),

  // NEW optional blocks (all jsonb)
  productTechnology: jsonb("product_technology").$type<{
    featureSetSummary: string[];
    techStack?: {
      frontend?: string;
      backend?: string;
      infra?: string;
      aiMlUsage?: string[];
    };
    performance?: {
      androidInstalls?: string | number;
      webVisitsMonthly?: number;
      pagesPerVisit?: number;
      bounceRate?: number;
      lastObserved?: string;
    };
  }>(),
  traction: jsonb("traction").$type<{
    sessions?: number;
    monthlyUsers?: number | null;
    vendorOrListingCount?: number;
    engagement?: {
      retentionRate?: number | null;
      usageFrequency?: number | null;
    };
  }>(),
  risksDetail: jsonb("risks_detail").$type<{
    regulatory: string[];
    technical: string[];
    competitive: string[];
    dependencies: string[];
  }>(),
  opportunitiesDetail: jsonb("opportunities_detail").$type<{
    growthLevers: string[];
    featureWhiteSpaces: string[];
    moats: string[];
  }>(),
  investmentFit: jsonb("investment_fit").$type<{
    stage: string;
    valuationReasonableness?: string;
    expectedReturnFactors: string[];
    keyMilestones: string[];
  }>(),
  compliance: jsonb("compliance").$type<{
    pdplStatus?: string;
    advertisingPermitIntegration?: string;
    policyLinks?: string[];
  }>(),
  insights: jsonb("insights").$type<{
    liquidity?: {
      responseSlaPct?: number;
      duplicateRate?: number;
      deListTimeDays?: number;
      listingsByArea?: { area: string; listings?: number; impressions?: number }[];
    };
    leadQuality?: {
      qualifiedRatio?: number;
      brokerAcceptRate?: number;
    };
    mortgageAttach?: {
      preapprovalRate?: number;
      lendersIntegrated?: number;
      tatHours?: number;
    };
    tamModel?: {
      agenciesTotal?: number;
      adoptionPct?: number;
      pfSharePct?: number;
      arpuRange?: [number, number];
    };
    benchmarks?: {
      peers?: { name: string; traffic?: number | null; proxyArpu?: number | null; notes?: string | null }[];
    };
  }>(),
  evidenceRefs: jsonb("evidence_refs").$type<string[] | undefined>(),
  uncertainty: jsonb("uncertainty").$type<string[] | undefined>(),
});

export const riskAssessments = pgTable("risk_assessments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  portalId: varchar("portal_id").references(() => portals.id),
  assessmentDate: timestamp("assessment_date").defaultNow(),
  regulatoryRisk: jsonb("regulatory_risk").$type<{
    score: number; // 0-10
    newsRegScore: number;
    communityScamScore: number;
    newsItems: number;
    scamRate: number;
  }>(),
  technicalRisk: jsonb("technical_risk").$type<{
    score: number; // 0-10
    dshiRisk: number;
    cwvRisk: number;
    pfosRisk: number;
    cwvPassRate: number;
  }>(),
  marketRisk: jsonb("market_risk").$type<{
    score: number; // 0-10
    lqiComponentRisk: number;
    meiNegRisk: number;
    negDriverRate: number;
  }>(),
  competitiveRisk: jsonb("competitive_risk").$type<{
    score: number; // 0-10
    deltaRisk: number;
    rankRisk: number;
    gppiDelta: number;
    percentile: number;
  }>(),
  overallRisk: jsonb("overall_risk").$type<{
    score: number; // 0-10
    label: "Low" | "Medium" | "High";
  }>(),
  confidence: jsonb("confidence").$type<{
    score: number; // 0-1
    label: "Low" | "Medium" | "High";
    newsCoverage: number;
    forumCoverage: number;
    cohortStrength: number;
    recency: number;
  }>(),
  portfolioValue: jsonb("portfolio_value").$type<{
    estimate: number;
    method: string;
  }>(),
  valuationMultiple: jsonb("valuation_multiple").$type<{
    estimate: number;
    method: string;
  }>(),
});

export const actionItems = pgTable("action_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  portalId: varchar("portal_id").references(() => portals.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  priority: text("priority").notNull(), // critical, high, medium, low
  effort: text("effort").notNull(), // low, medium, high
  impact: text("impact").notNull(), // low, medium, high
  indexAffected: text("index_affected").notNull(), // lqi, mei, dshi, pfos
  impactPoints: integer("impact_points"),
  owner: text("owner"),
  status: text("status").notNull().default("open"), // open, in_progress, completed, snoozed
  evidenceUrls: jsonb("evidence_urls").$type<string[]>(),
  howToFix: text("how_to_fix"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const evidences = pgTable("evidences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  portalId: varchar("portal_id").references(() => portals.id),
  claimKey: text("claim_key").notNull().unique(),
  sourceUrl: text("source_url").notNull(),
  sourceType: text("source_type").notNull(), // news, regulatory, site-scrape, vendor
  claimText: text("claim_text").notNull(),
  snippet: text("snippet").notNull(),
  confidenceLevel: real("confidence_level").notNull(), // 0.0 to 1.0
  dateObserved: timestamp("date_observed").notNull().defaultNow(),
  verificationStatus: text("verification_status").notNull().default("unverified"), // unverified, machine-verified, analyst-verified
  tags: jsonb("tags").$type<string[]>().default([]),
});

export const newsItems = pgTable("news_items", {
  id: varchar("id", { length: 40 }).primaryKey(),            // e.g., 'news_2025-09-28_abcd1234'
  title: varchar("title", { length: 512 }).notNull(),
  summary: varchar("summary", { length: 1000 }).notNull(),
  sourceName: varchar("source_name", { length: 128 }).notNull(),
  sourceUrl: varchar("source_url", { length: 1024 }).notNull(),
  isPaywalled: boolean("is_paywalled").default(false),
  publishedAt: timestamp("published_at", { withTimezone: true }).notNull(),
  firstSeenAt: timestamp("first_seen_at", { withTimezone: true }).notNull(),
  lang: varchar("lang", { length: 8 }).notNull().default('en'),
  originalLang: varchar("original_lang", { length: 8 }).default('en'),
  topics: jsonb("topics").$type<string[]>(),               // ["product","seo","legal",...]
  entities: jsonb("entities").$type<string[]>(),
  portals: jsonb("portals").$type<Array<{ id: string; match_reason: string; confidence: number }>>(),
  regions: jsonb("regions").$type<string[]>(),             // ["GB","US","GLOBAL"]
  countries: jsonb("countries").$type<string[]>(),         // ["GB","AE","CA"]
  rankScore: numeric("rank_score").default('0').$type<number>(),           // 0..1
  clusterId: varchar("cluster_id", { length: 24 }),
  clusterSize: integer("cluster_size").default(1),
  flags: jsonb("flags").$type<{ breaking?: boolean; affects_user_portal?: boolean }>(),
});

export const plans = pgTable("plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(), // "Free", "Pro", "Country", "Regional"
  planKey: text("plan_key").notNull().unique(), // free, pro_single, pro_country, regional_global
  description: text("description"),
  priceAnchor: text("price_anchor"), // "Starting at $12k/yr"
  seatsIncluded: integer("seats_included").notNull().default(1),
  features: jsonb("features").$type<{
    news: boolean;
    compare: boolean;
    evidence: boolean;
    cohortScope: 'country_only' | 'limited' | 'country_region' | 'all';
    refreshCadence: 'none' | 'monthly' | 'weekly' | 'daily';
    maxCompetitors: number;
    apiEnabled: boolean;
    exportsEnabled: boolean;
  }>().notNull(),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const billingEvents = pgTable("billing_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  eventType: text("event_type").notNull(), // checkout_initiated, payment_succeeded, subscription_updated, etc.
  planKey: text("plan_key"),
  stripeSessionId: text("stripe_session_id"),
  amount: integer("amount"), // in cents
  currency: text("currency").default("USD"),
  metadata: jsonb("metadata").$type<Record<string, any>>(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const telemetryEvents = pgTable("telemetry_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  eventType: text("event_type").notNull(), // upsell_shown, feature_clicked, etc.
  feature: text("feature"), // compare, evidence, news, actioncards
  context: text("context"), // where the event happened
  planKey: text("plan_key"),
  metadata: jsonb("metadata").$type<Record<string, any>>(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const forumEvidence = pgTable("forum_evidence", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  portalId: varchar("portal_id").references(() => portals.id).notNull(),
  country: text("country").notNull(), // FR, UK, ES, DE, US
  forumId: text("forum_id").notNull(), // fr_bulle_immobiliere, uk_property118, etc.
  forumName: text("forum_name").notNull(),
  threadUrl: text("thread_url").notNull(),
  threadTitle: text("thread_title").notNull(),
  postedAt: timestamp("posted_at").notNull(),
  lastActiveAt: timestamp("last_active_at"),
  quote: text("quote").notNull(), // ≤25 words representative quote
  sentiment: text("sentiment").notNull(), // positive, neutral, negative
  drivers: jsonb("drivers").$type<string[]>().notNull(), // outdated_listings, filters, coverage, etc.
  activity: text("activity").notNull(), // low, medium, high (forum-level activity)
  confidence: real("confidence").notNull(), // 0.0 to 1.0 display-only confidence
  lang: text("lang").notNull().default("en"), // fr, en, es, de
  createdAt: timestamp("created_at").defaultNow(),
});

// Forum Registry Type (in-memory config, not a database table)
export type ForumRegistry = {
  id: string;
  name: string;
  baseUrl: string;
  topic: string;
  audience: string;
  activity: "low" | "medium" | "high";
  country: string;
  allowed: boolean;
};

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  email: true,
  role: true,
  plan: true,
  seatsUsed: true,
  seatsLimit: true,
  billingEmail: true,
  features: true,
}).extend({
  plan: z.enum(['free', 'pro_single', 'pro_country', 'regional_global']).default('free'),
  features: z.object({
    news: z.boolean().default(false),
    compare: z.boolean().default(false),
    evidence: z.boolean().default(false),
    cohortScope: z.enum(['country_only', 'limited', 'country_region', 'all']).default('country_only'),
    refreshCadence: z.enum(['none', 'monthly', 'weekly', 'daily']).default('none'),
    maxCompetitors: z.number().min(0).default(0),
    apiEnabled: z.boolean().default(false),
    exportsEnabled: z.boolean().default(false)
  }).optional()
});

export const insertBrandSchema = createInsertSchema(brands).omit({
  id: true,
});

export const insertPortalSchema = createInsertSchema(portals).omit({
  id: true,
});

export const insertPortfolioSchema = createInsertSchema(portfolios).omit({
  id: true,
  createdAt: true,
});

export const insertSnapshotSchema = createInsertSchema(snapshots).omit({
  id: true,
});

export const insertMarketplaceProfileSchema = createInsertSchema(marketplaceProfiles).omit({
  id: true,
}).extend({
  evidenceRefs: z.array(z.string()).optional().default([]),
  uncertainty: z.array(z.string()).optional().default([]),
});

export const insertRiskAssessmentSchema = createInsertSchema(riskAssessments).omit({
  id: true,
  assessmentDate: true,
});

export const insertActionItemSchema = createInsertSchema(actionItems).omit({
  id: true,
  createdAt: true,
});

export const insertEvidenceSchema = createInsertSchema(evidences).omit({
  id: true,
  dateObserved: true,
}).extend({
  confidenceLevel: z.number().min(0).max(1),
  sourceUrl: z.string().url(),
  sourceType: z.enum(["news", "vendor", "site-scrape", "report", "filing", "social"]),
  verificationStatus: z.enum(["unverified", "machine-verified", "analyst-verified", "disputed"])
});

export const insertNewsItemSchema = createInsertSchema(newsItems).extend({
  id: z.string().min(1).max(40),
  sourceUrl: z.string().url(),
  publishedAt: z.string().datetime().or(z.date()),
  firstSeenAt: z.string().datetime().or(z.date()),
  rankScore: z.number().min(0).max(1).optional(),
  topics: z.array(z.string()).optional(),
  entities: z.array(z.string()).optional(),
  portals: z.array(z.object({
    id: z.string(),
    match_reason: z.string(),
    confidence: z.number().min(0).max(1)
  })).optional(),
  regions: z.array(z.string()).optional(),
  countries: z.array(z.string()).optional(),
  flags: z.object({
    breaking: z.boolean().optional(),
    affects_user_portal: z.boolean().optional()
  }).optional()
});

export const insertPlanSchema = createInsertSchema(plans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  planKey: z.enum(['free', 'pro_single', 'pro_country', 'regional_global']),
  features: z.object({
    news: z.boolean(),
    compare: z.boolean(),
    evidence: z.boolean(),
    cohortScope: z.enum(['country_only', 'limited', 'country_region', 'all']),
    refreshCadence: z.enum(['none', 'monthly', 'weekly', 'daily']),
    maxCompetitors: z.number().min(0),
    apiEnabled: z.boolean(),
    exportsEnabled: z.boolean()
  })
});

export const insertBillingEventSchema = createInsertSchema(billingEvents).omit({
  id: true,
  createdAt: true,
});

export const insertTelemetryEventSchema = createInsertSchema(telemetryEvents).omit({
  id: true,
  createdAt: true,
});

export const insertForumEvidenceSchema = createInsertSchema(forumEvidence).omit({
  id: true,
  createdAt: true,
}).extend({
  sentiment: z.enum(['positive', 'neutral', 'negative']),
  activity: z.enum(['low', 'medium', 'high']),
  confidence: z.number().min(0).max(1),
  quote: z.string().max(200), // ≤25 words ≈ 200 chars max
  threadUrl: z.string().url(),
  drivers: z.array(z.string()).min(1), // at least one driver
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertBrand = z.infer<typeof insertBrandSchema>;
export type Brand = typeof brands.$inferSelect;

export type InsertPortal = z.infer<typeof insertPortalSchema>;
export type Portal = typeof portals.$inferSelect;

export type InsertPortfolio = z.infer<typeof insertPortfolioSchema>;
export type Portfolio = typeof portfolios.$inferSelect;

export type InsertSnapshot = z.infer<typeof insertSnapshotSchema>;
export type Snapshot = typeof snapshots.$inferSelect;

export type InsertMarketplaceProfile = z.infer<typeof insertMarketplaceProfileSchema>;
export type MarketplaceProfile = typeof marketplaceProfiles.$inferSelect;

export type InsertRiskAssessment = z.infer<typeof insertRiskAssessmentSchema>;
export type RiskAssessment = typeof riskAssessments.$inferSelect;

export type InsertActionItem = z.infer<typeof insertActionItemSchema>;
export type ActionItem = typeof actionItems.$inferSelect;

export type InsertEvidence = z.infer<typeof insertEvidenceSchema>;
export type Evidence = typeof evidences.$inferSelect;

export type InsertNewsItem = z.infer<typeof insertNewsItemSchema>;
export type NewsItem = typeof newsItems.$inferSelect;

export type InsertPlan = z.infer<typeof insertPlanSchema>;
export type Plan = typeof plans.$inferSelect;

export type InsertBillingEvent = z.infer<typeof insertBillingEventSchema>;
export type BillingEvent = typeof billingEvents.$inferSelect;

export type InsertTelemetryEvent = z.infer<typeof insertTelemetryEventSchema>;
export type TelemetryEvent = typeof telemetryEvents.$inferSelect;

export type InsertForumEvidence = z.infer<typeof insertForumEvidenceSchema>;
export type ForumEvidence = typeof forumEvidence.$inferSelect;

// GPPI Types
export type GPPIScore = NonNullable<Snapshot['gppi']>;
export type GPPIWeights = GPPIScore['weights'];
export type GPPIBenchmarks = NonNullable<GPPIScore['benchmarks']>;

// Plan & Feature Types
export type PlanKey = 'free' | 'pro_single' | 'pro_country' | 'regional_global';
export type UserFeatures = NonNullable<User['features']>;
export type CohortScope = UserFeatures['cohortScope'];
export type RefreshCadence = UserFeatures['refreshCadence'];
