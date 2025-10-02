# Coraly GPPI Platform - Database Documentation

## Overview

The Coraly GPPI Platform uses PostgreSQL as its primary database, managed through Drizzle ORM for type-safe database interactions. The database supports enterprise-grade real estate marketplace analytics with comprehensive scoring metrics, user management, subscription tiers, and business intelligence capabilities.

**Database Technology**: PostgreSQL (Neon-hosted serverless)  
**ORM**: Drizzle ORM with TypeScript integration  
**Migration Tool**: Drizzle Kit

---

## Database Schema

### 1. Users Table (`users`)

Manages user accounts, authentication, subscription plans, and feature access.

| Column | Type | Description |
|--------|------|-------------|
| `id` | VARCHAR (UUID) | Primary key, auto-generated |
| `username` | TEXT | Unique username for login |
| `password` | TEXT | Hashed password |
| `email` | TEXT | User email address |
| `role` | TEXT | User role: viewer, operator, admin |
| `plan` | TEXT | Subscription tier: free, pro_single, pro_country, regional_global |
| `seatsUsed` | INTEGER | Number of seats currently used (default: 1) |
| `seatsLimit` | INTEGER | Maximum seats allowed (default: 1) |
| `billingEmail` | TEXT | Email for billing notifications (nullable) |
| `stripeCustomerId` | TEXT | Stripe customer ID for payments (nullable) |
| `subscriptionStatus` | TEXT | Status: active, past_due, canceled, paused |
| `subscriptionEndsAt` | TIMESTAMP | Subscription end date (nullable) |
| `features` | JSONB | Feature flags object (see below) |
| `createdAt` | TIMESTAMP | Account creation timestamp |
| `updatedAt` | TIMESTAMP | Last update timestamp |

**Features JSONB Structure**:
```typescript
{
  news: boolean,                    // Access to GPBI News
  compare: boolean,                 // Compare Studio access
  evidence: boolean,                // Evidence artifacts access
  cohortScope: string,             // country_only | limited | country_region | all
  refreshCadence: string,          // none | monthly | weekly | daily
  maxCompetitors: number,          // Max competitors in comparisons
  apiEnabled: boolean,             // API access
  exportsEnabled: boolean          // Export capabilities
}
```

---

### 2. Brands Table (`brands`)

Stores real estate marketplace brand/company information.

| Column | Type | Description |
|--------|------|-------------|
| `id` | VARCHAR (UUID) | Primary key |
| `name` | TEXT | Brand name |
| `logoUrl` | TEXT | URL to brand logo (nullable) |
| `description` | TEXT | Brand description (nullable) |
| `founded` | INTEGER | Year founded (nullable) |
| `headquarters` | TEXT | HQ location (nullable) |

**Examples**: OLX Group, REA Group, Zoopla Property Group

---

### 3. Portals Table (`portals`)

Individual property portal instances under brands.

| Column | Type | Description |
|--------|------|-------------|
| `id` | VARCHAR (UUID) | Primary key |
| `brandId` | VARCHAR | Foreign key → `brands.id` (nullable) |
| `name` | TEXT | Portal name |
| `domains` | JSONB | Array of domain names |
| `countryCode` | TEXT | ISO country code (e.g., "GB", "AE") |
| `logoUrl` | TEXT | Portal logo URL (nullable) |
| `assets` | JSONB | Additional assets (favicon, logos) |

**Assets JSONB Structure**:
```typescript
{
  faviconUrl?: string,
  logoUrl?: string
}
```

**Examples**: Rightmove (GB), Property Finder (AE), Bayut (AE)

---

### 4. Portfolios Table (`portfolios`)

User-created collections of portals for monitoring.

| Column | Type | Description |
|--------|------|-------------|
| `id` | VARCHAR (UUID) | Primary key |
| `name` | TEXT | Portfolio name |
| `description` | TEXT | Portfolio description (nullable) |
| `ownerUserId` | VARCHAR | Foreign key → `users.id` (nullable) |
| `personaHint` | TEXT | User persona/role hint (nullable) |
| `portalIds` | JSONB | Array of portal IDs |
| `createdAt` | TIMESTAMP | Creation timestamp |

---

### 5. Snapshots Table (`snapshots`)

Time-series performance snapshots for portals with comprehensive scoring metrics.

| Column | Type | Description |
|--------|------|-------------|
| `id` | VARCHAR (UUID) | Primary key |
| `portalId` | VARCHAR | Foreign key → `portals.id` (nullable) |
| `asOf` | TIMESTAMP | Snapshot timestamp |
| `lqi` | JSONB | Listing Quality Index data |
| `mei` | JSONB | Market Experience Index data |
| `seoi` | JSONB | SEO & Discoverability Index data |
| `pfos` | JSONB | Portal Feature Offering Score data |
| `gppi` | JSONB | Global Portal Performance Index (composite) |

