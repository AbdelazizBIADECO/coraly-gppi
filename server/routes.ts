import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertBrandSchema,
  insertPortalSchema,
  insertPortfolioSchema,
  insertSnapshotSchema,
  insertMarketplaceProfileSchema,
  insertRiskAssessmentSchema,
  insertActionItemSchema,
  insertEvidenceSchema,
  insertNewsItemSchema,
  insertPlanSchema,
  insertBillingEventSchema,
  insertTelemetryEventSchema,
  type PlanKey,
} from "@shared/schema";
import { z } from "zod";
import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("Missing required Stripe secret: STRIPE_SECRET_KEY");
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2024-11-20.acacia",
});

declare module "express-session" {
  interface SessionData {
    userId: string;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication Routes
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const { username, email, password, plan } = req.body;

      if (!username || !email || !password) {
        return res
          .status(400)
          .json({ message: "Username, email, and password are required" });
      }

      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(409).json({ message: "Username already exists" });
      }

      const user = await storage.createUser({
        username,
        email,
        password,
        plan: plan || "free",
        role: "viewer",
      });

      req.session.userId = user.id;

      res.status(201).json({
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          plan: user.plan,
          role: user.role,
          features: user.features,
        },
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Failed to register user" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res
          .status(400)
          .json({ message: "Username and password are required" });
      }

      const user = await storage.verifyUserCredentials(username, password);

      if (!user) {
        return res
          .status(401)
          .json({ message: "Invalid username or password" });
      }

      req.session.userId = user.id;

