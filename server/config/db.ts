import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "../../shared/schema";
import "dotenv/config";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

// Export db with schema for type safety
export const db = drizzle(pool, { schema });

// Export individual table references for convenience
export const {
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
  forumEvidence,
  plans,
  billingEvents,
  telemetryEvents,
  userPortals,
  portfolioPortals,
  refreshTokens
} = schema;
