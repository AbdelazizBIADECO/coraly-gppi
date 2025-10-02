# Product Requirements Document: Coraly Portal Index Platform

**Version:** 2.2  
**Last Updated:** October 2025  
**Status:** Phase 1 Complete with MEI/LQI Data Integration, Production Ready

---

## Executive Summary

The Coraly Portal Index Platform is an enterprise-grade analytics solution for real estate marketplace operators, investors, and regulatory bodies. The platform provides comprehensive business intelligence across four proprietary indices (LQI, MEI, DSHI, PFOS) with advanced features including community sentiment analysis, global news intelligence, and competitor benchmarking.

**Target Market:** Real estate portal operators, PropTech investors, market analysts, regulatory agencies  
**Business Model:** Freemium SaaS with 4-tier enterprise subscription (Free → $12k/yr+ → $30-60k/yr → $75-150k+/yr)  
**Key Differentiator:** Only platform combining quantitative metrics with qualitative community insights and real-time news intelligence

---

## Core Value Proposition

### For Portal Operators
- **Actionable Intelligence:** Identify specific optimization opportunities across listings, UX, SEO, and features
- **Competitive Positioning:** Benchmark performance against competitors with granular metric comparison
- **Risk Management:** Early warning system for reputation threats and market shifts
- **ROI Justification:** Data-driven evidence for platform investments and resource allocation

### For Investors & Analysts
- **Due Diligence:** Comprehensive health assessment of target portals and portfolios
- **Risk Assessment:** 4-dimension portfolio valuation analysis (regulatory, technical, market, competitive) for downside risk evaluation
- **Market Intelligence:** Track industry trends, emerging threats, and competitive dynamics
- **Performance Monitoring:** Ongoing tracking of portfolio companies with automated alerts
- **Comparative Analysis:** Cross-market and cross-cohort benchmarking capabilities

---

## Product Architecture

### 1. Core Indices (Foundational)

#### 1.1 Listing Quality Index (LQI)
**Purpose:** Measures completeness, accuracy, and appeal of property listings

**Components:**
- Data Completeness Score (40%): Essential fields, photos, descriptions
- Content Quality Score (30%): Description length, photo quality, virtual tours
- Accuracy & Freshness Score (30%): Listing updates, price accuracy, availability

**Output:** 0-100 score with confidence level (Low/Med/High), cohort comparison, trend direction

#### 1.2 Market Experience Index (MEI)
**Purpose:** Evaluates user experience quality and satisfaction

**Components:**
- Search & Discovery (35%): Visible UX checks (filter depth, result clarity, pagination/empty-state patterns) measured from public pages + Lighthouse/CrUX for lab/field performance
- App/Store Adoption & Ratings (30%): Volume-weighted iOS/Android store ratings + Trustpilot/Google Reviews themes and sentiment
- Community Sentiment (35%): Forum analysis, review ratings, social mentions (display-only, does not numerically override modeled score)

**Data Methodology Note:** MEI relies exclusively on publicly verifiable signals (app stores, reviews/forums, Lighthouse/CrUX, visible UI patterns). No instrumented product analytics or private engagement data is used.

**Output:** 0-100 score with confidence level (low|medium|high), cohort comparison, community insights tab

**New Feature - Community Voices:**
- Forum thread analysis with sentiment classification (positive/negative)
- Discussion drivers showing what users love and common complaints
- Quote excerpts (≤25 words) with source links and activity indicators
- Pro Country+ feature gated behind 'evidence' entitlement

#### 1.3 Discoverability & SEO Health Index (DSHI)
**Purpose:** Assesses organic visibility and technical SEO performance

**Components:**
- Technical SEO (40%): Crawlability, structured data, mobile optimization; field & lab Core Web Vitals (LCP/INP/CLS from CrUX origin + Lighthouse lab) insofar as they impact SEO discoverability and indexability
- Content Strategy (30%): Keyword optimization, content freshness, backlink quality
- Search Visibility (30%): Organic rankings, featured snippets, local search presence