#### LQI (Listing Quality Index) Structure

```typescript
{
  score: number,              // Overall LQI score
  percentile: number,         // Percentile ranking
  trend: number,              // Trend value
  subs: {
    imageQuality: {
      avg: number,
      p10: number,
      issues: string[],
      distribution?: { bucket: string; listings: number }[]
    },
    mediaCoverage: {
      imagesAvg: number,
      videoPct: number,
      tourPct: number,
      advanced?: { videoCoveragePct?: number; virtualToursPct?: number }
    },
    freshness: {
      medianDays: number,
      p90Days: number,
      cohorts?: { freshPct: number; recentPct: number; stalePct: number },
      weeklyUpdateRatePct?: number,
      fieldAges?: { priceAvgDays?: number; imageAvgDays?: number; descAvgDays?: number },
      automation?: { autoSyncPct?: number; manualOnlyPct?: number }
    },
    description: {
      charCountAvg: number,
      readingGrade: number,
      schemaDetected: boolean,
      language?: { primary: string; secondary?: string[] }
    },
    duplication: {
      clusterRatio: number,
      dupPercent: number,
      breakdown?: { exactCount: number; nearCount: number; suspectedCount: number },
      topClusters?: Array<{
        clusterId: string;
        primaryListing: string;
        duplicates: number;
        match: number;
        source: string;
        action?: "merge"|"review"|"flag"
      }>,
      methodology?: { definition: string; notes?: string }
    }
  },
  mediaEnhancement?: { /* ... */ },
  geography?: { /* ... */ },
  listingsRequiringAttention?: { /* ... */ }
}
```

#### MEI (Market Experience Index) Structure

```typescript
{
  score: number,
  percentile: number,
  trend: number,
  weights: { consumers: number; agents: number; employees: number },
  components: {
    consumers: {
      perceivedSentiment: number,  // 0-10 composite
      inputs: {
        ios: number,              // 0-5 stars
        android: number,          // 0-5 stars
        trustpilot: number,       // 0-5 stars
        counts?: { ios?: number; android?: number; trustpilot?: number },
        lastObserved?: string
      }
    },
    agents: {
      satisfaction: number,       // CSAT 0-10
      efficiency?: number,
      ops?: { responseSlaPct?: number; ttfReplyMin?: number; leadAcceptPct?: number; churnPct?: number },
      sampleSize?: number,
      lastObserved?: string
    },
    employees: {
      glassdoor: number,          // 0-5
      satisfaction: number,       // 0-10 normalized
      culture?: { workLife?: number; culture?: number; career?: number; compensation?: number },
      counts?: { reviews?: number },
      lastObserved?: string
    }
  },
  evidenceRefs?: string[],
  uncertainty?: string[]
}
```

#### SEOI (SEO & Discoverability Index) Structure

```typescript
{
  score: number,
  percentile: number,
  trend: number,
  components: {
    performance: {
      mobilePassRate: number,
      desktopPassRate: number,
      cwvScore: number            // Core Web Vitals
    },
    seoMarketing: {
      organicReach: {
        keywordsAll: number,
        keywordsTop3: number,
        trafficEstimates: number,
        trafficValue: number
      },
      backlinkHealth: {
        dr: number,               // Domain Rating
        refDomains: number,
        backlinks: number
      },
      indexability: {
        coverageErrors: number,
        robotsDisallows: string[]
      },
      aiSurfaces: {
        aio: number,              // AI Overview presence
        chatgpt: number,
        copilot: number
      }
    }
  }
}
```

#### PFOS (Portal Feature Offering Score) Structure

```typescript
{
  score: number,
  percentile: number,
  trend: number,
  facets: {
    navigationClarity: number,
    leadCtas: number,
    accessibility: number,
    mobileResponsiveness: number,
    searchInnovation: number,
    mediaRichness: number,
    duplicationHandling: number
  },
  monetizationSignals: {
    displayAds: boolean,
    featuredBadges: boolean,
    accountPromos: boolean,
    leadActionsGated: boolean
  }
}
```

#### GPPI (Global Portal Performance Index) Structure

