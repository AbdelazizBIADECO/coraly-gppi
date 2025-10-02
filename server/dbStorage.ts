import { db } from "./db";
import {
  users,
  brands,
  portals,
  portfolios,
  snapshots,
  marketplaceProfiles,
  riskAssessments,
  actionItems,
  evidences,
  newsItems,
  plans,
  billingEvents,
  telemetryEvents,
  forumEvidences,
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
import { eq, and, inArray, desc, asc } from "drizzle-orm";
import bcrypt from "bcrypt";
import { getPlanFeatures } from "@shared/planConfig";
import type { IStorage, NewsFilters, GlobalNewsFilters } from "./storage";

export class DbStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(user.password, 10);
    const result = await db
      .insert(users)
      .values({
        ...user,
        password: hashedPassword,
      })
      .returning();
    return result[0];
  }

  async verifyUserCredentials(username: string, password: string): Promise<User | null> {
    const user = await this.getUserByUsername(username);
    if (!user) return null;

    const isValid = await bcrypt.compare(password, user.password);
    return isValid ? user : null;
  }

  // Brands
  async getBrand(id: string): Promise<Brand | undefined> {
    const result = await db.select().from(brands).where(eq(brands.id, id)).limit(1);
    return result[0];
  }

  async getAllBrands(): Promise<Brand[]> {
    return await db.select().from(brands);
  }

  async createBrand(brand: InsertBrand): Promise<Brand> {
    const result = await db.insert(brands).values(brand).returning();
    return result[0];
  }

  // Portals
  async getPortal(id: string): Promise<Portal | undefined> {
    const result = await db.select().from(portals).where(eq(portals.id, id)).limit(1);
    return result[0];
  }

  async getAllPortals(): Promise<Portal[]> {
    return await db.select().from(portals);
  }

  async getPortalsByBrand(brandId: string): Promise<Portal[]> {
    return await db.select().from(portals).where(eq(portals.brandId, brandId));
  }

  async createPortal(portal: InsertPortal): Promise<Portal> {
    const result = await db.insert(portals).values(portal).returning();
    return result[0];
  }

  // Portfolios
  async getPortfolio(id: string): Promise<Portfolio | undefined> {
    const result = await db.select().from(portfolios).where(eq(portfolios.id, id)).limit(1);
    return result[0];
  }

  async getPortfoliosByUser(userId: string): Promise<Portfolio[]> {
    return await db.select().from(portfolios).where(eq(portfolios.ownerUserId, userId));
  }

  async createPortfolio(portfolio: InsertPortfolio): Promise<Portfolio> {
    const result = await db.insert(portfolios).values(portfolio).returning();
    return result[0];
  }

  // Snapshots
  async getSnapshot(id: string): Promise<Snapshot | undefined> {
    const result = await db.select().from(snapshots).where(eq(snapshots.id, id)).limit(1);
    return result[0];
  }

  async getLatestSnapshotByPortal(portalId: string): Promise<Snapshot | undefined> {
    const result = await db
      .select()
      .from(snapshots)
      .where(eq(snapshots.portalId, portalId))
      .orderBy(desc(snapshots.asOf))
      .limit(1);
    return result[0];
  }

  async getSnapshotsByPortal(portalId: string): Promise<Snapshot[]> {
    return await db
      .select()
      .from(snapshots)
      .where(eq(snapshots.portalId, portalId))
      .orderBy(desc(snapshots.asOf));
  }

  async getAllSnapshots(): Promise<Snapshot[]> {
    return await db.select().from(snapshots).orderBy(desc(snapshots.asOf));
  }

  async createSnapshot(snapshot: InsertSnapshot): Promise<Snapshot> {
    const result = await db.insert(snapshots).values(snapshot).returning();
    return result[0];
  }

  // Marketplace Profiles
  async getMarketplaceProfile(portalId: string): Promise<MarketplaceProfile | undefined> {
    const result = await db
      .select()
      .from(marketplaceProfiles)
      .where(eq(marketplaceProfiles.portalId, portalId))
      .limit(1);
    return result[0];
  }

  async createMarketplaceProfile(profile: InsertMarketplaceProfile): Promise<MarketplaceProfile> {
    const result = await db.insert(marketplaceProfiles).values(profile).returning();
    return result[0];
  }

  // Risk Assessments
  async getRiskAssessment(portalId: string): Promise<RiskAssessment | undefined> {
    const result = await db
      .select()
      .from(riskAssessments)
      .where(eq(riskAssessments.portalId, portalId))
      .limit(1);
    return result[0];
  }

  async createRiskAssessment(assessment: InsertRiskAssessment): Promise<RiskAssessment> {
    const result = await db.insert(riskAssessments).values(assessment).returning();
    return result[0];
  }

  // Action Items
  async getActionItem(id: string): Promise<ActionItem | undefined> {
    const result = await db.select().from(actionItems).where(eq(actionItems.id, id)).limit(1);
    return result[0];
  }

  async getActionItemsByPortal(portalId: string): Promise<ActionItem[]> {
    return await db.select().from(actionItems).where(eq(actionItems.portalId, portalId));
  }

  async createActionItem(actionItem: InsertActionItem): Promise<ActionItem> {
    const result = await db.insert(actionItems).values(actionItem).returning();
    return result[0];
  }

  async updateActionItemStatus(id: string, status: string): Promise<ActionItem | undefined> {
    const result = await db
      .update(actionItems)
      .set({ status })
      .where(eq(actionItems.id, id))
      .returning();
    return result[0];
  }

  // Evidence
  async getEvidenceByClaimKey(claimKey: string): Promise<Evidence | undefined> {
    const result = await db.select().from(evidences).where(eq(evidences.claimKey, claimKey)).limit(1);
    return result[0];
  }

  async listEvidenceByPortal(portalId: string): Promise<Evidence[]> {
    return await db.select().from(evidences).where(eq(evidences.portalId, portalId));
  }

  async getAllEvidences(): Promise<Evidence[]> {
    return await db.select().from(evidences);
  }

  async upsertEvidence(evidence: InsertEvidence): Promise<Evidence> {
    const existing = await this.getEvidenceByClaimKey(evidence.claimKey);
    if (existing) {
      const result = await db
        .update(evidences)
        .set(evidence)
        .where(eq(evidences.claimKey, evidence.claimKey))
        .returning();
      return result[0];
    } else {
      const result = await db.insert(evidences).values(evidence).returning();
      return result[0];
    }
  }

  async coverageForKeys(
    keys: string[]
  ): Promise<{ total: number; evidenced: number; missingKeys: string[] }> {
    const allEvidences = await db.select().from(evidences);
    const evidenceKeys = allEvidences.map((e) => e.claimKey);
    const missingKeys = keys.filter((key) => !evidenceKeys.includes(key));

    return {
      total: keys.length,
      evidenced: keys.length - missingKeys.length,
      missingKeys,
    };
  }

  // News
  async getNewsItem(id: string): Promise<NewsItem | undefined> {
    const result = await db.select().from(newsItems).where(eq(newsItems.id, id)).limit(1);
    return result[0];
  }

  async getNewsForPortal(
    portalId: string,
    filters?: NewsFilters
  ): Promise<{ items: NewsItem[]; nextCursor?: string }> {
    const limit = filters?.limit || 30;
    const allNews = await db.select().from(newsItems).orderBy(desc(newsItems.publishedAt));

    let items = allNews.filter(
      (item) => item.portals?.some((portal) => portal.id === portalId) || false
    );

    if (filters?.topics && filters.topics.length > 0) {
      items = items.filter(
        (item) => item.topics?.some((topic) => filters.topics!.includes(topic)) || false
      );
    }

    if (filters?.regions && filters.regions.length > 0) {
      items = items.filter(
        (item) => item.regions?.some((region) => filters.regions!.includes(region)) || false
      );
    }

    if (filters?.countries && filters.countries.length > 0) {
      items = items.filter(
        (item) => item.countries?.some((country) => filters.countries!.includes(country)) || false
      );
    }

    if (filters?.since) {
      const sinceDate = new Date(filters.since);
      items = items.filter((item) => new Date(item.publishedAt) >= sinceDate);
    }

    const sort = filters?.sort || "new";
    if (sort === "top") {
      items = items.sort((a, b) => (b.rankScore || 0) - (a.rankScore || 0));
    }

    const limitedItems = items.slice(0, limit);

    return {
      items: limitedItems,
      nextCursor: items.length > limit ? `cursor_${limit}` : undefined,
    };
  }

  async getGlobalNews(
    filters?: GlobalNewsFilters
  ): Promise<{ items: NewsItem[]; nextCursor?: string }> {
    const limit = filters?.limit || 50;
    const allNews = await db.select().from(newsItems).orderBy(desc(newsItems.publishedAt));

    let items = allNews;

    if (filters?.regions && filters.regions.length > 0) {
      items = items.filter(
        (item) => item.regions?.some((region) => filters.regions!.includes(region)) || false
      );
    }

    if (filters?.countries && filters.countries.length > 0) {
      items = items.filter(
        (item) => item.countries?.some((country) => filters.countries!.includes(country)) || false
      );
    }

    if (filters?.portals && filters.portals.length > 0) {
      items = items.filter(
        (item) => item.portals?.some((portal) => filters.portals!.includes(portal.id)) || false
      );
    }

    if (filters?.topics && filters.topics.length > 0) {
      items = items.filter(
        (item) => item.topics?.some((topic) => filters.topics!.includes(topic)) || false
      );
    }

    const sort = filters?.sort || "new";
    if (sort === "top") {
      items = items.sort((a, b) => (b.rankScore || 0) - (a.rankScore || 0));
    }

    const limitedItems = items.slice(0, limit);

    return {
      items: limitedItems,
      nextCursor: items.length > limit ? `cursor_${limit}` : undefined,
    };
  }

  async createNewsItem(newsItem: InsertNewsItem): Promise<NewsItem> {
    const result = await db.insert(newsItems).values(newsItem).returning();
    return result[0];
  }

  // Plans & Billing
  async getPlan(planKey: PlanKey): Promise<Plan | undefined> {
    const result = await db.select().from(plans).where(eq(plans.planKey, planKey)).limit(1);
    return result[0];
  }

  async getAllPlans(): Promise<Plan[]> {
    return await db.select().from(plans).orderBy(asc(plans.sortOrder));
  }

  async createPlan(plan: InsertPlan): Promise<Plan> {
    const result = await db.insert(plans).values(plan).returning();
    return result[0];
  }

  async updateUserPlan(
    userId: string,
    planKey: PlanKey,
    features?: any
  ): Promise<User | undefined> {
    const planFeatures = features || getPlanFeatures(planKey);
    const result = await db
      .update(users)
      .set({
        plan: planKey,
        features: planFeatures,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return result[0];
  }

  async getUserWithFeatures(userId: string): Promise<User | undefined> {
    return await this.getUser(userId);
  }

  // Billing Events
  async createBillingEvent(event: InsertBillingEvent): Promise<BillingEvent> {
    const result = await db.insert(billingEvents).values(event).returning();
    return result[0];
  }

  async getBillingEventsByUser(userId: string): Promise<BillingEvent[]> {
    return await db.select().from(billingEvents).where(eq(billingEvents.userId, userId));
  }

  // Telemetry
  async createTelemetryEvent(event: InsertTelemetryEvent): Promise<TelemetryEvent> {
    const result = await db.insert(telemetryEvents).values(event).returning();
    return result[0];
  }

  async getTelemetryEventsByUser(userId: string, limit?: number): Promise<TelemetryEvent[]> {
    const query = db.select().from(telemetryEvents).where(eq(telemetryEvents.userId, userId));
    if (limit) {
      return await query.limit(limit);
    }
    return await query;
  }

  // Forum Evidence
  async getForumEvidence(
    portalId: string,
    country?: string,
    limit?: number
  ): Promise<ForumEvidence[]> {
    let query = db.select().from(forumEvidences).where(eq(forumEvidences.portalId, portalId));

    const results = await query;
    let filtered = results;

    if (country) {
      filtered = filtered.filter((e) => e.country === country);
    }

    const seen = new Set<string>();
    const deduped = filtered.filter((e) => {
      if (seen.has(e.forumId)) return false;
      seen.add(e.forumId);
      return true;
    });

    if (limit) {
      return deduped.slice(0, limit);
    }

    return deduped;
  }

  async getForumDrivers(
    portalId: string,
    window?: string
  ): Promise<{
    positive: { driver: string; count: number }[];
    negative: { driver: string; count: number }[];
  }> {
    const evidence = await db
      .select()
      .from(forumEvidences)
      .where(eq(forumEvidences.portalId, portalId));

    const positiveMap = new Map<string, number>();
    const negativeMap = new Map<string, number>();

    for (const item of evidence) {
      if (item.sentiment === "positive") {
        for (const driver of item.drivers) {
          positiveMap.set(driver, (positiveMap.get(driver) || 0) + 1);
        }
      } else if (item.sentiment === "negative") {
        for (const driver of item.drivers) {
          negativeMap.set(driver, (negativeMap.get(driver) || 0) + 1);
        }
      }
    }

    const positive = Array.from(positiveMap.entries())
      .map(([driver, count]) => ({ driver, count }))
      .sort((a, b) => b.count - a.count);

    const negative = Array.from(negativeMap.entries())
      .map(([driver, count]) => ({ driver, count }))
      .sort((a, b) => b.count - a.count);

    return { positive, negative };
  }

  async createForumEvidence(evidence: InsertForumEvidence): Promise<ForumEvidence> {
    const result = await db.insert(forumEvidences).values(evidence).returning();
    return result[0];
  }
}