**Data Methodology Note:** Performance signals (CWV) are included only as they affect SEO health and search ranking factors. Non-SEO infrastructure metrics (HSTS/CSP, PWA features) are excluded from DSHI.

**Output:** 0-100 score with confidence level (low|medium|high), cohort comparison, technical recommendations

#### 1.4 Portal Feature Offering Score (PFOS)
**Purpose:** Evaluates feature completeness and innovation

**Components:**
- Core Features (40%): Essential search, filtering, alerts, saved searches
- Advanced Features (35%): Virtual tours, mortgage calculators, market analytics
- Innovation Features (25%): AI recommendations, AR/VR, predictive analytics

**Output:** 0-100 score with confidence level, cohort comparison, feature gap analysis

### 2. Dashboard Views

#### 2.1 Executive Scorecard (Primary View)
**Layout:** Single-page overview optimized for C-suite consumption

**Components:**
- Four index gauges with scores, confidence badges (low|medium|high), trend indicators
- Cohort positioning labels (e.g., "Middle: Regional Leaders") using algorithm: Leaders ≥80th percentile, Middle 40-79th, Laggards <40th; display as "%tile vs {{cohort}}"
  - **Implementation note:** Cohort = country for Free users (locked); paid users use currently selected cohort per plan's cohortScope
- Last refreshed timestamp and evidence count
- Key insights summary (3-5 bullet points)
- Action items panel: 1 visible card for Free users, full access for paid plans
- Supporting evidence drawer: Free users see greyed evidence chips with upsell only (drawer never opens); Pro Country+ can open drawer

**Monetization Elements:**
- Competitor comparison cards (blurred for Free users)
- Locked action items beyond first visible card (Free users)
- Bottom upgrade CTA for Free/Pro users
- "Upgrade" button in header for non-Enterprise users

**Investor Risk Assessment Module:**
- **Purpose:** Portfolio valuation risk analysis for institutional investors, M&A analysts, and financial decision-makers
- **Risk Dimensions (0-10 scale, where 10 = highest risk):**
  - **Regulatory Risk:** News sentiment analysis + community scam/fraud signals from forum evidence
  - **Technical Risk:** Inverse DSHI health scores + PFOS deficiency indicators
  - **Market Risk:** LQI positioning vulnerabilities + MEI negative drivers and sentiment
  - **Competitive Risk:** GPPI delta decline + market rank positioning threats
- **Overall Risk Score:** Average of 4 dimensions with confidence rating based on data freshness and evidence count
- **Data Sources:** Synthesizes existing index scores, news analysis, and forum sentiment data
- **UI Display:** Circular gauge for each dimension + overall risk score with confidence badge + portfolio valuation context
- **Feature Gating:** 
  - Pro Country+ & Enterprise: Full 4-dimension breakdown with all data
  - Free & Pro Single: Locked card with upgrade CTA (requires 'evidence' entitlement)
- **API Endpoint:** `GET /api/portals/:id/risk-assessment` (403 for plans without 'evidence')

#### 2.2 Index Detail Pages
**Structure:** Dedicated page per index (LQI/MEI/DSHI/PFOS)

**Components:**
- Overall score with historical trend chart
- Sub-component breakdown with individual scores (Free users see headline sub-scores only, no driver breakdowns)
- Performance drivers analysis (strengths/weaknesses) - Paid plans only
- Cohort comparison heatmap
- Evidence panel (Pro Country+ feature)
- Action recommendations tied to specific metrics

**MEI Specific - Community Tab:**
- Top discussion drivers (positive/negative sentiment)
- Forum threads list with quotes (≤25 words), activity, and source links
- Upgrade prompt for Free and Pro Single users (requires Pro Country+ with 'evidence' feature)
- Telemetry tracking for engagement analytics

#### 2.3 Compare Studio
**Purpose:** Side-by-side competitor analysis

