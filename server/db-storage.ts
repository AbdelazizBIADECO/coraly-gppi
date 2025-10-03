import { db } from "./db";
import { eq, and, desc, sql, gte } from "drizzle-orm";
import { 
  users, brands, portals, portfolios, snapshots, marketplaceProfiles,
  riskAssessments, actionItems, evidences, newsItems, plans, billingEvents,
  telemetryEvents, forumEvidence,
  type User, type InsertUser, type Brand, type InsertBrand,
  type Portal, type InsertPortal, type Portfolio, type InsertPortfolio,
  type Snapshot, type InsertSnapshot, type MarketplaceProfile, type InsertMarketplaceProfile,
  type RiskAssessment, type InsertRiskAssessment, type ActionItem, type InsertActionItem,
  type Evidence, type InsertEvidence, type NewsItem, type InsertNewsItem,
  type Plan, type InsertPlan, type BillingEvent, type InsertBillingEvent,
  type TelemetryEvent, type InsertTelemetryEvent, type ForumEvidence, type InsertForumEvidence,
  type PlanKey
} from "@shared/schema";
import bcrypt from "bcrypt";
import { getPlanFeatures } from "@shared/planConfig";
import type { IStorage, NewsFilters, GlobalNewsFilters } from "./storage";

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const plan = insertUser.plan || "free";
    const features = insertUser.features || getPlanFeatures(plan);
    
    const [user] = await db.insert(users).values({
      ...insertUser,
      password: hashedPassword,
      role: insertUser.role || "viewer",
      plan,
      seatsUsed: insertUser.seatsUsed || 1,
      seatsLimit: insertUser.seatsLimit || 1,
      billingEmail: insertUser.billingEmail || null,
      features
    }).returning();
    
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db.update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async verifyUserCredentials(username: string, password: string): Promise<User | null> {
    const user = await this.getUserByUsername(username);
    if (!user) return null;
    
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return null;
    
    return user;
  }

  async getBrand(id: string): Promise<Brand | undefined> {
    const [brand] = await db.select().from(brands).where(eq(brands.id, id)).limit(1);
    return brand;
  }

  async getAllBrands(): Promise<Brand[]> {
    return await db.select().from(brands);
  }

  async createBrand(insertBrand: InsertBrand): Promise<Brand> {
    const [brand] = await db.insert(brands).values(insertBrand).returning();
    return brand;
  }

  async getPortal(id: string): Promise<Portal | undefined> {
    const [portal] = await db.select().from(portals).where(eq(portals.id, id)).limit(1);
    return portal;
  }

  async getAllPortals(): Promise<Portal[]> {
    return await db.select().from(portals);
  }

  async getPortalsByBrand(brandId: string): Promise<Portal[]> {
    return await db.select().from(portals).where(eq(portals.brandId, brandId));
  }

  async createPortal(insertPortal: InsertPortal): Promise<Portal> {
    const [portal] = await db.insert(portals).values(insertPortal).returning();
    return portal;
  }

  async getPortfolio(id: string): Promise<Portfolio | undefined> {
    const [portfolio] = await db.select().from(portfolios).where(eq(portfolios.id, id)).limit(1);
    return portfolio;
  }

  async getPortfoliosByUser(userId: string): Promise<Portfolio[]> {
    return await db.select().from(portfolios).where(eq(portfolios.ownerUserId, userId));
  }

  async createPortfolio(insertPortfolio: InsertPortfolio): Promise<Portfolio> {
    const [portfolio] = await db.insert(portfolios).values(insertPortfolio).returning();
    return portfolio;
  }

  async getSnapshot(id: string): Promise<Snapshot | undefined> {
    const [snapshot] = await db.select().from(snapshots).where(eq(snapshots.id, id)).limit(1);
    return snapshot;
  }

  async getLatestSnapshotByPortal(portalId: string): Promise<Snapshot | undefined> {
    const [snapshot] = await db.select().from(snapshots)
      .where(eq(snapshots.portalId, portalId))
      .orderBy(desc(snapshots.asOf))
      .limit(1);
    return snapshot;
  }

  async getSnapshotsByPortal(portalId: string): Promise<Snapshot[]> {
    return await db.select().from(snapshots)
      .where(eq(snapshots.portalId, portalId))
      .orderBy(desc(snapshots.asOf));
  }

  async getAllSnapshots(): Promise<Snapshot[]> {
    return await db.select().from(snapshots);
  }

  async createSnapshot(insertSnapshot: InsertSnapshot): Promise<Snapshot> {
    const [snapshot] = await db.insert(snapshots).values(insertSnapshot).returning();
    return snapshot;
  }

  async getMarketplaceProfile(portalId: string): Promise<MarketplaceProfile | undefined> {
    const [profile] = await db.select().from(marketplaceProfiles)
      .where(eq(marketplaceProfiles.portalId, portalId))
      .limit(1);
    return profile;
  }

  async createMarketplaceProfile(insertProfile: InsertMarketplaceProfile): Promise<MarketplaceProfile> {
    const [profile] = await db.insert(marketplaceProfiles).values(insertProfile).returning();
    return profile;
  }

  async getRiskAssessment(portalId: string): Promise<RiskAssessment | undefined> {
    const [assessment] = await db.select().from(riskAssessments)
      .where(eq(riskAssessments.portalId, portalId))
      .limit(1);
    return assessment;
  }

  async createRiskAssessment(insertAssessment: InsertRiskAssessment): Promise<RiskAssessment> {
    const [assessment] = await db.insert(riskAssessments).values(insertAssessment).returning();
    return assessment;
  }

  async getActionItem(id: string): Promise<ActionItem | undefined> {
    const [item] = await db.select().from(actionItems).where(eq(actionItems.id, id)).limit(1);
    return item;
  }

  async getActionItemsByPortal(portalId: string): Promise<ActionItem[]> {
    return await db.select().from(actionItems).where(eq(actionItems.portalId, portalId));
  }

  async createActionItem(insertActionItem: InsertActionItem): Promise<ActionItem> {
    const [item] = await db.insert(actionItems).values(insertActionItem).returning();
    return item;
  }

  async updateActionItemStatus(id: string, status: string): Promise<ActionItem | undefined> {
    const [item] = await db.update(actionItems)
      .set({ status })
      .where(eq(actionItems.id, id))
      .returning();
    return item;
  }

  async getEvidenceByClaimKey(claimKey: string): Promise<Evidence | undefined> {
    const [evidence] = await db.select().from(evidences)
      .where(eq(evidences.claimKey, claimKey))
      .limit(1);
    return evidence;
  }

  async listEvidenceByPortal(portalId: string): Promise<Evidence[]> {
    return await db.select().from(evidences).where(eq(evidences.portalId, portalId));
  }

  async getAllEvidences(): Promise<Evidence[]> {
    return await db.select().from(evidences);
  }

  async upsertEvidence(insertEvidence: InsertEvidence): Promise<Evidence> {
    const existing = await this.getEvidenceByClaimKey(insertEvidence.claimKey);
    
    if (existing) {
      const [updated] = await db.update(evidences)
        .set(insertEvidence)
        .where(eq(evidences.claimKey, insertEvidence.claimKey))
        .returning();
      return updated;
    }
    
    const [evidence] = await db.insert(evidences).values(insertEvidence).returning();
    return evidence;
  }

  async coverageForKeys(keys: string[]): Promise<{ total: number; evidenced: number; missingKeys: string[] }> {
    const allEvidence = await db.select().from(evidences);
    const evidencedKeys = new Set(allEvidence.map(e => e.claimKey));
    const missingKeys = keys.filter(k => !evidencedKeys.has(k));
    
    return {
      total: keys.length,
      evidenced: keys.length - missingKeys.length,
      missingKeys
    };
  }

  async getNewsItem(id: string): Promise<NewsItem | undefined> {
    const [item] = await db.select().from(newsItems).where(eq(newsItems.id, id)).limit(1);
    return item;
  }

  async getNewsForPortal(portalId: string, filters?: NewsFilters): Promise<{ items: NewsItem[]; nextCursor?: string }> {
    let query = db.select().from(newsItems)
      .where(sql`${newsItems.portals}::jsonb @> ${JSON.stringify([{ id: portalId }])}::jsonb`)
      .$dynamic();

    if (filters?.topics && filters.topics.length > 0) {
      query = query.where(sql`${newsItems.topics}::jsonb ?| ${sql.array(filters.topics)}`);
    }

    if (filters?.regions && filters.regions.length > 0) {
      query = query.where(sql`${newsItems.regions}::jsonb ?| ${sql.array(filters.regions)}`);
    }

    if (filters?.countries && filters.countries.length > 0) {
      query = query.where(sql`${newsItems.countries}::jsonb ?| ${sql.array(filters.countries)}`);
    }

    if (filters?.since) {
      const sinceDate = new Date(filters.since);
      query = query.where(gte(newsItems.publishedAt, sinceDate));
    }

    const sort = filters?.sort || 'new';
    if (sort === 'top') {
      query = query.orderBy(desc(newsItems.rankScore));
    } else {
      query = query.orderBy(desc(newsItems.publishedAt));
    }

    const limit = filters?.limit || 30;
    const items = await query.limit(limit);

    return {
      items,
      nextCursor: items.length >= limit ? `cursor_${limit}` : undefined
    };
  }

  async getGlobalNews(filters?: GlobalNewsFilters): Promise<{ items: NewsItem[]; nextCursor?: string }> {
    let query = db.select().from(newsItems).$dynamic();

    if (filters?.regions && filters.regions.length > 0) {
      query = query.where(sql`${newsItems.regions}::jsonb ?| ${sql.array(filters.regions)}`);
    }

    if (filters?.countries && filters.countries.length > 0) {
      query = query.where(sql`${newsItems.countries}::jsonb ?| ${sql.array(filters.countries)}`);
    }

    if (filters?.portals && filters.portals.length > 0) {
      query = query.where(sql`EXISTS (
        SELECT 1 FROM jsonb_array_elements(${newsItems.portals}) AS p
        WHERE p->>'id' = ANY(${sql.array(filters.portals)})
      )`);
    }

    if (filters?.topics && filters.topics.length > 0) {
      query = query.where(sql`${newsItems.topics}::jsonb ?| ${sql.array(filters.topics)}`);
    }

    const sort = filters?.sort || 'new';
    if (sort === 'top') {
      query = query.orderBy(desc(newsItems.rankScore));
    } else {
      query = query.orderBy(desc(newsItems.publishedAt));
    }

    const limit = filters?.limit || 50;
    const items = await query.limit(limit);

    return {
      items,
      nextCursor: items.length >= limit ? `cursor_${limit}` : undefined
    };
  }

  async createNewsItem(insertNewsItem: InsertNewsItem): Promise<NewsItem> {
    const [item] = await db.insert(newsItems).values(insertNewsItem).returning();
    return item;
  }

  async getPlan(planKey: PlanKey): Promise<Plan | undefined> {
    const [plan] = await db.select().from(plans).where(eq(plans.planKey, planKey)).limit(1);
    return plan;
  }

  async getAllPlans(): Promise<Plan[]> {
    return await db.select().from(plans).orderBy(plans.sortOrder);
  }

  async getNextPlan(currentPlanKey: PlanKey): Promise<Plan | undefined> {
    const currentPlan = await this.getPlan(currentPlanKey);
    if (!currentPlan) return undefined;

    const allPlans = await db.select().from(plans).orderBy(plans.seatsIncluded);
    
    const nextPlan = allPlans.find(plan => 
      plan.seatsIncluded > currentPlan.seatsIncluded
    );
    
    return nextPlan;
  }

  async createPlan(insertPlan: InsertPlan): Promise<Plan> {
    const [plan] = await db.insert(plans).values(insertPlan).returning();
    return plan;
  }

  async updateUserPlan(userId: string, planKey: PlanKey, features?: any): Promise<User | undefined> {
    const user = await this.getUser(userId);
    if (!user) return undefined;

    const plan = await this.getPlan(planKey);
    if (!plan) return undefined;

    const [updatedUser] = await db.update(users)
      .set({
        plan: planKey,
        seatsLimit: plan.seatsIncluded,
        features: features || plan.features,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning();

    return updatedUser;
  }

  async getUserWithFeatures(userId: string): Promise<User | undefined> {
    return await this.getUser(userId);
  }

  async createBillingEvent(insertEvent: InsertBillingEvent): Promise<BillingEvent> {
    const [event] = await db.insert(billingEvents).values(insertEvent).returning();
    return event;
  }

  async getBillingEventsByUser(userId: string): Promise<BillingEvent[]> {
    return await db.select().from(billingEvents)
      .where(eq(billingEvents.userId, userId))
      .orderBy(desc(billingEvents.createdAt));
  }

  async createTelemetryEvent(insertEvent: InsertTelemetryEvent): Promise<TelemetryEvent> {
    const [event] = await db.insert(telemetryEvents).values(insertEvent).returning();
    return event;
  }

  async getTelemetryEventsByUser(userId: string, limit: number = 100): Promise<TelemetryEvent[]> {
    return await db.select().from(telemetryEvents)
      .where(eq(telemetryEvents.userId, userId))
      .orderBy(desc(telemetryEvents.createdAt))
      .limit(limit);
  }

  async getForumEvidence(portalId: string, country?: string, limit: number = 5): Promise<ForumEvidence[]> {
    let query = db.select().from(forumEvidence)
      .where(eq(forumEvidence.portalId, portalId))
      .$dynamic();
    
    if (country) {
      query = query.where(eq(forumEvidence.country, country));
    }
    
    const forums = await query
      .orderBy(desc(forumEvidence.confidence), desc(forumEvidence.lastActiveAt));
    
    const seenForums = new Set<string>();
    const deduped = forums.filter(f => {
      if (seenForums.has(f.forumId)) return false;
      seenForums.add(f.forumId);
      return true;
    });
    
    return deduped.slice(0, limit);
  }

  async getForumDrivers(portalId: string, window: string = '90d'): Promise<{
    positive: { driver: string; count: number }[];
    negative: { driver: string; count: number }[];
  }> {
    const days = parseInt(window.replace('d', ''));
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    const forums = await db.select().from(forumEvidence)
      .where(and(
        eq(forumEvidence.portalId, portalId),
        gte(forumEvidence.postedAt, cutoffDate)
      ));
    
    const positiveDrivers = new Map<string, number>();
    const negativeDrivers = new Map<string, number>();
    
    for (const forum of forums) {
      const driverMap = forum.sentiment === 'positive' ? positiveDrivers : 
                        forum.sentiment === 'negative' ? negativeDrivers : null;
      
      if (driverMap && forum.drivers) {
        for (const driver of forum.drivers) {
          driverMap.set(driver, (driverMap.get(driver) || 0) + 1);
        }
      }
    }
    
    const toArray = (map: Map<string, number>) => 
      Array.from(map.entries())
        .map(([driver, count]) => ({ driver, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 2);
    
    return {
      positive: toArray(positiveDrivers),
      negative: toArray(negativeDrivers)
    };
  }

  async createForumEvidence(insertEvidence: InsertForumEvidence): Promise<ForumEvidence> {
    const [evidence] = await db.insert(forumEvidence).values(insertEvidence).returning();
    return evidence;
  }
}