      res.json({
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          plan: user.plan,
          role: user.role,
          features: user.features,
          seatsUsed: user.seatsUsed,
          seatsLimit: user.seatsLimit,
          subscriptionStatus: user.subscriptionStatus,
        },
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Failed to login" });
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Failed to logout" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  // Centralized feature gating middleware
  const requireFeature = (
    featureName:
      | "news"
      | "compare"
      | "evidence"
      | "apiEnabled"
      | "exportsEnabled",
  ) => {
    return async (req: any, res: any, next: any) => {
      try {
        const userId = req.session.userId;

        if (!userId) {
          return res.status(401).json({ message: "Not authenticated" });
        }

        const user = await storage.getUserWithFeatures(userId);

        if (!user) {
          return res.status(401).json({ message: "Not authenticated" });
        }

        if (!user.features[featureName]) {
          return res.status(403).json({
            message: "Feature not available in your plan",
            feature: featureName,
            currentPlan: user.plan,
          });
        }

        // Attach user to request for downstream use
        req.user = user;
        next();
      } catch (error) {
        res.status(500).json({ message: "Authorization check failed" });
      }
    };
  };

  // Middleware to attach authenticated user without feature check
  const attachUser = async (req: any, res: any, next: any) => {
    try {
      const userId = req.session.userId;

      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const user = await storage.getUserWithFeatures(userId);

      if (!user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      req.user = user;
      next();
    } catch (error) {
      res.status(500).json({ message: "Authorization check failed" });
    }
  };

  // Brands
  app.get("/api/brands", async (req, res) => {
    try {
      const brands = await storage.getAllBrands();
      res.json(brands);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch brands" });
    }
  });

  app.get("/api/brands/:id", async (req, res) => {
    try {
      const brand = await storage.getBrand(req.params.id);
      if (!brand) {
        return res.status(404).json({ message: "Brand not found" });
      }
      res.json(brand);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch brand" });
    }
  });

  app.post("/api/brands", async (req, res) => {
    try {
      const validatedData = insertBrandSchema.parse(req.body);
      const brand = await storage.createBrand(validatedData);
      res.status(201).json(brand);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create brand" });
    }
  });

  // Portals
  app.get("/api/portals", async (req, res) => {
    try {
      const portals = await storage.getAllPortals();
      res.json(portals);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch portals" });
    }
  });

  app.get(
    "/api/portals/with-snapshots",
    requireFeature("compare"),
    async (req, res) => {
      try {
        const portals = await storage.getAllPortals();
        const portalsWithSnapshots = await Promise.all(
          portals.map(async (portal) => {
            const latestSnapshot = await storage.getLatestSnapshotByPortal(
              portal.id,
            );
            return {
              ...portal,
              latestSnapshot,
              gppiScore: latestSnapshot?.gppi?.score || 0,
              trend:
                latestSnapshot?.gppi?.trend30d > 0
                  ? "up"
                  : latestSnapshot?.gppi?.trend30d < 0
                    ? "down"
                    : "stable",
            };
          }),
        );
        res.json(portalsWithSnapshots);
      } catch (error) {
        res
          .status(500)
          .json({ message: "Failed to fetch portals with snapshots" });
      }
    },
  );

  app.get("/api/portals/:id", async (req, res) => {
    try {
      const portal = await storage.getPortal(req.params.id);
      if (!portal) {
        return res.status(404).json({ message: "Portal not found" });
      }
      res.json(portal);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch portal" });
    }
  });

  app.get("/api/brands/:brandId/portals", async (req, res) => {
    try {
      const portals = await storage.getPortalsByBrand(req.params.brandId);
      res.json(portals);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch portals for brand" });
    }
  });

  app.post("/api/portals", async (req, res) => {
    try {
      const validatedData = insertPortalSchema.parse(req.body);
      const portal = await storage.createPortal(validatedData);
      res.status(201).json(portal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create portal" });
    }
  });

  // Portfolios
  app.get("/api/portfolios", async (req, res) => {
    try {
      // In a real app, get userId from session/auth
      const userId = "user-1";
      const portfolios = await storage.getPortfoliosByUser(userId);
      res.json(portfolios);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch portfolios" });
    }
  });

  app.get("/api/portfolios/:id", async (req, res) => {
    try {
      const portfolio = await storage.getPortfolio(req.params.id);
      if (!portfolio) {
        return res.status(404).json({ message: "Portfolio not found" });
      }
      res.json(portfolio);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch portfolio" });
    }
  });

  app.post("/api/portfolios", async (req, res) => {
    try {
      const validatedData = insertPortfolioSchema.parse(req.body);
      const portfolio = await storage.createPortfolio(validatedData);
      res.status(201).json(portfolio);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create portfolio" });
    }
  });

  // Snapshots - Smart feature gating:
  // - All users can access their own portal's snapshots (for MEI/LQI/DSHI/PFOS detail pages)
  // - Requires 'compare' feature to access competitor portals
  app.get(
    "/api/portals/:portalId/snapshots",
    attachUser,
    async (req: any, res) => {
      try {
        const user = req.user;
        const requestedPortalId = req.params.portalId;

        // Check if this is the user's own portal (in demo, portal-1 is user-1's portal)
        // In production: query user-portal association table
        const isOwnPortal = requestedPortalId === "portal-1";

        // Deny-by-default: require 'compare' feature for competitor portals
        const hasCompare = !!user.features?.compare;
        if (!isOwnPortal && !hasCompare) {
          return res.status(403).json({
            message:
              "Competitor portal access requires Pro+ plan with Compare feature",
            feature: "compare",
            currentPlan: user.plan,
          });
        }

        const snapshots = await storage.getSnapshotsByPortal(requestedPortalId);
        res.json(snapshots);
      } catch (error) {
        res.status(500).json({ message: "Failed to fetch snapshots" });
      }
    },
  );

  app.get(
    "/api/portals/:portalId/snapshots/latest",
    attachUser,
    async (req: any, res) => {
      try {
        const user = req.user;
        const requestedPortalId = req.params.portalId;

        // Check if this is the user's own portal
        const isOwnPortal = requestedPortalId === "portal-1";

        // Deny-by-default: require 'compare' feature for competitor portals
        const hasCompare = !!user.features?.compare;
        if (!isOwnPortal && !hasCompare) {
          return res.status(403).json({
            message:
              "Competitor portal access requires Pro+ plan with Compare feature",
            feature: "compare",
            currentPlan: user.plan,
          });
        }

        const snapshot =
          await storage.getLatestSnapshotByPortal(requestedPortalId);
        if (!snapshot) {
          return res
            .status(404)
            .json({ message: "No snapshots found for portal" });
        }
        res.json(snapshot);
      } catch (error) {
        res.status(500).json({ message: "Failed to fetch latest snapshot" });
      }
    },
  );

  app.post("/api/snapshots", async (req, res) => {
    try {
      const validatedData = insertSnapshotSchema.parse(req.body);
      const snapshot = await storage.createSnapshot(validatedData);
      res.status(201).json(snapshot);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create snapshot" });
    }
  });

  // Community Voices (Forums) - Pro+ feature
  app.get(
    "/api/portals/:portalId/forums",
    requireFeature("evidence"),
    async (req, res) => {
      try {
        const { country, limit } = req.query;
        const forums = await storage.getForumEvidence(
          req.params.portalId,
          country as string | undefined,
          limit ? parseInt(limit as string) : undefined,
        );
        res.json(forums);
      } catch (error) {
        res.status(500).json({ message: "Failed to fetch forum evidence" });
      }
    },
  );

  app.get(
    "/api/portals/:portalId/forums/drivers",
    requireFeature("evidence"),
    async (req, res) => {
      try {
        const { window } = req.query;
        const drivers = await storage.getForumDrivers(
          req.params.portalId,
          window as string | undefined,
        );
        res.json(drivers);
      } catch (error) {
        res.status(500).json({ message: "Failed to fetch forum drivers" });
      }
    },
  );

  // Marketplace Profiles
  app.get("/api/portals/:portalId/profile", async (req, res) => {
    try {
      const profile = await storage.getMarketplaceProfile(req.params.portalId);
      if (!profile) {
        return res
          .status(404)
          .json({ message: "Marketplace profile not found" });
      }
      res.json(profile);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch marketplace profile" });
    }
  });

  app.post("/api/marketplace-profiles", async (req, res) => {
    try {
      const validatedData = insertMarketplaceProfileSchema.parse(req.body);
      const profile = await storage.createMarketplaceProfile(validatedData);
      res.status(201).json(profile);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create marketplace profile" });
    }
  });

  // Risk Assessments - Pro Country+ feature
  app.get(
    "/api/portals/:portalId/risk-assessment",
    requireFeature("evidence"),
    async (req, res) => {
      try {
        const portalId = req.params.portalId;

        // Import calculator functions
        const {
          calculateRegulatoryRisk,
          calculateTechnicalRisk,
          calculateMarketRisk,
          calculateCompetitiveRisk,
          calculateOverallRisk,
          calculateConfidence,
          calculatePortfolioValue,
          calculateValuationMultiple,
        } = await import("./risk-calculator");

        // Fetch required data
        const snapshot = await storage.getLatestSnapshotByPortal(portalId);
        if (!snapshot) {
          return res
            .status(404)
            .json({ message: "No snapshot found for portal" });
        }

        // Get news items for this portal (last 180 days)
        const allNews = await storage.getAllNews({});
        const portalNews = allNews.filter((n) =>
          n.portals?.some((p) => p.id === portalId),
        );

        // Get forum evidence for this portal
        const forumEvidence = await storage.getForumEvidence(portalId);

        // Calculate cohort median GPPI (simplified - use 50 as default)
        const cohortMedianGppi = 50; // TODO: Calculate from cohort data
        const cohortSize = 15; // TODO: Get from cohort data

        // Calculate days since last snapshot
        const daysSince = Math.floor(
          (Date.now() - new Date(snapshot.asOf).getTime()) /
            (1000 * 60 * 60 * 24),
        );

        // Calculate all risk dimensions
        const regulatoryRisk = calculateRegulatoryRisk(
          portalNews,
          forumEvidence,
        );
        const technicalRisk = calculateTechnicalRisk(snapshot);
        const marketRisk = calculateMarketRisk(snapshot, forumEvidence);
        const competitiveRisk = calculateCompetitiveRisk(
          snapshot,
          cohortMedianGppi,
        );
        const overallRisk = calculateOverallRisk(
          regulatoryRisk.score,
          technicalRisk.score,
          marketRisk.score,
          competitiveRisk.score,
        );
        const confidence = calculateConfidence(
          portalNews,
          forumEvidence,
          cohortSize,
          daysSince,
        );
        const portfolioValue = calculatePortfolioValue(
          snapshot.gppi?.percentile || 50,
        );
        const valuationMultiple = calculateValuationMultiple(
          snapshot.gppi?.percentile || 50,
        );

        const assessment = {
          portalId,
          assessmentDate: new Date(),
          regulatoryRisk,
          technicalRisk,
          marketRisk,
          competitiveRisk,
          overallRisk,
          confidence,
          portfolioValue,
          valuationMultiple,
        };

        res.json(assessment);
      } catch (error) {
        console.error("Risk assessment error:", error);
        res
          .status(500)
          .json({ message: "Failed to calculate risk assessment" });
      }
    },
  );

  app.post("/api/risk-assessments", async (req, res) => {
    try {
      const validatedData = insertRiskAssessmentSchema.parse(req.body);
      const assessment = await storage.createRiskAssessment(validatedData);
      res.status(201).json(assessment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create risk assessment" });
    }
  });

  // Action Items
  app.get("/api/portals/:portalId/actions", async (req, res) => {
    try {
      const actions = await storage.getActionItemsByPortal(req.params.portalId);
      res.json(actions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch action items" });
    }
  });

  app.post("/api/action-items", async (req, res) => {
    try {
      const validatedData = insertActionItemSchema.parse(req.body);
      const actionItem = await storage.createActionItem(validatedData);
      res.status(201).json(actionItem);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create action item" });
    }
  });

  app.patch("/api/action-items/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      if (!status) {
        return res.status(400).json({ message: "Status is required" });
      }
      const actionItem = await storage.updateActionItemStatus(
        req.params.id,
        status,
      );
      if (!actionItem) {
        return res.status(404).json({ message: "Action item not found" });
      }
      res.json(actionItem);
    } catch (error) {
      res.status(500).json({ message: "Failed to update action item status" });
    }
  });

  // Dashboard Overview API - aggregated data
  app.get("/api/dashboard/overview", attachUser, async (req: any, res) => {
    try {
      const portfolios = await storage.getPortfoliosByUser("user-1");
      const allPortals = await storage.getAllPortals();

      // For users without compare feature, only show their own portal (no comparison data)
      const allowedPortals = req.user.features.compare
        ? allPortals
        : allPortals.slice(0, 1); // Free users: single portal only

      // Get latest snapshots for allowed portals only
      const snapshotPromises = allowedPortals.map((portal) =>
        storage.getLatestSnapshotByPortal(portal.id),
      );
      const snapshots = (await Promise.all(snapshotPromises)).filter(Boolean);

      // Calculate portfolio summary (based on allowed portals only)
      const portfolioSummary = {
        portalsMonitored: allowedPortals.length,
        markets: Array.from(new Set(allowedPortals.map((p) => p.countryCode)))
          .length,
        listingsTracked: req.user.features.compare ? 348000 : 12000, // Limited for free users
      };

      // Helper to get most common value
      const getMostCommon = <T>(arr: (T | undefined)[]): T | undefined => {
        const filtered = arr.filter((v): v is T => v !== undefined);
        if (filtered.length === 0) return undefined;
        const counts = filtered.reduce((acc, val) => {
          acc.set(val, (acc.get(val) || 0) + 1);
          return acc;
        }, new Map<T, number>());
        return Array.from(counts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0];
      };

      // Calculate aggregate scores (only from allowed snapshots)
      const aggregateScores = {
        lqi: {
          score: Math.round(
            snapshots.reduce((sum, s) => sum + (s?.lqi?.score || 0), 0) /
              snapshots.length,
          ),
          trend:
            snapshots.reduce((sum, s) => sum + (s?.lqi?.trend || 0), 0) /
            snapshots.length,
          percentile: Math.round(
            snapshots.reduce((sum, s) => sum + (s?.lqi?.percentile || 0), 0) /
              snapshots.length,
          ),
          confidence:
            getMostCommon(snapshots.map((s) => s?.lqi?.confidence)) || "medium",
          cohortLabel: getMostCommon(snapshots.map((s) => s?.lqi?.cohortLabel)),
        },
        mei: {
          score: Math.round(
            snapshots.reduce((sum, s) => sum + (s?.mei?.score || 0), 0) /
              snapshots.length,
          ),
          trend:
            snapshots.reduce((sum, s) => sum + (s?.mei?.trend || 0), 0) /
            snapshots.length,
          percentile: Math.round(
            snapshots.reduce((sum, s) => sum + (s?.mei?.percentile || 0), 0) /
              snapshots.length,
          ),
          confidence:
            getMostCommon(snapshots.map((s) => s?.mei?.confidence)) || "medium",
          cohortLabel: getMostCommon(snapshots.map((s) => s?.mei?.cohortLabel)),
        },
        dshi: {
          score: Math.round(
            snapshots.reduce((sum, s) => sum + (s?.dshi?.score || 0), 0) /
              snapshots.length,
          ),
          trend:
            snapshots.reduce((sum, s) => sum + (s?.dshi?.trend || 0), 0) /
            snapshots.length,
          percentile: Math.round(
            snapshots.reduce((sum, s) => sum + (s?.dshi?.percentile || 0), 0) /
              snapshots.length,
          ),
          confidence:
            getMostCommon(snapshots.map((s) => s?.dshi?.confidence)) ||
            "medium",
          cohortLabel: getMostCommon(
            snapshots.map((s) => s?.dshi?.cohortLabel),
          ),
        },
        pfos: {
          score: Math.round(
            snapshots.reduce((sum, s) => sum + (s?.pfos?.score || 0), 0) /
              snapshots.length,
          ),
          trend:
            snapshots.reduce((sum, s) => sum + (s?.pfos?.trend || 0), 0) /
            snapshots.length,
          percentile: Math.round(
            snapshots.reduce((sum, s) => sum + (s?.pfos?.percentile || 0), 0) /
              snapshots.length,
          ),
          confidence:
            getMostCommon(snapshots.map((s) => s?.pfos?.confidence)) ||
            "medium",
          cohortLabel: getMostCommon(
            snapshots.map((s) => s?.pfos?.cohortLabel),
          ),
        },
      };

      // Filter portfolios to only those containing allowed portals
      const filteredPortfolios = portfolios.map((portfolio) => ({
        ...portfolio,
        portals: portfolio.portals?.filter((p: any) =>
          allowedPortals.some((ap) => ap.id === p.id),
        ),
      }));

      res.json({
        portfolioSummary,
        aggregateScores,
        portfolios: filteredPortfolios,
        snapshots, // Only contains allowed snapshots now
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard overview" });
    }
  });

  // Hub dashboard endpoint - gated for premium users
  app.get("/api/dashboard/hub", attachUser, async (req: any, res) => {
    try {
      // Free users get limited hub data - only their portal
      const allPortals = await storage.getAllPortals();
      const allowedPortals = req.user.features.compare
        ? allPortals
        : allPortals.slice(0, 1);
      const allowedPortalIds = new Set(allowedPortals.map((p) => p.id));

      const allSnapshots = await storage.getAllSnapshots();
      const allEvidences = await storage.getAllEvidences();

      // Filter snapshots to only allowed portals
      const allowedSnapshots = allSnapshots.filter((s) =>
        allowedPortalIds.has(s.portalId),
      );

      // Calculate GPPI scores for recent allowed snapshots only
      const recentSnapshots = allowedSnapshots
        .sort((a, b) => new Date(b.asOf).getTime() - new Date(a.asOf).getTime())
        .slice(0, 10)
        .map((snapshot) => {
          const portal = allowedPortals.find((p) => p.id === snapshot.portalId);
          const evidenceCount = req.user.features.evidence
            ? allEvidences.filter((e) => e.portalId === snapshot.portalId)
                .length
            : 0;

          // Calculate GPPI score: 0.25*LQI + 0.25*MEI + 0.20*DSHI + 0.15*PFOS + 0.15*TSQI
          const lqi = snapshot.lqi?.score || 0;
          const mei = snapshot.mei?.score || 0;
          const dshi = snapshot.dshi?.score || 0;
          const pfos = snapshot.pfos?.score || 0;
          const tsqi = snapshot.tsqi?.score || 0;
          const gppiScore =
            0.25 * lqi + 0.25 * mei + 0.2 * dshi + 0.15 * pfos + 0.15 * tsqi;

          return {
            id: snapshot.id,
            portalName: portal?.name || "Unknown Portal",
            portalId: snapshot.portalId,
            logoUrl: portal?.logoUrl,
            asOf: snapshot.asOf,
            gppiScore: Math.round(gppiScore * 10) / 10,
            gppiTrend: Math.random() * 6 - 3, // Random trend between -3 and +3
            evidenceCount,
          };
        });

      // Generate alerts only for allowed portals (no premium data leakage)
      const allAlerts = [
        {
          id: "alert-1",
          type: "decline",
          message:
            "MEI score dropped due to decreased agent satisfaction ratings",
          portalName: "Property Finder",
          portalId: "portal-1",
          metric: "MEI - Agents",
          change: -0.7,
          severity: "medium",
        },
        {
          id: "alert-2",
          type: "improvement",
          message: "LQI freshness improved with faster listing updates",
          portalName: "Bayut",
          portalId: "portal-2",
          metric: "LQI - Freshness",
          change: 3.0,
          severity: "low",
        },
        {
          id: "alert-3",
          type: "threshold",
          message: "SEOI core web vitals below recommended threshold",
          portalName: "OLX Brasil",
          portalId: "portal-3",
          metric: "SEOI - Performance",
          change: -1.2,
          severity: "high",
        },
      ];

      // Filter alerts to only show for portals user can access
      const alerts = allAlerts.filter((alert) =>
        allowedPortalIds.has(alert.portalId),
      );

      const portfolioSummary = {
        portalsMonitored: allowedPortals.length,
        totalSnapshots: allowedSnapshots.length,
        avgGppiScore:
          recentSnapshots.reduce((sum, s) => sum + s.gppiScore, 0) /
          (recentSnapshots.length || 1),
        trendsPositive: recentSnapshots.filter((s) => s.gppiTrend > 0).length,
      };

      res.json({
        portfolioSummary,
        recentSnapshots,
        alerts,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch hub dashboard" });
    }
  });

  // User portal endpoint
  app.get("/api/user/portal", async (req, res) => {
    try {
      // For now, return the first portal as "my portal"
      const allPortals = await storage.getAllPortals();
      const userPortal = allPortals.length > 0 ? allPortals[0] : null;
      res.json(userPortal);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user portal" });
    }
  });

  // Evidence routes - order matters for route precedence - All gated by evidence feature
  app.get(
    "/api/evidence/claim/:claimKey",
    requireFeature("evidence"),
    async (req, res) => {
      try {
        const claimKeySchema = z.string().min(1).max(256);
        const claimKey = claimKeySchema.parse(req.params.claimKey);
        const evidence = await storage.getEvidenceByClaimKey(claimKey);
        if (!evidence) {
          return res.status(404).json({ message: "Evidence not found" });
        }
        res.json(evidence);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res
            .status(400)
            .json({ message: "Invalid claim key", errors: error.errors });
        }
        res.status(500).json({ message: "Failed to fetch evidence" });
      }
    },
  );

  app.get("/api/evidence", requireFeature("evidence"), async (req, res) => {
    try {
      const querySchema = z.object({
        portalId: z.string().min(1).optional(),
      });
      const { portalId } = querySchema.parse(req.query);

      if (!portalId) {
        return res
          .status(400)
          .json({ message: "portalId query parameter is required" });
      }

      const evidence = await storage.listEvidenceByPortal(portalId);
      res.json(evidence);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ message: "Invalid query parameters", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to fetch evidence" });
    }
  });

  app.get(
    "/api/evidence/:portalId",
    requireFeature("evidence"),
    async (req, res) => {
      try {
        const portalIdSchema = z.string().min(1).max(50);
        const portalId = portalIdSchema.parse(req.params.portalId);
        const evidence = await storage.listEvidenceByPortal(portalId);
        res.json(evidence);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res
            .status(400)
            .json({ message: "Invalid portal ID", errors: error.errors });
        }
        res.status(500).json({ message: "Failed to fetch evidence" });
      }
    },
  );

  app.post("/api/evidence", async (req, res) => {
    try {
      const validatedData = insertEvidenceSchema.parse(req.body);
      const evidence = await storage.upsertEvidence(validatedData);
      res.status(201).json(evidence);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create/update evidence" });
    }
  });

  app.post("/api/evidence/coverage", async (req, res) => {
    try {
      const coverageSchema = z.object({
        keys: z.array(z.string().min(1).max(256)).min(1).max(500),
      });
      const { keys } = coverageSchema.parse(req.body);
      // Deduplicate keys to prevent duplicate processing
      const uniqueKeys = Array.from(new Set(keys));
      const coverage = await storage.coverageForKeys(uniqueKeys);
      res.json(coverage);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to check evidence coverage" });
    }
  });

  // News routes
  // GET per-portal news: /api/news?portal_id=rightmove&topics=seo,legal&region=GB&country=GB&sort=top|new&cursor=...&limit=30&since=2025-09-01
  app.get("/api/news", attachUser, async (req: any, res) => {
    try {
      const querySchema = z.object({
        portal_id: z.string().min(1).optional(),
        topics: z.string().optional(),
        regions: z.string().optional(),
        countries: z.string().optional(),
        sort: z.enum(["top", "new"]).optional(),
        cursor: z.string().optional(),
        limit: z.coerce.number().min(1).max(100).optional(),
        since: z.string().optional(),
      });

      const query = querySchema.parse(req.query);

      if (!query.portal_id) {
        return res
          .status(400)
          .json({ message: "portal_id query parameter is required" });
      }

      const filters = {
        topics: query.topics ? query.topics.split(",") : undefined,
        regions: query.regions ? query.regions.split(",") : undefined,
        countries: query.countries ? query.countries.split(",") : undefined,
        sort: query.sort,
        cursor: query.cursor,
        limit: query.limit,
        since: query.since,
      };

      const result = await storage.getNewsForPortal(query.portal_id, filters);

      // Enforce feature gating: limit results for users without news feature
      if (!req.user.features.news) {
        return res.json({
          items: result.items.slice(0, 2), // Free users get max 2 articles
          nextCursor: undefined, // No pagination for free users
        });
      }

      res.json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ message: "Invalid query parameters", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to fetch news" });
    }
  });

  // GET global news (overview): /api/news/global?regions=EMEA,APAC&countries=GB,AE&portals=rightmove,zoopla&topics=product,legal&sort=new&limit=50
  app.get("/api/news/global", attachUser, async (req: any, res) => {
    try {
      const querySchema = z.object({
        regions: z.string().optional(),
        countries: z.string().optional(),
        portals: z.string().optional(),
        topics: z.string().optional(),
        sort: z.enum(["top", "new"]).optional(),
        cursor: z.string().optional(),
        limit: z.coerce.number().min(1).max(100).optional(),
      });

      const query = querySchema.parse(req.query);

      // Determine allowed filters based on plan
      const planCapabilities = (() => {
        const plan = req.user.plan;
        const hasNews = !!req.user.features?.news;

        if (!hasNews) {
          // Free plan: no filters, max 3 items
          return {
            filters: [] as string[],
            limit: 3,
            cohort: "country_only" as const,
          };
        }

        // Pro Single: topic + portal filters
        if (plan === "pro_single") {
          return {
            filters: ["topic", "portal"],
            limit: 50,
            cohort: "country_only" as const,
          };
        }

        // Pro Country: topic + portal + country filters
        if (plan === "pro_country") {
          return {
            filters: ["topic", "portal", "country"],
            limit: 50,
            cohort: "country_only" as const,
          };
        }

        // Regional/Global: all filters
        if (plan === "regional_global") {
          return {
            filters: ["topic", "portal", "country", "region"],
            limit: 100,
            cohort: "global" as const,
          };
        }

        // Default fallback (should not reach here)
        return {
          filters: [] as string[],
          limit: 3,
          cohort: "country_only" as const,
        };
      })();

      // Check if requested filters are allowed
      const requestedFilters: string[] = [];
      if (query.topics) requestedFilters.push("topic");
      if (query.portals) requestedFilters.push("portal");
      if (query.countries) requestedFilters.push("country");
      if (query.regions) requestedFilters.push("region");

      const disallowedFilters = requestedFilters.filter(
        (filter) => !planCapabilities.filters.includes(filter),
      );

      if (disallowedFilters.length > 0) {
        return res.status(403).json({
          message: "Filter not available on your plan",
          disallowedFilters,
          capabilities: planCapabilities,
          upsell: {
            header: "Unlock News Filters",
            body: "Filter by topic, country, region, and portal to track what matters.",
            targetPlan:
              req.user.plan === "free" ? "pro_country" : "regional_global",
          },
        });
      }

      const filters = {
        regions: query.regions ? query.regions.split(",") : undefined,
        countries: query.countries ? query.countries.split(",") : undefined,
        portals: query.portals ? query.portals.split(",") : undefined,
        topics: query.topics ? query.topics.split(",") : undefined,
        sort: query.sort,
        cursor: query.cursor,
        limit: query.limit,
      };

      const result = await storage.getGlobalNews(filters);

      // Get user's tracked portal for "affects your portal" detection
      const allPortals = await storage.getAllPortals();
      const userPortal = allPortals.length > 0 ? allPortals[0] : null;
      const trackedPortalId = userPortal?.id;

      // Enrich items with affects_user_portal flag
      const enrichedItems = result.items.map((item) => {
        const affectsUserPortal =
          (trackedPortalId &&
            item.portals?.some((p) => p.id === trackedPortalId)) ||
          false;

        return {
          ...item,
          affects_user_portal: affectsUserPortal,
        };
      });

      // Enforce item limit for Free users
      if (!req.user.features?.news) {
        return res.json({
          capabilities: planCapabilities,
          items: enrichedItems.slice(0, 3), // Free users get max 3 articles
          nextCursor: undefined, // No pagination for free users
        });
      }

      res.json({
        capabilities: planCapabilities,
        items: enrichedItems,
        nextCursor: result.nextCursor,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ message: "Invalid query parameters", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to fetch global news" });
    }
  });

  // GET single item + alternates: /api/news/:id
  app.get("/api/news/:id", async (req, res) => {
    try {
      const newsItemIdSchema = z.string().min(1).max(40);
      const id = newsItemIdSchema.parse(req.params.id);

      const newsItem = await storage.getNewsItem(id);
      if (!newsItem) {
        return res.status(404).json({ message: "News item not found" });
      }

      // Get cluster alternates if this item is part of a cluster
      let alternates: (typeof newsItem)[] = [];
      if (
        newsItem.clusterId &&
        newsItem.clusterSize &&
        newsItem.clusterSize > 1
      ) {
        const globalResult = await storage.getGlobalNews({ limit: 100 });
        alternates = globalResult.items.filter(
          (item) =>
            item.clusterId === newsItem.clusterId && item.id !== newsItem.id,
        );
      }

      res.json({
        item: newsItem,
        alternates: alternates.slice(0, 10), // Limit alternates to 10
        cluster: newsItem.clusterId
          ? {
              id: newsItem.clusterId,
              size: newsItem.clusterSize,
            }
          : null,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ message: "Invalid news item ID", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to fetch news item" });
    }
  });

  // POST create news item (for testing/admin purposes)
  app.post("/api/news", async (req, res) => {
    try {
      const validatedData = insertNewsItemSchema.parse(req.body);
      const newsItem = await storage.createNewsItem(validatedData);
      res.status(201).json(newsItem);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create news item" });
    }
  });

  // Telemetry endpoint for gated interactions
  app.post("/api/telemetry/intent", async (req, res) => {
    try {
      const telemetrySchema = z.object({
        user_id: z.string().optional(),
        plan: z.string().optional(),
        feature: z.enum([
          "export_click",
          "compare_add_peer_4",
          "evidence_click_free",
          "news_show_more_free",
          "cohort_change_locked",
          "upgrade_initiated",
          "upsell_shown",
          "feature_clicked",
          "paywall_encountered",
          "news_filter_locked",
          "news_show_more_locked",
          "news_affects_portal_seen",
          "news_source_popover_opened",
          "community_tab_viewed",
          "community_forum_link_clicked",
          "community_upgrade_clicked",
        ]),
        context: z.string().optional(),
        ts: z.string().or(z.date()).optional(),
      });

      const validatedData = telemetrySchema.parse(req.body);

      // Create telemetry event
      const telemetryEvent = await storage.createTelemetryEvent({
        userId: validatedData.user_id || "user-1",
        eventType: validatedData.feature,
        feature: validatedData.feature,
        context: validatedData.context,
        planKey: validatedData.plan,
        metadata: {
          timestamp: validatedData.ts || new Date().toISOString(),
        },
      });

      res.status(201).json({ success: true, id: telemetryEvent.id });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ message: "Invalid telemetry data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to record telemetry" });
    }
  });

  // Plans & Billing
  app.get("/api/plans", async (req, res) => {
    try {
      const plans = await storage.getAllPlans();
      res.json(plans);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch plans" });
    }
  });

  app.get("/api/plans/next/:planKey", async (req, res) => {
    try {
      const planKey = req.params.planKey as PlanKey;
      const nextPlan = await storage.getNextPlan(planKey);

      if (!nextPlan) {
        return res
          .status(404)
          .json({ message: "No higher tier plan available" });
      }

      res.json(nextPlan);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch next plan" });
    }
  });

  app.post("/api/plans", async (req, res) => {
    try {
      const validatedData = insertPlanSchema.parse(req.body);
      const plan = await storage.createPlan(validatedData);
      res.status(201).json(plan);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ message: "Invalid plan data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create plan" });
    }
  });

  app.post("/api/billing/checkout", async (req, res) => {
    try {
      const bodySchema = z.object({
        plan: z.enum(["free", "pro_single", "pro_country", "regional_global"]),
        portal_id: z.string().optional(),
        user_id: z.string().optional().default("user-1"), // For demo, in production from session
      });

      const { plan, portal_id, user_id } = bodySchema.parse(req.body);

      // Get plan details for pricing
      const planDetails = await storage.getPlan(plan);
      if (!planDetails) {
        return res.status(404).json({ message: "Plan not found" });
      }

      const sessionId = `cs_${Date.now()}`;

      // Create billing event for checkout initiation
      await storage.createBillingEvent({
        userId: user_id,
        eventType: "checkout_initiated",
        planKey: plan,
        stripeSessionId: sessionId,
        amount: plan === "free" ? 0 : null, // Would be actual price in production
        currency: "USD",
        metadata: {
          portal_id,
          plan_name: planDetails.name,
          initiated_at: new Date().toISOString(),
        },
      });

      // Return checkout session (mock for demo)
      const checkoutSession = {
        id: sessionId,
        url:
          plan === "free"
            ? null
            : `https://checkout.stripe.com/mock-session?plan=${plan}`,
        mode: plan === "free" ? "setup" : "subscription",
        success_url: `${req.headers.origin}/billing/success`,
        cancel_url: `${req.headers.origin}/billing/cancel`,
        metadata: { plan, portal_id },
      };

      res.json(checkoutSession);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ message: "Invalid checkout request", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create checkout session" });
    }
  });

  app.put("/api/user/:userId/plan", async (req, res) => {
    try {
      const bodySchema = z.object({
        planKey: z.enum([
          "free",
          "pro_single",
          "pro_country",
          "regional_global",
        ]),
        features: z
          .object({
            news: z.boolean(),
            compare: z.boolean(),
            evidence: z.boolean(),
            cohortScope: z.enum([
              "country_only",
              "limited",
              "country_region",
              "all",
            ]),
            refreshCadence: z.enum(["none", "monthly", "weekly", "daily"]),
            maxCompetitors: z.number().min(0),
            apiEnabled: z.boolean(),
            exportsEnabled: z.boolean(),
          })
          .optional(),
      });

      const { planKey, features } = bodySchema.parse(req.body);
      const { userId } = req.params;

      const updatedUser = await storage.updateUserPlan(
        userId,
        planKey,
        features,
      );
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }

      console.log(
        `[DEBUG] Updated user ${userId} to plan ${planKey}. Features:`,
        updatedUser.features,
      );
      res.json(updatedUser);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ message: "Invalid plan update", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update user plan" });
    }
  });

  app.post("/api/billing/events", async (req, res) => {
    try {
      const validatedData = insertBillingEventSchema.parse(req.body);
      const event = await storage.createBillingEvent(validatedData);
      res.status(201).json(event);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ message: "Invalid billing event", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create billing event" });
    }
  });

  app.post("/api/telemetry/intent", async (req, res) => {
    try {
      // Allow flexible input and map to our schema
      const bodySchema = z.object({
        eventType: z.string().optional(),
        event: z.string().optional(), // Allow 'event' as alias for 'eventType'
        feature: z.string().optional(),
        context: z.string().optional(),
        page: z.string().optional(), // Allow 'page' as alias for 'context'
        userId: z.string().optional(),
        actorId: z.string().optional(), // Allow 'actorId' as alias for 'userId'
        planKey: z.string().optional(),
        actorPlan: z.string().optional(), // Allow 'actorPlan' as alias for 'planKey'
        metadata: z.record(z.any()).optional(),
        label: z.string().optional(),
        category: z.string().optional(),
        timestamp: z.string().optional(),
      });

      const parsed = bodySchema.parse(req.body);

      // Map flexible input to our schema format
      const telemetryData = {
        userId: parsed.userId || parsed.actorId || "user-1",
        eventType: parsed.eventType || parsed.event || "user_interaction",
        feature: parsed.feature || "unknown",
        context: parsed.context || parsed.page || "unknown",
        planKey: parsed.planKey || parsed.actorPlan || "free",
        metadata: {
          ...parsed.metadata,
          ...(parsed.label && { label: parsed.label }),
          ...(parsed.category && { category: parsed.category }),
          ...(parsed.timestamp && { timestamp: parsed.timestamp }),
        },
      };

      const event = await storage.createTelemetryEvent(telemetryData);
      res.status(201).json(event);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          message: "Invalid telemetry event",
          errors: error.errors,
          hint: "Required fields: eventType (or event), feature, context (or page), userId (or actorId)",
        });
      }
      res.status(500).json({ message: "Failed to create telemetry event" });
    }
  });