**Features:**
- Multi-portal comparison (up to 10 portals, subject to plan limits)
- All four indices with delta indicators
- Filtering by market, cohort, and time period
- Export capabilities (Excel/PDF for Pro Country+)

**Plan Gating:**
- Free: No access (requires 'compare' feature)
- Pro Single: 2 competitors max
- Pro Country: 5 competitors max
- Regional/Global: 10 competitors max

**Cohort Switching:** Free users are country-locked; attempts to change cohort return 403 with upsell payload

#### 2.4 Global News Overview
**Purpose:** Industry intelligence and market monitoring

**Architecture:**
- News aggregation from 50+ industry sources
- AI-powered categorization by topic, region, portal
- Breaking news indicators and regional activity metrics
- "Affects your portal" highlighting for relevant stories
- Plan-based filter access control

**Filter Capabilities by Plan:**
| Filter Type | Free | Pro Single | Pro Country | Regional/Global |
|-------------|------|------------|-------------|-----------------|
| Topic | ❌ | ✅ | ✅ | ✅ |
| Portal | ❌ | ✅ | ✅ | ✅ |
| Country | ❌ | ❌ | ✅ | ✅ |
| Region | ❌ | ❌ | ❌ | ✅ |
| Item Limit | 3 | Unlimited | Unlimited | Unlimited |

**Monetization Flow:**
1. Free users see 3 headline previews with upgrade CTA
2. FiltersBar hidden for Free users (no 'news' feature)
3. Paid users attempting restricted filters receive 403 → upsell modal
4. Server-side enforcement with capabilities object returned
5. Telemetry tracking: filter attempts, upgrade clicks, portal mentions

**UI Enhancements:**
- Blue "Affects your portal" badge with AlertCircle icon
- Tooltips on Breaking News and Regional Activity cards
- Source attribution: Free plan shows source names only (no external links/lock icon); Paid plans show clickable source links
- Sort options: newest, relevance, impact

---

## Monetization Strategy

### 3. Subscription Tiers

#### 3.1 Free Plan ($0)
**Target:** Individual operators, small portfolios, trial users

**Entitlements:**
- Own portal metrics only (all 4 indices)
- Executive scorecard with 1 visible action item (others locked with upsell)
- Headline sub-scores visible (no driver breakdowns, no evidence)
- 3 news headlines (no filters)
- Monthly refresh cadence
- No competitor comparison
- No evidence/community insights
- No exports or API access
- Cohort scope: country-locked

**Monetization Tactics:**
- Blurred competitor cards on scorecard
- Locked action items beyond first visible card
- Greyed evidence chips with upsell (drawer never opens)
- Upgrade CTAs on evidence drawer, compare studio, news filters
- Bottom-of-page upgrade prompts

#### 3.2 Pro Single Portal ($12,000+/year)
**Target:** Single-market operators, consultants

**Entitlements:**
- Own portal + 2 competitors
- Weekly refresh cadence
- Full action items access
- News filtering: topic + portal
- Cohort scope: country-only
- Excel exports
- 10 API calls/day
- **Note:** No evidence/community insights (requires Pro Country+)

**Use Cases:**
- Local market competitive intelligence
- Consultant reports for clients
- Quarterly board presentations

#### 3.3 Pro Country Access ($30,000-60,000/year)
**Target:** National operators, market analysts, institutional investors

**Entitlements:**
- Own portal + 5 competitors
- Daily refresh cadence
- All Pro Single features **PLUS:**
- Evidence and community insights (Community Voices)
- Investor Risk Assessment (4-dimension portfolio valuation analysis)
- News filtering: topic + portal + country
- Cohort scope: country + regional
- PDF exports with branding
- 50 API calls/day

**Use Cases:**
- National market monitoring
- Investment due diligence and M&A analysis
- Regulatory reporting

#### 3.4 Regional/Global Enterprise ($75,000-150,000+/year)
**Target:** International operators, investment firms, regulators

