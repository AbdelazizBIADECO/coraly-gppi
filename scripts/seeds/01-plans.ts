import { db, closeConnection } from "./base.js";
import * as schema from "../../shared/schema.js";

async function seedPlans() {
  console.log("📋 Seeding plans...");
  
  try {
    // Clear existing plans
    await db.delete(schema.plans);
    
    const plans = [
      {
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
        id: "plan-pro",
        name: "Pro",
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
        monthlyPrice: 100000,
        annualPrice: 1200000,
        currency: "USD"
      },
      {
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
          cohortScope: 'country_region' as const,
          refreshCadence: 'weekly' as const,
          maxCompetitors: 10,
          apiEnabled: false,
          exportsEnabled: true
        },
        isActive: true,
        sortOrder: 3,
        monthlyPrice: 250000,
        annualPrice: 3000000,
        currency: "USD"
      },
      {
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
          cohortScope: 'all' as const,
          refreshCadence: 'daily' as const,
          maxCompetitors: 50,
          apiEnabled: true,
          exportsEnabled: true
        },
        isActive: true,
        sortOrder: 4,
        monthlyPrice: 625000,
        annualPrice: 7500000,
        currency: "USD"
      }
    ];

    for (const plan of plans) {
      await db.insert(schema.plans).values(plan);
    }

    console.log(`✅ Seeded ${plans.length} plans`);
  } catch (error) {
    console.error("❌ Failed to seed plans:", error);
    throw error;
  } finally {
    await closeConnection();
  }
}

// ES module equivalent of require.main === module
if (import.meta.url === `file://${process.argv[1]}`) {
  seedPlans();
}

export { seedPlans }; 