  // Session payload endpoint - critical for frontend gating
  app.get("/api/session", async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId;

      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const user = await storage.getUserWithFeatures(userId);

      if (!user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      console.log(
        `[DEBUG] Session fetched for user ${userId}. Plan: ${user.plan}, Features:`,
        user.features,
      );

      // Return session payload with all plan/feature data needed by frontend
      res.json({
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          plan: user.plan,
          seatsUsed: user.seatsUsed,
          seatsLimit: user.seatsLimit,
          features: user.features,
          subscriptionStatus: user.subscriptionStatus,
        },
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch session" });
    }
  });

  app.get("/api/user/:userId/features", async (req, res) => {
    try {
      const user = await storage.getUserWithFeatures(req.params.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({
        plan: user.plan,
        seatsUsed: user.seatsUsed,
        seatsLimit: user.seatsLimit,
        features: user.features,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user features" });
    }
  });

  // Stripe Checkout Session Creation
  app.post(
    "/api/checkout/create-session",
    async (req: Request, res: Response) => {
      if (!req.session.userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      try {
        const { planKey, plan } = req.body;
        const targetPlanKey = planKey || plan;

        if (!targetPlanKey) {
          return res.status(400).json({ message: "Plan key is required" });
        }

        const user = await storage.getUser(req.session.userId);
        if (!user) {
          return res.status(404).json({ message: "User not found" });
        }

        const selectedPlan = await storage.getPlan(targetPlanKey as PlanKey);
        if (!selectedPlan) {
          return res.status(404).json({ message: "Plan not found" });
        }

        // Create or get Stripe customer
        let customerId = user.stripeCustomerId;
        if (!customerId) {
          const customer = await stripe.customers.create({
            email: user.email,
            metadata: {
              userId: user.id,
              username: user.username,
            },
          });
          customerId = customer.id;
          await storage.updateUser(user.id, { stripeCustomerId: customerId });
        }

        // Create Checkout Session
        const session = await stripe.checkout.sessions.create({
          customer: customerId,
          payment_method_types: ["card"],
          line_items: [
            {
              price_data: {
                currency: "usd",
                product_data: {
                  name: `${selectedPlan.name} Plan`,
                  description: selectedPlan.description || undefined,
                },
                recurring: {
                  interval: "year",
                },
                unit_amount: 1200000, // $12,000 in cents for annual subscription
              },
              quantity: 1,
            },
          ],
          mode: "subscription",
          success_url: `${process.env.REPLIT_DEV_DOMAIN || "http://localhost:5000"}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${process.env.REPLIT_DEV_DOMAIN || "http://localhost:5000"}/checkout/cancel`,
          metadata: {
            userId: user.id,
            planKey: targetPlanKey,
          },
        });

        res.json({ sessionId: session.id, url: session.url });
      } catch (error: any) {
        console.error("Checkout session creation error:", error);
        res
          .status(500)
          .json({
            message: "Failed to create checkout session",
            error: error.message,
          });
      }
    },
  );

  // Stripe Webhook Handler
  app.post("/api/webhooks/stripe", async (req: Request, res: Response) => {
    const sig = req.headers["stripe-signature"];

    if (!sig) {
      return res.status(400).send("No signature provided");
    }

    // STRIPE_WEBHOOK_SECRET is required for production security
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!webhookSecret) {
      console.error(
        "STRIPE_WEBHOOK_SECRET is not set - webhooks cannot be verified",
      );
      return res.status(500).send("Webhook configuration error");
    }

    let event: Stripe.Event;

    try {
      // Verify the event came from Stripe using the raw body
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err: any) {
      console.error("Webhook signature verification failed:", err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    try {
      switch (event.type) {
        case "checkout.session.completed": {
          const session = event.data.object as Stripe.Checkout.Session;
          const userId = session.metadata?.userId;
          const planKey = session.metadata?.planKey as PlanKey;

          if (userId && planKey) {
            const plan = await storage.getPlan(planKey);
            if (plan) {
              await storage.updateUser(userId, {
                plan: planKey,
                features: plan.features,
                seatsLimit: plan.seatsIncluded,
                stripeSubscriptionId: session.subscription as string,
                subscriptionStatus: "active",
              });

              await storage.createBillingEvent({
                userId,
                eventType: "payment_succeeded",
                planKey,
                stripeSessionId: session.id,
                amount: session.amount_total,
                currency: "USD",
                metadata: { subscriptionId: session.subscription },
              });

              console.log(`User ${userId} upgraded to ${planKey}`);
            }
          }
          break;
        }

        case "customer.subscription.updated":
        case "customer.subscription.deleted": {
          const subscription = event.data.object as Stripe.Subscription;
          const userId = subscription.metadata?.userId;

          if (userId) {
            const status =
              subscription.status === "active"
                ? "active"
                : subscription.status === "past_due"
                  ? "past_due"
                  : subscription.status === "canceled"
                    ? "canceled"
                    : "paused";

            await storage.updateUser(userId, {
              subscriptionStatus: status,
              subscriptionEndsAt: subscription.cancel_at
                ? new Date(subscription.cancel_at * 1000)
                : null,
            });

            console.log(
              `Subscription ${subscription.id} status updated to ${status}`,
            );
          }
          break;
        }
      }

      res.json({ received: true });
    } catch (error: any) {
      console.error("Webhook processing error:", error);
      res.status(500).json({ message: "Webhook processing failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