**Entitlements:**
- Own portal + 10 competitors
- Real-time refresh
- All filters and features
- News filtering: all (topic, portal, country, region)
- Cohort scope: global
- White-label exports
- Unlimited API access
- Custom integrations
- Dedicated support

**Sales Model:** Direct sales with custom contracts

### 3.3 Feature Gating Implementation

**Client-Side Gating:**
- `hasFeature('news')` hides news page entirely for Free
- `hasFeature('compare')` controls compare studio access
- `hasFeature('evidence')` controls evidence drawer, community tab, and investor risk assessment (Pro Country+ only)
- FiltersBar visibility based on plan capabilities

**Server-Side Enforcement:**
- Snapshot endpoints: Allow own-portal access for all users; require 'compare' for competitors
- News endpoint: Return capabilities object, enforce with 403 for disallowed filters
- Forum endpoints: Require 'evidence' feature (Pro Country+); return 403 with upsell payload when gated
- Risk assessment endpoint: Require 'evidence' feature (Pro Country+); return 403 with upsell payload when gated
- Action items: Filter by plan (Free gets 1 visible card only, others locked)

**Upsell Modal System:**
- Centralized UpsellModal component with variants (compare, evidence, news, actioncards, api, exports)
- Plan comparison showing current plan → recommended plan
- Pricing display and feature list
- Telemetry tracking: source, variant, current plan, target plan

---

## Technical Implementation

### 4. Technology Stack

**Frontend:**
- React 18 + TypeScript
- Vite (build tool + dev server)
- Wouter (client-side routing)
- TanStack Query (server state management)
- shadcn/ui + Radix UI + Tailwind CSS
- Lucide React icons

**Backend:**
- Node.js + Express + TypeScript
- PostgreSQL (Neon serverless)
- Drizzle ORM
- Express sessions with PostgreSQL store

**Authentication:**
- Server-side session management
- Role-based access control (viewer/operator/admin)
- Plan-based feature entitlements

### 5. Data Model

**Core Tables:**
- `users`: Authentication, plan, features object
- `brands`: Portal operators/owners
- `portals`: Individual marketplace properties
- `portfolios`: Collections of portals for multi-property tracking
- `snapshots`: Time-series index scores and metrics
- `marketplaceProfiles`: Portal feature inventories for PFOS
- `riskAssessments`: Threat and opportunity analysis
- `actionItems`: Prioritized recommendations
- `forumEvidence`: Community discussion analysis (MEI Community Voices)
- `globalNews`: Aggregated industry news items

**Key Relationships:**
- Users → Brands (1:many)
- Brands → Portals (1:many)
- Portfolios → Portals (many:many)
- Portals → Snapshots (1:many, time-series)
- Portals → Forum Evidence (1:many)

**Index Data Schemas:**

*LQI (Listing Quality Index) Structure:*
- `score`: Overall 0-100 score
- `percentile`: Cohort positioning
- `evidenceCount`: Number of listings analyzed
- `subs` (components):
  - `imageQuality`: { avg, p10, issues[] }
  - `mediaCoverage`: { imagesAvg, videoPct, tourPct }
  - `freshness`: { medianDays, p90Days }
  - `description`: { charCountAvg, readingGrade, schemaDetected }
  - `duplication`: { clusterRatio, dupPercent }

*MEI (Market Experience Index) Structure:*
- `score`: Overall 0-100 score
- `weights`: { consumers, agents, employees } (sum to 1.0)
- `components`:
  - `consumers`: { perceivedSentiment, inputs: { ios, android, trustpilot, counts, lastObserved } }
  - `agents`: { satisfaction, efficiency, ops: { responseSlaPct, ttfReplyMin, leadAcceptPct, churnPct }, sampleSize, lastObserved }
  - `employees`: { glassdoor, satisfaction, culture: { workLife, culture, career, compensation }, counts, lastObserved }