```typescript
{
  score: number,                  // Composite score
  percentile: number,
  trend30d: number,
  trend90d: number,
  weights: {
    lqi: number,                  // e.g., 0.30
    mei: number,                  // e.g., 0.30
    seoi: number,                 // e.g., 0.25
    pfos: number                  // e.g., 0.15
  },
  computation: {
    calculatedAt: string,
    method: string,
    version: string
  },
  benchmarks?: {
    categoryMedian?: number,
    quartiles?: { q1: number; q2: number; q3: number },
    rankVsPeers?: number
  }
}
```

---

### 6. Marketplace Profiles Table (`marketplace_profiles`)

Comprehensive business intelligence profiles for portals.

| Column | Type | Description |
|--------|------|-------------|
| `id` | VARCHAR (UUID) | Primary key |
| `portalId` | VARCHAR | Foreign key → `portals.id` (nullable) |
| `generalInfo` | JSONB | General portal information |
| `ownership` | JSONB | Ownership structure |
| `employees` | JSONB | Employee data and culture |
| `funding` | JSONB | Funding history and valuation |
| `businessModel` | JSONB | Business model details |
| `productTechnology` | JSONB | Tech stack and performance |
| `traction` | JSONB | User metrics and engagement |
| `risksDetail` | JSONB | Risk assessment |
| `opportunitiesDetail` | JSONB | Growth opportunities |
| `investmentFit` | JSONB | Investment analysis |
| `compliance` | JSONB | Regulatory compliance |
| `insights` | JSONB | Market insights and benchmarks |
| `evidenceRefs` | JSONB | Evidence claim keys (array) |
| `uncertainty` | JSONB | Uncertainty notes (array) |

**Key JSONB Structures**:

```typescript
generalInfo: {
  name: string,
  logo: string,
  country: string,
  domains: string[],
  languages: string[],
  yearFounded: number,
  hqAddress?: string
}

funding: {
  stage: string,
  raisedToDate: number,
  lastRound: { date: string; amount: number; investors: string[] },
  valuation: number,
  rounds?: Array<{ date: string; investor: string; amount: number; notes?: string }>
}

businessModel: {
  monetization: string[],
  tam: number,                    // Total Addressable Market
  geography: string[],
  brandPerception: string,
  arpuEstimateUsd?: number,       // Average Revenue Per User
  sam?: number                    // Serviceable Available Market
}
```

---

### 7. Risk Assessments Table (`risk_assessments`)

Financial and risk analysis for portals.

| Column | Type | Description |
|--------|------|-------------|
| `id` | VARCHAR (UUID) | Primary key |
| `portalId` | VARCHAR | Foreign key → `portals.id` (nullable) |
| `assessmentDate` | TIMESTAMP | Assessment date (auto-set) |
| `financialMetrics` | JSONB | Financial data |
| `risks` | JSONB | Risk categories and scores |
| `opportunities` | JSONB | Growth opportunities |

```typescript
financialMetrics: {
  arr: number,                    // Annual Recurring Revenue
  valuationMultiple: number,
  revenueMix: { ads: number; subs: number; other: number },
  moatSignals: string[]
}

risks: {
  regulatory: { score: number; issues: string[] },
  technical: { score: number; issues: string[] },
  competitive: { score: number; issues: string[] },
  market: { score: number; issues: string[] }
}
```

---

### 8. Action Items Table (`action_items`)

Recommended improvements and action items for portals.

| Column | Type | Description |
|--------|------|-------------|
| `id` | VARCHAR (UUID) | Primary key |
| `portalId` | VARCHAR | Foreign key → `portals.id` (nullable) |
| `title` | TEXT | Action title |
| `description` | TEXT | Detailed description |
| `priority` | TEXT | critical, high, medium, low |
| `effort` | TEXT | low, medium, high |
| `impact` | TEXT | low, medium, high |
| `indexAffected` | TEXT | lqi, mei, seoi, pfos |
| `impactPoints` | INTEGER | Estimated score impact (nullable) |
| `owner` | TEXT | Assigned owner (nullable) |
| `status` | TEXT | open, in_progress, completed, snoozed |
| `evidenceUrls` | JSONB | Supporting evidence URLs (array) |
| `howToFix` | TEXT | Implementation guidance (nullable) |
| `createdAt` | TIMESTAMP | Creation timestamp |

---

### 9. Evidences Table (`evidences`)

Evidence artifacts supporting claims and metrics.

| Column | Type | Description |
|--------|------|-------------|
| `id` | VARCHAR (UUID) | Primary key |
| `portalId` | VARCHAR | Foreign key → `portals.id` (nullable) |
| `claimKey` | TEXT | Unique claim identifier (unique) |
| `sourceUrl` | TEXT | Evidence source URL |
| `sourceType` | TEXT | news, regulatory, site-scrape, vendor |
| `claimText` | TEXT | Claim statement |
| `snippet` | TEXT | Evidence excerpt |
| `confidenceLevel` | REAL | 0.0 to 1.0 confidence score |
| `dateObserved` | TIMESTAMP | Observation date |
| `verificationStatus` | TEXT | unverified, machine-verified, analyst-verified |
| `tags` | JSONB | Classification tags (array) |

