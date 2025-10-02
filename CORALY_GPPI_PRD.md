# Coraly GPPI Platform - Product Requirements Document

## Table of Contents
1. [Executive Summary & Vision](#executive-summary--vision)
2. [Product Overview](#product-overview)
3. [Detailed Feature Requirements](#detailed-feature-requirements)
4. [Technical Architecture](#technical-architecture)
5. [Design System Specifications](#design-system-specifications)
6. [User Experience Guidelines](#user-experience-guidelines)
7. [Data & Analytics Framework](#data--analytics-framework)
8. [Performance & Scalability](#performance--scalability)
9. [Security & Compliance](#security--compliance)
10. [Implementation Roadmap](#implementation-roadmap)

---

## Executive Summary & Vision

### Mission Statement
Coraly GPPI (Global Property Portal Index) is an enterprise-grade analytics platform that empowers real estate marketplace operators, investors, and regulatory bodies to assess portal performance, identify optimization opportunities, and make data-driven decisions through comprehensive business intelligence.

### Target Users
- **Primary**: Enterprise marketplace operators (Property Finder, Bayut, OLX)
- **Secondary**: Real estate investors and portfolio managers
- **Tertiary**: Regulatory bodies and market researchers

### Business Objectives
- Enable competitive intelligence through multi-dimensional portal analysis
- Maximize portfolio yield through data-driven optimization insights
- Provide operational focus via evidence-based gap analysis and actionable recommendations
- Establish industry standard for property portal performance measurement

### Key Value Propositions
1. **Comprehensive Analytics**: LQI, MEI, DSHI, PFOS metrics covering all aspects of portal performance
2. **Decision-Making Tools**: Sophisticated Compare Studio with head-to-head analysis
3. **Evidence-Based Insights**: Full audit trail with source documentation and confidence levels
4. **Enterprise Scale**: Multi-portfolio tracking with cohort insights and benchmarking

---

## Product Overview

### Core Functionality
The Coraly GPPI Platform provides a unified dashboard for monitoring and analyzing property portal performance across four core metric dimensions:

#### Core Metrics (GPPI Components)
- **LQI (Listing Quality Index)**: Visual asset completeness, content freshness, geographic coverage
- **MEI (Market Experience Index)**: Consumer sentiment, agent experience, brand perception
- **DSHI (Discoverability & SEO Health Index)**: Search visibility, technical performance, organic reach
- **PFOS (Portal Feature Offering Score)**: Platform functionality, user experience, mobile optimization

#### Platform Components
1. **Dashboard Overview**: Real-time portal health monitoring with trend analysis
2. **Compare Studio**: Sophisticated comparison tools with three-panel layout
3. **Explorer**: Portal discovery and management with smart filtering
4. **Portfolio Management**: Multi-portfolio tracking with cohort analysis
5. **Evidence Integration**: Comprehensive source documentation with audit trails

---

## Detailed Feature Requirements

### 1. Compare Studio (Recently Redesigned)

#### Feature Description
Transform basic comparison tables into sophisticated decision-making tools with head-to-head analysis, gap narratives, and actionable insights.

#### User Stories
- **As a portfolio manager**, I want to compare portal performance side-by-side to identify optimization opportunities
- **As an investor**, I want to understand performance gaps between competing portals to make informed investment decisions
- **As an operator**, I want evidence-backed recommendations to improve my portal's market position

#### Acceptance Criteria
- ✅ Three-panel layout: Scorecards (left), Drivers (center), Evidence (right)
- ✅ Summary header with head-to-head comparison and win/loss tallies
- ✅ Interactive scorecards with N/A handling, deltas, ranks, and sparklines
- ✅ Data-driven gap analysis with component breakdown using actual snapshot structure
- ✅ Evidence integration with source documentation and confidence levels
- ✅ Metric switching (LQI, MEI, DSHI, PFOS) with dynamic updates

#### Technical Implementation
```typescript
// Core data structure for comparison
interface ComparisonMetrics {
  lqi: MetricValue;
  mei: MetricValue; 
  dshi: MetricValue;
  pfos: MetricValue;
  cwv_mobile: MetricValue;
}

interface MetricValue {
  value: number | null;
  label: string;
  hasData: boolean;
  confidence: "high" | "medium" | "low";
  trend?: number[];
}
```

### 2. Explorer

#### Feature Description
Portal discovery and management interface with smart filtering, search, and branded logo integration.

#### User Stories
- **As a user**, I want to quickly find portals by name or location
- **As an analyst**, I want to sort portals by performance metrics to identify leaders and laggards
- **As a manager**, I want visual indicators of portal trends and update status

#### Acceptance Criteria
- ✅ Search functionality with name and country filtering
- ✅ Sort options: Name, GPPI Score, Last Updated
- ✅ Portal cards with branded logos (Property Finder, Bayut, OLX)
- ✅ Trend indicators (up, down, stable) with visual icons
- ✅ GPPI score gauges with size variants
- ✅ Evidence count and last updated information

#### Technical Implementation
```typescript
interface PortalWithSnapshot extends Portal {
  latestSnapshot?: Snapshot;
  trend?: 'up' | 'down' | 'stable';
  gppiScore?: number;
}

// Logo mapping system
const getPortalLogo = (portalName: string) => {
  const name = portalName.toLowerCase();
  if (name.includes('property finder')) return PropertyFinderLogo;
  if (name.includes('bayut')) return BayutLogo;
  if (name.includes('olx')) return OLXLogo;
  return DefaultLogo;
};
```

### 3. Portfolio Management

#### Feature Description
Multi-portfolio tracking with cohort insights, persona management, and aggregate analytics.

#### User Stories
- **As a portfolio manager**, I want to track multiple portal groups and compare their performance
- **As an investor**, I want persona-based filtering to analyze relevant market segments
- **As an analyst**, I want aggregate statistics across portfolio holdings

#### Acceptance Criteria
- Portfolio creation and management workflow
- Persona filtering (PE Investor, Operator, Regulator, Agency)
- Aggregate metrics display (Total Portfolios, Portals Tracked, Listings Monitored)
- Portfolio-level GPPI scoring and trend analysis

### 4. Evidence Integration

#### Feature Description
Comprehensive evidence management with source documentation, confidence levels, and audit trails.

#### User Stories
- **As an analyst**, I want to validate insights with original source documentation
- **As a compliance officer**, I want audit trails for all data and analysis claims
- **As a decision maker**, I want confidence levels for all metrics and recommendations

#### Acceptance Criteria
- ✅ Evidence drawer/sheet with detailed source information
- ✅ Evidence chips throughout the interface linking to sources
- ✅ Confidence levels (high, medium, low) for all metrics
- ✅ Source descriptions with technical methodology details
- ✅ External documentation links and timestamps

---

## Technical Architecture

### Frontend Architecture

#### Framework & Tools
- **React 18** with TypeScript using Vite build tool
- **Wouter** for lightweight client-side routing
- **TanStack Query (v5)** for server state management with caching
- **shadcn/ui + Radix UI** for component primitives and accessibility
- **Tailwind CSS** with design token system and dark mode support

#### State Management Pattern
```typescript
// Server state via TanStack Query
const { data: portals } = useQuery({
  queryKey: ['/api/portals/with-snapshots'],
});

// Local UI state via React hooks
const [selectedMetric, setSelectedMetric] = useState<keyof ComparisonMetrics>('lqi');
const [evidenceOpen, setEvidenceOpen] = useState(false);
```

#### Component Architecture
- **Modular dashboard components**: ScoreGauge, TrendChart, Heatmap, ActionCard
- **Reusable UI primitives**: Card, Badge, Tabs, Sheet, Progress, Select
- **Layout patterns**: Sidebar navigation with main content area and evidence drawer
- **Theme system**: Light/dark mode with CSS custom properties

### Backend Architecture

#### Server Framework
- **Express.js** with TypeScript on Node.js
- **RESTful API** design with resource-based endpoints
- **Middleware stack**: JSON parsing, request logging, error handling, session management

#### API Design Pattern
```typescript
// Resource-based endpoints
GET    /api/brands                 // List all brands
GET    /api/portals                // List all portals  
GET    /api/portals/:id            // Get specific portal
GET    /api/portfolios             // List portfolios
GET    /api/snapshots              // Get snapshot data
POST   /api/action-items           // Create action items
GET    /api/dashboard/overview     // Dashboard aggregates
```

#### Data Layer
- **Drizzle ORM** for type-safe database interactions with PostgreSQL
- **Repository pattern** with both database and in-memory implementations
- **Schema-first approach** ensuring consistency between TypeScript types and database

### Data Models

#### Core Schema Structure
```typescript
// Users and Organizations
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  role: roleEnum('role').notNull().default('viewer'),
  plan: planEnum('plan').notNull().default('free')
});

// Brands and Portals
export const brands = pgTable('brands', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  logoUrl: varchar('logo_url', { length: 500 }),
  countryCode: varchar('country_code', { length: 2 }).notNull()
});

export const portals = pgTable('portals', {
  id: serial('id').primaryKey(),
  brandId: integer('brand_id').references(() => brands.id),
  name: varchar('name', { length: 255 }).notNull(),
  url: varchar('url', { length: 500 }).notNull(),
  countryCode: varchar('country_code', { length: 2 }).notNull()
});

// Performance Data
export const snapshots = pgTable('snapshots', {
  id: serial('id').primaryKey(),
  portalId: integer('portal_id').references(() => portals.id),
  asOf: timestamp('as_of').notNull(),
  lqi: jsonb('lqi'),
  mei: jsonb('mei'),
  seoi: jsonb('seoi'), 
  pfos: jsonb('pfos')
});
```

---

## Design System Specifications

### Visual Design Tokens

#### Color Palette (HSL Format)
```css
:root {
  /* Brand Colors */
  --primary: 221.2 83.2% 53.3%;
  --primary-foreground: 210 40% 98%;
  
  /* Semantic Colors */
  --success: 142.1 76.2% 36.3%;
  --warning: 47.9 95.8% 53.1%;
  --destructive: 0 84.2% 60.2%;
  
  /* Neutral Scale */
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --muted: 210 40% 96%;
  --muted-foreground: 215.4 16.3% 46.9%;
  
  /* Component Tokens */
  --card: 0 0% 100%;
  --border: 214.3 31.8% 91.4%;
  --ring: 221.2 83.2% 53.3%;
}

.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  --muted: 217.2 32.6% 17.5%;
  --card: 222.2 84% 4.9%;
  --border: 217.2 32.6% 17.5%;
}
```

#### Typography Scale
```css
/* Font Family */
font-family: "Inter", sans-serif;

/* Type Scale */
--font-size-xs: 0.75rem;      /* 12px */
--font-size-sm: 0.875rem;     /* 14px */
--font-size-base: 1rem;       /* 16px */
--font-size-lg: 1.125rem;     /* 18px */
--font-size-xl: 1.25rem;      /* 20px */
--font-size-2xl: 1.5rem;      /* 24px */
--font-size-3xl: 1.875rem;    /* 30px */

/* Line Heights */
--line-height-tight: 1.25;
--line-height-normal: 1.5;
--line-height-relaxed: 1.75;
```

#### Spacing System
```css
/* Spacing Scale (0.25rem = 4px base) */
--spacing-1: 0.25rem;   /* 4px */
--spacing-2: 0.5rem;    /* 8px */
--spacing-3: 0.75rem;   /* 12px */
--spacing-4: 1rem;      /* 16px */
--spacing-6: 1.5rem;    /* 24px */
--spacing-8: 2rem;      /* 32px */
--spacing-12: 3rem;     /* 48px */
--spacing-16: 4rem;     /* 64px */
```

### Component Library

#### Core Primitives
- **Card**: Content containers with elevation and padding
- **Badge**: Status indicators with variant support (default, secondary, destructive)
- **Button**: Interactive elements with size/variant options (default, destructive, outline, secondary, ghost, link)
- **Input**: Form controls with validation states
- **Select**: Dropdown menus with search and multi-select
- **Tabs**: Navigation within content areas
- **Sheet**: Overlay panels for detailed information (Evidence drawer)

#### Data Visualization Components
```typescript
// Score Gauge Component
interface ScoreGaugeProps {
  score: number | null;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  confidence?: 'high' | 'medium' | 'low';
}

// Trend Chart Component  
interface TrendChartProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
}

// Heatmap Component
interface HeatmapProps {
  data: Array<{
    x: string;
    y: string; 
    value: number;
    confidence?: string;
  }>;
  colorScale?: string[];
}
```

#### Interaction States
- **Hover**: Subtle background color shift with transition
- **Focus**: Ring outline with keyboard navigation support
- **Active**: Pressed state with scale/color feedback
- **Disabled**: Reduced opacity with pointer-events disabled
- **Loading**: Skeleton states and progress indicators

### Accessibility Standards

#### WCAG 2.1 AA Compliance
- **Color Contrast**: Minimum 4.5:1 for normal text, 3:1 for large text
- **Keyboard Navigation**: Full keyboard support for all interactive elements
- **Screen Reader Support**: Semantic HTML with proper ARIA labels
- **Focus Management**: Visible focus indicators and logical tab order

#### Implementation Guidelines
```typescript
// Data-testid attributes for testing
<Button data-testid="button-create-portfolio">Create Portfolio</Button>
<Card data-testid={`card-portal-${portal.id}`}>Portal Card</Card>

// ARIA attributes for accessibility
<Sheet aria-describedby="evidence-description">
  <SheetHeader>
    <SheetTitle>Evidence & Sources</SheetTitle>
    <div id="evidence-description">
      Detailed analysis sources and documentation
    </div>
  </SheetHeader>
</Sheet>
```

---

## User Experience Guidelines

### Navigation Architecture

#### Sidebar Navigation Pattern
- **Hub**: Dashboard overview and quick actions
- **Explorer**: Portal discovery and management  
- **Portfolios**: Multi-portfolio tracking
- **Compare Studio**: Head-to-head analysis tools
- **Benchmarks**: Industry comparisons and cohort analysis

#### Content Hierarchy
1. **Primary Navigation**: Sidebar with persistent access to core modules
2. **Secondary Navigation**: Tabs within modules (Overview, LQI, MEI, DSHI, PFOS, Profile)
3. **Contextual Actions**: Floating action buttons and inline controls
4. **Evidence Integration**: Persistent access via drawer/sheet overlay

### Responsive Design Strategy

#### Breakpoint System
```css
/* Mobile First Approach */
@media (min-width: 640px) { /* sm */ }
@media (min-width: 768px) { /* md */ }
@media (min-width: 1024px) { /* lg */ }
@media (min-width: 1280px) { /* xl */ }
@media (min-width: 1536px) { /* 2xl */ }
```

#### Layout Adaptations
- **Mobile (< 768px)**: Single column layout, collapsed sidebar, stacked cards
- **Tablet (768px - 1024px)**: Two-column layout, overlay sidebar, responsive grids
- **Desktop (> 1024px)**: Three-panel layout, persistent sidebar, data tables

### Theme Management

#### Dark Mode Implementation
```typescript
const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
```

### Micro-Interactions

#### Loading States
- **Skeleton Loading**: Animated placeholders during data fetch
- **Progressive Loading**: Incremental content reveal for large datasets
- **Optimistic Updates**: Immediate UI feedback with background sync

#### Feedback Patterns
- **Toast Notifications**: Success/error messages with auto-dismiss
- **Progress Indicators**: Multi-step workflow completion status
- **Validation Feedback**: Real-time form validation with helpful messaging

---

## Data & Analytics Framework

### Metric Definitions & Calculations

#### LQI (Listing Quality Index)
```typescript
interface LQIComponents {
  imageQuality: {
    imagesAvg: number;        // Average images per listing
    p10: number;              // 10th percentile threshold
    issues: string[];         // Quality issues detected
  };
  mediaCoverage: {
    videoPct: number;         // Percentage with video content
    tourPct: number;          // Percentage with virtual tours
  };
  freshness: {
    medianDays: number;       // Median days since update
    cohorts: {
      freshPct: number;       // Fresh content percentage
      recentPct: number;      // Recently updated percentage
      stalePct: number;       // Stale content percentage
    };
  };
  description: {
    charCountAvg: number;     // Average description length
    readingGrade: number;     // Reading grade level
    schemaDetected: boolean;  // Structured data presence
  };
}
```

#### MEI (Market Experience Index)
```typescript
interface MEIComponents {
  consumers: {
    satisfaction: number;     // App store ratings aggregated
    inputs: {
      ios: number;           // iOS app rating
      android: number;       // Android app rating
      trustpilot: number;    // Trustpilot score
    };
  };
  agents: {
    satisfaction: number;     // Agent satisfaction score
    efficiency?: number;      // Operational efficiency
    ops: {
      responseSlaPct: number; // SLA compliance rate
      ttfReplyMin: number;    // Time to first reply
      leadAcceptPct: number;  // Lead acceptance rate
    };
  };
  employees: {
    glassdoor: number;        // Glassdoor rating
    satisfaction: number;     // Internal satisfaction
    culture: {
      workLife: number;       // Work-life balance
      career: number;         // Career development
      compensation: number;   // Compensation satisfaction
    };
  };
}
```

#### DSHI (Discoverability & SEO Health Index)
```typescript
interface DSHIComponents {
  performance: {
    mobilePassRate: number;   // Mobile Core Web Vitals pass rate
    desktopPassRate: number;  // Desktop Core Web Vitals pass rate
    cwvScore: number;         // Composite CWV score
  };
  seoMarketing: {
    organicReach: {
      keywordsAll: number;    // Total tracked keywords
      keywordsTop3: number;   // Top 3 position keywords
      trafficEstimates: number; // Estimated organic traffic
    };
    backlinkHealth: {
      uniqueDomains: number;  // Unique referring domains
      totalBacklinks: number; // Total backlink count
    };
    indexability: {
      coverageErrors: number; // Coverage errors detected
      robotsDisallows: string[]; // Blocked crawl paths
    };
  };
}
```

#### PFOS (Portal Feature Offering Score)
```typescript
interface PFOSComponents {
  facets: {
    navigationClarity: number;      // Navigation UX score
    leadCtas: number;              // CTA effectiveness
    accessibility: number;         // Accessibility compliance
    mobileResponsiveness: number;  // Mobile optimization
    searchInnovation: number;      // Search feature quality
    mediaRichness: number;         // Rich media integration
    duplicationHandling: number;   // Duplicate listing management
  };
  monetizationSignals: {
    premiumListings: number;      // Premium listing adoption
    agentSubscriptions: number;   // Agent subscription rate
    leadGenRevenue: number;       // Lead generation revenue
  };
}
```

### GPPI Composite Scoring

#### Weighted Aggregation
```typescript
const calculateGPPI = (snapshot: Snapshot): number => {
  const weights = {
    lqi: 0.25,    // 25% - Content quality foundation
    mei: 0.30,    // 30% - Market experience primary
    dshi: 0.25,   // 25% - Discoverability crucial
    pfos: 0.20    // 20% - Feature differentiation
  };
  
  const scores = {
    lqi: snapshot.lqi?.score ?? null,
    mei: snapshot.mei?.score ?? null, 
    dshi: snapshot.seoi?.score ?? null,
    pfos: snapshot.pfos?.score ?? null
  };
  
  // Only calculate if we have at least 3 of 4 metrics
  const validScores = Object.values(scores).filter(s => s !== null);
  if (validScores.length < 3) return null;
  
  const weightedSum = Object.entries(scores)
    .filter(([_, score]) => score !== null)
    .reduce((sum, [metric, score]) => sum + (score! * weights[metric as keyof typeof weights]), 0);
    
  const totalWeight = Object.entries(scores)
    .filter(([_, score]) => score !== null)
    .reduce((sum, [metric, _]) => sum + weights[metric as keyof typeof weights], 0);
    
  return Math.round(weightedSum / totalWeight);
};
```

### Gap Analysis & Insights

#### Component Contribution Analysis
```typescript
const calculateGapContribution = (
  leaderSnapshot: Snapshot,
  competitorSnapshot: Snapshot,
  metric: keyof ComparisonMetrics
): ComponentBreakdown[] => {
  switch (metric) {
    case 'lqi':
      const leaderLQI = leaderSnapshot.lqi?.subs;
      const competitorLQI = competitorSnapshot.lqi?.subs;
      
      return [
        {
          name: "Image Quality",
          contribution: (leaderLQI?.imageQuality?.imagesAvg ?? 0) - 
                       (competitorLQI?.imageQuality?.imagesAvg ?? 0),
          description: "Average images per listing gap"
        },
        // ... other components
      ];
  }
};
```

### Evidence Source Integration

#### Evidence Metadata Structure
```typescript
interface EvidenceSource {
  key: string;                    // Unique identifier
  label: string;                  // Display name
  description: string;            // Methodology description
  confidence: 'high' | 'medium' | 'low'; // Data confidence level
  lastUpdated: string;           // ISO timestamp
  sourceUrl?: string;            // Original data source
  methodology: string;           // Analysis methodology
  sampleSize?: number;           // Data sample size
  limitations?: string[];        // Known limitations
}

const evidenceSources: Record<string, EvidenceSource> = {
  image_analysis: {
    key: "image_analysis",
    label: "Image Analysis",
    description: "Automated visual analysis of listing images including resolution, composition, and quality metrics",
    confidence: "high",
    methodology: "Computer vision algorithms analyze image dimensions, quality, and composition using ML models",
    sampleSize: 10000,
    limitations: ["Limited to public listing images", "Cannot assess subjective quality"]
  }
  // ... other sources
};
```

---

## Performance & Scalability

### Performance Targets

#### Core Metrics
- **Time to Interactive (TTI)**: < 2.5 seconds on 3G connection
- **First Contentful Paint (FCP)**: < 1.5 seconds
- **Route Transitions**: < 200ms between page navigation
- **Data Loading**: < 500ms for cached queries, < 2s for fresh data
- **Search Response**: < 300ms for portal/portfolio search

#### Optimization Strategies

##### Frontend Performance
```typescript
// Code splitting with React.lazy
const CompareStudio = lazy(() => import('./pages/compare-studio'));
const Explorer = lazy(() => import('./pages/explorer'));

// Memoization for expensive calculations
const MemoizedScoreGauge = memo(ScoreGauge);
const MemoizedTrendChart = memo(TrendChart);

// Virtual scrolling for large lists
import { FixedSizeList as List } from 'react-window';

// TanStack Query caching configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,      // 5 minutes
      cacheTime: 10 * 60 * 1000,     // 10 minutes
      refetchOnWindowFocus: false,
      retry: 2,
    },
  },
});
```

##### Backend Performance
```typescript
// Pagination for large datasets
interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Database query optimization
const getPortalsWithSnapshots = async (
  page = 1, 
  limit = 20
): Promise<PaginatedResponse<PortalWithSnapshot>> => {
  const offset = (page - 1) * limit;
  
  const [portals, total] = await Promise.all([
    db.select({
      portal: portals,
      snapshot: snapshots,
      brand: brands
    })
    .from(portals)
    .leftJoin(snapshots, eq(portals.id, snapshots.portalId))
    .leftJoin(brands, eq(portals.brandId, brands.id))
    .limit(limit)
    .offset(offset),
    
    db.select({ count: count() }).from(portals)
  ]);
  
  return {
    data: portals,
    pagination: {
      page,
      limit,
      total: total[0].count,
      totalPages: Math.ceil(total[0].count / limit)
    }
  };
};
```

### Scalability Architecture

#### Data Processing Pipeline
```typescript
// Snapshot aggregation for dashboard
interface AggregatedMetrics {
  totalPortals: number;
  avgGppiScore: number;
  trendingUp: number;
  trendingDown: number;
  lastScanTime: string;
  coverageByCountry: Record<string, number>;
}

// Background processing for metric calculations
const processSnapshotMetrics = async (snapshot: Snapshot) => {
  const gppiScore = calculateGPPI(snapshot);
  const trends = calculateTrends(snapshot);
  const insights = generateInsights(snapshot);
  
  await db.update(snapshots)
    .set({ 
      gppiScore,
      trends: JSON.stringify(trends),
      insights: JSON.stringify(insights),
      processedAt: new Date()
    })
    .where(eq(snapshots.id, snapshot.id));
};
```

#### Caching Strategy
- **Client-Side**: TanStack Query with stale-while-revalidate pattern
- **Server-Side**: Redis for session storage and frequently accessed data
- **CDN**: Static assets and computed aggregations
- **Database**: Materialized views for complex aggregations

### Real-Time Updates

#### WebSocket Integration (Future)
```typescript
// Real-time subscription for portfolio updates
const useRealtimePortfolios = (portfolioId: string) => {
  const [data, setData] = useState<Portfolio[]>([]);
  
  useEffect(() => {
    const ws = new WebSocket(`wss://api.coraly.com/portfolios/${portfolioId}/subscribe`);
    
    ws.onmessage = (event) => {
      const update = JSON.parse(event.data);
      setData(prev => updatePortfolioData(prev, update));
    };
    
    return () => ws.close();
  }, [portfolioId]);
  
  return data;
};
```

---

## Security & Compliance

### Authentication & Authorization

#### User Management
```typescript
// Role-based access control
export enum UserRole {
  VIEWER = 'viewer',        // Read-only access
  OPERATOR = 'operator',    // Portal management
  ADMIN = 'admin'          // Full system access
}

export enum UserPlan {
  FREE = 'free',           // Limited features
  PROFESSIONAL = 'professional', // Full features
  ENTERPRISE = 'enterprise' // Custom features + support
}

// JWT token structure
interface JWTPayload {
  sub: string;             // User ID
  email: string;           // User email
  role: UserRole;          // Access level
  plan: UserPlan;          // Feature tier
  iat: number;            // Issued at
  exp: number;            // Expires at
}
```

#### Session Management
```typescript
// Express session configuration
app.use(session({
  secret: process.env.SESSION_SECRET!,
  store: new (require('connect-pg-simple')(session))({
    pool: db.pool,         // PostgreSQL connection pool
    tableName: 'sessions'
  }),
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000  // 24 hours
  }
}));
```

### Data Protection

#### PII Minimization
- **User Data**: Only store essential identifiers and preferences
- **Portal Data**: Aggregate metrics without individual listing details
- **Analytics**: Hash or tokenize personal identifiers
- **Evidence**: Store references to sources, not raw personal data

#### Encryption Standards
- **Data in Transit**: TLS 1.3 for all client-server communication
- **Data at Rest**: AES-256 encryption for sensitive database fields
- **API Keys**: Bcrypt hashing with salt for stored credentials
- **Session Tokens**: Cryptographically secure random generation

### Audit & Compliance

#### Audit Trail Requirements
```typescript
interface AuditEvent {
  id: string;
  userId: string;
  action: string;            // CREATE, READ, UPDATE, DELETE
  resource: string;          // portal, portfolio, comparison
  resourceId: string;        // Affected resource ID
  timestamp: Date;
  ipAddress: string;
  userAgent: string;
  changes?: Record<string, any>; // Before/after for updates
  metadata?: Record<string, any>; // Additional context
}

// Audit logging middleware
const auditLogger = (action: string, resource: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const auditEvent: AuditEvent = {
      id: generateId(),
      userId: req.user?.id,
      action,
      resource,
      resourceId: req.params.id,
      timestamp: new Date(),
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      metadata: { query: req.query, body: req.body }
    };
    
    // Log to audit table
    auditRepository.create(auditEvent);
    next();
  };
};
```

#### Evidence Provenance
- **Source Attribution**: Full chain of custody for all data sources
- **Methodology Documentation**: Detailed calculation methods and assumptions
- **Version Control**: Track changes to algorithms and data processing
- **External Dependencies**: Monitor and validate third-party data sources

### Compliance Framework

#### GDPR Requirements (If Applicable)
- **Data Minimization**: Collect only necessary business data
- **Right to Access**: User data export functionality
- **Right to Deletion**: Account and data removal workflows
- **Data Portability**: Standard export formats for user data

#### Industry Standards
- **SOC 2 Type II**: Security, availability, and confidentiality controls
- **ISO 27001**: Information security management system
- **OWASP Top 10**: Web application security best practices
- **NIST Cybersecurity Framework**: Risk management and incident response

---

## Implementation Roadmap

### Phase 1: Foundation & Core Platform (Completed)
**Duration**: 8 weeks  
**Status**: ✅ Complete

#### Deliverables
- ✅ React/TypeScript frontend with shadcn/ui design system
- ✅ Express backend with Drizzle ORM and PostgreSQL
- ✅ Core schema: users, brands, portals, portfolios, snapshots
- ✅ Basic authentication and session management
- ✅ Dashboard overview with metric visualization
- ✅ Explorer with portal discovery and search

### Phase 2: Compare Studio Enhancement (Recently Completed)
**Duration**: 6 weeks  
**Status**: ✅ Complete

#### Deliverables
- ✅ Three-panel comparison layout (Scorecards, Drivers, Evidence)
- ✅ Head-to-head analysis with win/loss tallies
- ✅ Data-driven gap analysis using actual snapshot structure
- ✅ Evidence integration with source documentation
- ✅ Interactive scorecards with sparklines and metric switching
- ✅ Proper null semantics for zero vs missing data

### Phase 3: Explorer & Portfolio Upgrades (In Progress)
**Duration**: 4 weeks  
**Status**: 🔄 In Progress

#### Deliverables
- Portal filtering and advanced search capabilities
- Portfolio creation and management workflows
- Cohort analysis and benchmarking tools
- Branded logo integration (Property Finder, Bayut, OLX)
- Performance optimization and loading states

### Phase 4: Evidence Intelligence (Planned)
**Duration**: 6 weeks  
**Status**: 📋 Planned

#### Deliverables
- Advanced evidence source management
- Confidence scoring and validation workflows
- Automated insight generation and alerts
- Evidence quality monitoring and reporting
- API integrations for real-time data sources

### Phase 5: Advanced Analytics (Future)
**Duration**: 8 weeks  
**Status**: 🔮 Future

#### Deliverables
- Predictive analytics and trend forecasting
- Market opportunity identification
- Competitive intelligence automation
- Custom report generation and scheduling
- Advanced visualization and dashboard customization

### Dependencies & Risk Mitigation

#### Technical Dependencies
- **Database Migration**: Schema evolution requires careful versioning
- **API Stability**: Frontend/backend contract maintenance during rapid iteration
- **Third-Party Integrations**: Data source availability and rate limiting
- **Performance Optimization**: Query optimization as data volume grows

#### Risk Mitigation Strategies
- **Rollback Capabilities**: Database and code rollback procedures
- **Feature Flags**: Gradual rollout of new functionality
- **Monitoring & Alerting**: Comprehensive error tracking and performance monitoring
- **Load Testing**: Stress testing before major releases

### Success Metrics

#### Adoption Metrics
- **User Engagement**: Daily/weekly active users, session duration
- **Feature Utilization**: Compare Studio usage, evidence access rates
- **Portfolio Growth**: Number of portfolios created and maintained
- **Data Coverage**: Portal coverage across regions and verticals

#### Business Impact Metrics
- **Time to Insight**: Reduction in analysis time for portfolio decisions
- **Decision Quality**: Accuracy of performance predictions and recommendations
- **Competitive Advantage**: Market share changes for platform users
- **ROI**: Revenue impact from platform-driven optimizations

#### Technical Performance Metrics
- **Availability**: 99.9% uptime SLA
- **Performance**: <2.5s page load times, <200ms API response times
- **Scalability**: Support for 10,000+ concurrent users
- **Data Quality**: <1% error rate in metric calculations

---

## Conclusion

The Coraly GPPI Platform represents a comprehensive enterprise solution for property portal performance analysis. With its sophisticated Compare Studio, evidence-based insights, and scalable architecture, the platform enables data-driven decision making for marketplace operators, investors, and industry analysts.

The modular design ensures maintainability and extensibility while the robust technical foundation supports enterprise-scale deployment. The implementation roadmap provides a clear path for continued enhancement and feature expansion.

This PRD serves as the definitive specification for the platform's current state and future development, ensuring alignment between product vision, technical implementation, and business objectives.

---

**Document Version**: 1.0  
**Last Updated**: September 26, 2025  
**Next Review**: December 26, 2025