- `evidenceRefs`: Array of source identifiers
- `uncertainty`: Array of methodology notes

**Data Architecture:**
- **Development**: Uses in-memory storage (MemStorage class in `server/storage.ts`) with hardcoded sample data initialized in `initializeSampleData()` method
- **Production**: PostgreSQL (Neon serverless) with Drizzle ORM
- **Sample Data Files**: `sample_jsons/` directory contains reference JSON structures for MEI (Property Finder UAE) and LQI (Bayut UAE)

### 6. API Design

**Pattern:** RESTful with resource-based endpoints

**Core Endpoints:**
- `GET /api/dashboard/overview` - Executive scorecard data
- `GET /api/portals/:id` - Portal details
- `GET /api/portals/:id/snapshots` - Index scores (smart feature gating)
- `GET /api/portals/:id/evidence?index=LQI&limit=50` - Evidence meta list (requires features.evidence, Pro Country+ only)
- `GET /api/evidence/:evidenceId` - Single evidence item (requires features.evidence, Pro Country+ only)
- `GET /api/portals/:id/forums` - Community insights (requires features.evidence, Pro Country+ only)
- `GET /api/portals/:id/forums/drivers` - Sentiment drivers (requires features.evidence, Pro Country+ only)
- `GET /api/portals/:id/risk-assessment` - Investor risk analysis with 4 dimensions (requires features.evidence, Pro Country+ only)
- `GET /api/compare?portalIds=ID,ID&cohort=country&period=90d` - Multi-portal comparison (caps enforced per plan)
- `POST /api/compare/presets` - Save user comparison presets
- `GET /api/compare/presets` - Retrieve saved presets
- `GET /api/news/global` - Filtered news with capabilities object
- `GET /api/action-items` - Prioritized recommendations
- `GET /api/portfolios/:id` - Portfolio aggregation
- `POST /api/telemetry/intent` - User interaction tracking

**Plan-Based Caps (Compare API):**
- Free: No access (requires 'compare' feature)
- Pro Single: 2 competitors max
- Pro Country: 5 competitors max
- Regional/Global: 10 competitors max
- Returns 403 with upsell payload when user includes competitors without features.compare

**Authentication:** Session-based with `credentials: 'include'` on all fetches

---

## Implementation Status

### Phase 1 Complete ✅

#### Confidence & Quality Metrics
- Confidence badges (Low/Med/High) on all four indices
- Cohort labels with positioning context
- Dashboard API returning aggregated confidence scores
- Seed data with realistic confidence values

#### Monetization Infrastructure
- UpsellModal component with 7 variants
- Plan comparison and pricing display
- Upgrade CTAs across 3 locations (header, scorecard, compare studio)
- Telemetry tracking for all upsell interactions

#### Bug Fixes
- 403 error resolution for free users accessing index detail pages
- Smart feature gating: own-portal access for all, 'compare' for competitors
- Deny-by-default security for null/undefined features object

#### Community Voices (Forums)
- `forumEvidence` table schema
- API endpoints with country/limit filters (Pro Country+ gated via 'evidence' feature)
- Community tab on MEI page with drivers and threads
- Sentiment analysis display (positive/negative)
- Forum quotes (≤25 words) with source links
- Upgrade prompt for Free and Pro Single users
- Telemetry tracking for engagement
- E2E tests validating access control

#### Global News Overview
- Plan capabilities system (Free/Pro Single/Pro Country/Regional)
- Server-side filter enforcement with 403 responses
- "Affects your portal" enrichment and blue badge indicator
- Tooltips for Breaking News and Regional Activity
- 3-item preview for Free users with upgrade CTA
- FiltersBar visibility based on plan
- Upsell modal on 403 filter attempts
- Telemetry: `news_filter_locked`, `news_show_more_locked`, `news_affects_portal_seen`
- All telemetry calls with `credentials: 'include'`