---

### 10. News Items Table (`news_items`)

Global property industry news feed (GPBI News).

| Column | Type | Description |
|--------|------|-------------|
| `id` | VARCHAR(40) | Primary key (e.g., 'news_2025-09-28_abcd') |
| `title` | VARCHAR(512) | Article title |
| `summary` | VARCHAR(1000) | Article summary |
| `sourceName` | VARCHAR(128) | Publication name |
| `sourceUrl` | VARCHAR(1024) | Article URL |
| `isPaywalled` | BOOLEAN | Behind paywall flag |
| `publishedAt` | TIMESTAMP | Publication date (with timezone) |
| `firstSeenAt` | TIMESTAMP | First indexed date |
| `lang` | VARCHAR(8) | Language code (default: 'en') |
| `originalLang` | VARCHAR(8) | Original language if translated |
| `topics` | JSONB | Topic tags (array) |
| `entities` | JSONB | Named entities (array) |
| `portals` | JSONB | Affected portals with relevance |
| `regions` | JSONB | Regions (array: GB, US, GLOBAL) |
| `countries` | JSONB | Countries (array: GB, AE, CA) |
| `rankScore` | NUMERIC | 0-1 relevance ranking |
| `clusterId` | VARCHAR(24) | Related articles cluster (nullable) |
| `clusterSize` | INTEGER | Size of article cluster |
| `flags` | JSONB | Breaking news, user portal flags |

**Portals JSONB Structure**:
```typescript
portals: Array<{
  id: string,
  match_reason: string,
  confidence: number          // 0-1
}>
```

**Flags Structure**:
```typescript
flags: {
  breaking?: boolean,
  affects_user_portal?: boolean
}
```

---

### 11. Plans Table (`plans`)

Subscription plan definitions.

| Column | Type | Description |
|--------|------|-------------|
| `id` | VARCHAR (UUID) | Primary key |
| `name` | TEXT | Plan display name |
| `planKey` | TEXT | Unique key (unique) |
| `description` | TEXT | Plan description (nullable) |
| `priceAnchor` | TEXT | Pricing display (nullable) |
| `seatsIncluded` | INTEGER | Included seats (default: 1) |
| `features` | JSONB | Feature configuration (required) |
| `isActive` | BOOLEAN | Active status (default: true) |
| `sortOrder` | INTEGER | Display order (default: 0) |
| `createdAt` | TIMESTAMP | Creation timestamp |
| `updatedAt` | TIMESTAMP | Last update timestamp |

**Available Plan Keys**:
- `free` - Free tier
- `pro_single` - Pro Single Portal
- `pro_country` - Pro Country
- `regional_global` - Regional/Global

---

### 12. Billing Events Table (`billing_events`)

Audit trail for billing and subscription events.

| Column | Type | Description |
|--------|------|-------------|
| `id` | VARCHAR (UUID) | Primary key |
| `userId` | VARCHAR | Foreign key → `users.id` (required) |
| `eventType` | TEXT | Event type (required) |
| `planKey` | TEXT | Associated plan (nullable) |
| `stripeSessionId` | TEXT | Stripe session ID (nullable) |
| `amount` | INTEGER | Amount in cents (nullable) |
| `currency` | TEXT | Currency code (default: "USD") |
| `metadata` | JSONB | Additional event data |
| `createdAt` | TIMESTAMP | Event timestamp |

**Event Types**: checkout_initiated, payment_succeeded, subscription_updated, subscription_canceled, etc.

---

### 13. Telemetry Events Table (`telemetry_events`)

User interaction and feature usage tracking.

| Column | Type | Description |
|--------|------|-------------|
| `id` | VARCHAR (UUID) | Primary key |
| `userId` | VARCHAR | Foreign key → `users.id` (required) |
| `eventType` | TEXT | Event type (required) |
| `feature` | TEXT | Feature name (nullable) |
| `context` | TEXT | Event context (nullable) |
| `planKey` | TEXT | User's plan at event time (nullable) |
| `metadata` | JSONB | Additional event data |
| `createdAt` | TIMESTAMP | Event timestamp |

**Event Types**: upsell_shown, feature_clicked, paywall_encountered, upgrade_initiated, etc.

**Features**: compare, evidence, news, actioncards, exports, api

---

## Relationships

### Primary Relationships

