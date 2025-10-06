import { db, closeConnection } from "./base";
import * as schema from "../../shared/schema";

async function seedPortfolios() {
  console.log("📊 Seeding portfolios...");
  
  try {
    // Clear existing portfolios
    await db.delete(schema.portfolios);
    
    const portfolios = [
      {
        id: "portfolio-1",
        name: "UAE Real Estate Portfolio",
        description: "Primary portfolio tracking major UAE real estate platforms",
        ownerUserId: "user-1",
        personaHint: "pe_investor",
        portalIds: ["portal-1", "portal-2"],
        isPublic: false,
        tags: ["uae", "real-estate", "primary"]
      }
    ];

    for (const portfolio of portfolios) {
      await db.insert(schema.portfolios).values(portfolio);
    }

    console.log(`✅ Seeded ${portfolios.length} portfolios`);
  } catch (error) {
    console.error("❌ Failed to seed portfolios:", error);
    throw error;
  } finally {
    await closeConnection();
  }
}

if (require.main === module) {
  seedPortfolios();
}

export { seedPortfolios }; 