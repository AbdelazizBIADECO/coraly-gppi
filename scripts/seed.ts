import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "../shared/schema";
import "dotenv/config";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const db = drizzle(pool, { schema });

async function seedDatabase() {
  console.log("🌱 Seeding database...");
  
  try {
    // Create sample plans
    const plans = [
      {
        name: "Free",
        planKey: "free",
        description: "Basic portal monitoring with limited features",
        priceAnchor: "Free",
        seatsIncluded: 1,
        features: {
          news: false,
          compare: false,
          evidence: false,
          cohortScope: 'country_only' as const,
          refreshCadence: 'none' as const,
          maxCompetitors: 0,
          apiEnabled: false,
          exportsEnabled: false
        },
        isActive: true,
        sortOrder: 1,
        monthlyPrice: 0,
        annualPrice: 0,
        currency: "USD"
      },
      {
        name: "Pro Single",
        planKey: "pro_single",
        description: "Enhanced analytics with competitor comparisons",
        priceAnchor: "Starting at $12k/yr",
        seatsIncluded: 2,
        features: {
          news: true,
          compare: true,
          evidence: false,
          cohortScope: 'limited' as const,
          refreshCadence: 'monthly' as const,
          maxCompetitors: 3,
          apiEnabled: false,
          exportsEnabled: true
        },
        isActive: true,
        sortOrder: 2,
        monthlyPrice: 100000, // $1000 in cents
        annualPrice: 1200000, // $12k in cents
        currency: "USD"
      },
      {
        name: "Pro Country",
        planKey: "pro_country",
        description: "Full country-wide market intelligence",
        priceAnchor: "$30k–$60k/yr",
        seatsIncluded: 5,
        features: {
          news: true,
          compare: true,
          evidence: true,
          cohortScope: 'country_region' as const,
          refreshCadence: 'weekly' as const,
          maxCompetitors: 10,
          apiEnabled: false,
          exportsEnabled: true
        },
        isActive: true,
        sortOrder: 3,
        monthlyPrice: 250000, // $2500 in cents
        annualPrice: 3000000, // $30k in cents
        currency: "USD"
      },
      {
        name: "Regional Global",
        planKey: "regional_global",
        description: "Global marketplace intelligence with API access",
        priceAnchor: "$75k–$150k+/yr",
        seatsIncluded: 10,
        features: {
          news: true,
          compare: true,
          evidence: true,
          cohortScope: 'all' as const,
          refreshCadence: 'daily' as const,
          maxCompetitors: 50,
          apiEnabled: true,
          exportsEnabled: true
        },
        isActive: true,
        sortOrder: 4,
        monthlyPrice: 625000, // $6250 in cents
        annualPrice: 7500000, // $75k in cents
        currency: "USD"
      }
    ];

    // Insert plans
    for (const plan of plans) {
      await db.insert(schema.plans).values(plan).onConflictDoNothing();
    }

    // Create sample user
    const sampleUser = {
      username: "demo.user",
      password: "$2b$10$example.hash", // In production, use proper bcrypt hash
      email: "demo@coraly.com",
      role: "admin",
      plan: "free" as const,
      seatsUsed: 1,
      seatsLimit: 1,
      features: {
        news: false,
        compare: false,
        evidence: false,
        cohortScope: 'country_only' as const,
        refreshCadence: 'none' as const,
        maxCompetitors: 0,
        apiEnabled: false,
        exportsEnabled: false
      }
    };

    await db.insert(schema.users).values(sampleUser).onConflictDoNothing();

    console.log("✅ Database seeded successfully!");
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seedDatabase(); 