#### Investor Risk Assessment
- Risk calculation utilities in `server/risk-calculator.ts` with 4-dimension scoring logic
- Risk dimensions: Regulatory (news + forum scam signals), Technical (DSHI + PFOS inverse), Market (LQI + MEI drivers), Competitive (GPPI delta + rank)
- API endpoint `GET /api/portals/:id/risk-assessment` with Pro Country+ gating via `requireFeature('evidence')`
- InvestorRiskCard UI component with circular gauges, confidence badges, and portfolio valuation context
- Feature gating: Full breakdown for Pro Country+/Enterprise, locked card with upgrade CTA for Free/Pro Single
- Dynamic portal ID resolution with clean segmented query keys: `['/api/portals', portalId!, 'risk-assessment']`
- Integrated into Executive Scorecard (Overview page) below action items
- E2E test coverage validates dynamic portal routing, proper feature gating, and no cross-portal data leakage

### Phase 2 Roadmap (Future)

#### Global News Enhancements
- Client-side filter UI gating (hide/disable controls per capabilities)
- Source popover showing article sources with links
- Deep-link filter stripping for disallowed params
- LoadMore pagination with 403 handling and credentials
- E2E tests for Free and Pro Country+ news access

#### Advanced Analytics
- Predictive scoring (3-month forecast)
- Anomaly detection and automated alerts
- Custom reporting builder
- Data export scheduler

#### Collaboration Features
- Team workspaces with role permissions
- Shared dashboards and annotations
- Comment threads on insights
- Slack/email integration

#### Data Science Extensions
- Custom cohort definitions
- Regression analysis for score drivers
- What-if scenario modeling
- Benchmark goal setting

---

## Success Metrics

### Product Metrics
- **Activation Rate:** % users viewing all 4 index pages in first session (target: 60%)
- **Engagement:** Average sessions per week per user (target: 3+)
- **Retention:** 30-day active user rate (target: 70%)
- **Feature Adoption:** % users accessing Community Voices (target: 40% of Pro Country+)

### Business Metrics
- **Conversion Rate:** Free → Paid (target: 15%)
- **Upgrade Rate:** Pro Single → Pro Country (target: 25%)
- **Expansion Revenue:** % revenue from upsells (target: 30%)
- **Churn Rate:** Monthly logo churn (target: <5%)

### Monetization Metrics
- **Upsell Modal CTR:** Click-through on upgrade CTAs (target: 8%)
- **Feature-Gated Attempts:** Users hitting paywalls (track by feature)
- **Time to Upgrade:** Days from signup to first paid plan (target: <14)
- **Plan Distribution:** % users on each tier (optimize for Pro Country)

---

## Competitive Landscape

### Direct Competitors
- **SimilarWeb Real Estate:** Traffic analytics, lacks qualitative insights
- **SEMrush:** SEO focus only, no portal-specific metrics
- **Reputation.com:** Review management, missing technical/SEO depth

### Competitive Advantages
1. **Holistic Scoring:** Only platform combining quantitative + qualitative + news intelligence
2. **Industry-Specific:** Purpose-built for real estate portals vs. generic analytics
3. **Community Integration:** Forum sentiment analysis (unique offering)
4. **Actionable Recommendations:** Prioritized action items tied to specific metrics
5. **Flexible Pricing:** Free tier for trial + 3 paid tiers for growth path

---

## Risks & Mitigations

### Technical Risks
- **Data Quality:** Inaccurate scraping → Implement validation rules, human QA sampling
- **API Rate Limits:** External source throttling → Build redundancy, cache aggressively
- **Scale:** Performance degradation at 1000+ portals → Database sharding, CDN caching

### Business Risks
- **Customer Acquisition Cost:** High CAC for niche market → Content marketing, freemium funnel
- **Competitive Response:** Incumbents adding features → Fast iteration, community lock-in
- **Data Privacy:** GDPR/CCPA compliance → Legal review, consent management