```
users (1) ─→ (N) portfolios        [ownerUserId]
users (1) ─→ (N) billingEvents     [userId]
users (1) ─→ (N) telemetryEvents   [userId]

brands (1) ─→ (N) portals           [brandId]

portals (1) ─→ (N) snapshots        [portalId]
portals (1) ─→ (1) marketplaceProfiles [portalId]
portals (1) ─→ (N) riskAssessments  [portalId]
portals (1) ─→ (N) actionItems      [portalId]
portals (1) ─→ (N) evidences        [portalId]

portfolios (N) ─→ (N) portals       [via portalIds JSONB array]
```

### Key Indexes

- `users.username` (unique)
- `users.email` (unique)
- `portals.countryCode`
- `evidences.claimKey` (unique)
- `plans.planKey` (unique)
- `snapshots.portalId + asOf` (composite for time-series queries)
- `newsItems.publishedAt` (for date-range queries)
- `newsItems.topics` (GIN index for JSONB array searches)

---

## Feature Gating & Security

### Server-Side Authorization

All premium data access is enforced at the database/API layer using feature flags from `users.features`:

**News Feature** (`news: boolean`):
- Free users: Limited to 2 articles
- Premium: Full access with pagination

**Compare Feature** (`compare: boolean`):
- Free users: 0 competitors, snapshot endpoints return 403
- Premium: Full comparison studio access

**Evidence Feature** (`evidence: boolean`):
- Free users: All evidence endpoints return 403
- Premium: Full evidence artifact access

**Cohort Scope** (`cohortScope`):
- `country_only`: Single country/portal
- `limited`: Limited regional access
- `country_region`: Full country + regional
- `all`: Global access

### Middleware Implementation

```typescript
// Server-side enforcement in routes.ts
const requireFeature = (featureName) => {
  return async (req, res, next) => {
    const user = await getUserWithFeatures(userId);
    if (!user.features[featureName]) {
      return res.status(403).json({ 
        message: "Feature not available in your plan" 
      });
    }
    next();
  };
};
```

---

## Data Migration

**Migration Tool**: Drizzle Kit  
**Configuration**: `drizzle.config.ts`

**Generate Migration**:
```bash
npx drizzle-kit generate
```

**Apply Migration**:
```bash
npx drizzle-kit push
```

**Schema Location**: `shared/schema.ts`

---

## Storage Implementation

**Development**: In-memory storage (`MemStorage`)  
**Production**: PostgreSQL via Drizzle ORM (`DbStorage`)

Storage interface defined in `server/storage.ts` ensures consistent API across implementations.

---

## Performance Considerations

### Optimizations

1. **JSONB Indexing**: GIN indexes on frequently queried JSONB fields (topics, regions, portals)
2. **Timestamp Indexing**: B-tree indexes on `asOf`, `publishedAt`, `createdAt` for time-series queries
3. **Foreign Key Indexes**: All foreign keys have indexes for join performance
4. **Snapshot Queries**: Use `asOf` DESC with LIMIT for latest snapshot retrieval

### Query Patterns

**Latest Snapshot per Portal**:
```sql
SELECT DISTINCT ON (portal_id) *
FROM snapshots
WHERE portal_id = $1
ORDER BY portal_id, as_of DESC;
```

**News Filtering**:
```sql
SELECT * FROM news_items
WHERE topics @> $1::jsonb
AND countries && $2::text[]
ORDER BY published_at DESC
LIMIT 50;
```

---

## Backup & Recovery

**Platform**: Neon PostgreSQL (automated backups)  
**Retention**: Point-in-time recovery available  
**Rollback**: Replit automatic checkpoints include database state

---

## Environment Variables

```
DATABASE_URL=postgresql://...
PGHOST=...
PGPORT=5432
PGUSER=...
PGPASSWORD=...
PGDATABASE=...
```

---

## Monitoring

### Key Metrics to Track

- Query performance (EXPLAIN ANALYZE)
- JSONB query efficiency
- Connection pool usage
- Snapshot table growth rate
- News item ingestion rate

### Alerts

- Slow queries (>1000ms)
- Failed foreign key constraints
- Duplicate constraint violations
- Connection pool exhaustion

---

## Version History

**Schema Version**: 1.0  
**Last Updated**: September 30, 2025  
**Breaking Changes**: None

---

## Support & Maintenance

For schema changes, update:
1. `shared/schema.ts` - Drizzle schema definitions
2. `server/storage.ts` - Storage interface
3. Generate and apply migration via Drizzle Kit
4. Update this documentation

**Critical**: All schema changes must maintain backward compatibility or include migration path for existing data.