### Market Risks
- **Economic Downturn:** Reduced PropTech spending → Emphasize ROI, downgrade flexibility
- **Consolidation:** Portal M&A reducing TAM → Expand to adjacent verticals (auto, jobs)

---

## Go-to-Market Strategy

### Phase 1: Beta Launch (Current)
- **Target:** 20 design partner portals across 5 countries
- **Pricing:** Free during beta, Pro Single at launch
- **Focus:** Product-market fit validation, feedback integration

### Phase 2: General Availability (Q1 2026)
- **Target:** 100 customers in 12 months
- **Channels:** Content marketing (SEO blog), industry events, direct outreach
- **Partnerships:** PropTech accelerators, industry associations

### Phase 3: Scale (Q2-Q4 2026)
- **Target:** 500 customers, 30% paid conversion
- **Expansion:** Multi-vertical (auto, jobs classifieds)
- **Enterprise:** Direct sales team for Regional/Global deals

---

## Appendix

### A. Glossary
- **LQI:** Listing Quality Index
- **MEI:** Market Experience Index
- **DSHI:** Discoverability & SEO Health Index
- **PFOS:** Portal Feature Offering Score
- **Cohort:** Comparison group (e.g., "Regional Leaders - Middle East")
- **Capabilities:** Plan-based filter permissions object
- **Smart Gating:** Feature access control allowing own-portal data for all users

### B. References
- User research interviews (15 portal operators, Q3 2025)
- Competitive analysis (SimilarWeb, SEMrush, Reputation.com)
- Market sizing: 5,000+ real estate portals globally (source: RETS.org)

### C. Change Log
- **v2.2 (Oct 2025):** MEI/LQI data integration - Added real-world data schemas with sample JSON files for Property Finder UAE MEI (consumers/agents/employees components) and Bayut UAE LQI (score 48.2, 77 listings, detailed component breakdown). Clarified data architecture: in-memory storage (MemStorage) for development with hardcoded sample data in `server/storage.ts`, distinct from PostgreSQL production database.
- **v2.1 (Oct 2025):** Critical corrections - MEI methodology (public signals only), Community Voices Pro Country+ gating, enterprise annual pricing ($12k+/$30-60k/$75-150k+), DSHI boundary clarification, cohort labeling algorithm, Free plan 1 action item
- **v2.0 (Oct 2025):** Added Community Voices, Global News, monetization infrastructure
- **v1.5 (Sep 2025):** Added confidence metrics, smart gating, bug fixes
- **v1.0 (Aug 2025):** Initial release with 4 indices, executive scorecard, compare studio

### D. Telemetry Registry
Standardized event names and payloads for analytics tracking:

| Event | Trigger | Payload (minimum) |
|-------|---------|-------------------|
| `index_detail_locked` | Free user clicks sub-score tile | `{user_id, plan, index, ts}` |
| `evidence_click_free` | Free user clicks evidence chip | `{user_id, plan, index, ts}` |
| `compare_peer_locked` | Free user adds/views peer | `{user_id, plan, ts}` |
| `news_filter_locked` | User attempts restricted filter (403) | `{user_id, plan, filterType, ts}` |
| `news_show_more_locked` | Free user clicks show more | `{user_id, plan, ts}` |
| `news_affects_portal_seen` | Card with affects pill visible | `{user_id, plan, portalId, ts}` |
| `forum_link_click` | Paid user clicks forum link | `{user_id, plan, forum_id, ts}` |
| `upsell_opened` | Any upsell modal opened | `{user_id, current_plan, variant, ts}` |
| `upgrade_clicked` | Upsell CTA clicked | `{user_id, current_plan, target_plan, variant, ts}` |

**Implementation note:** All telemetry calls must use `credentials: 'include'` for session-based authentication.

---

**Document Owner:** Product Management  
**Contributors:** Engineering, Data Science, Design, GTM  
**Review Cycle:** Monthly or upon major feature releases  
**Next Review:** November 2025
