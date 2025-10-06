import { seedPlans } from "./seeds/01-plans.js";
import { seedUsers } from "./seeds/02-users.js";
import { seedBrands } from "./seeds/03-brands.js";
import { seedPortals } from "./seeds/04-portals.js";
import { seedPortfolios } from "./seeds/05-portfolios.js";
import { seedSnapshots } from "./seeds/06-snapshots.js";
import { seedActionItems } from "./seeds/07-action-items.js";
import { seedEvidences } from "./seeds/08-evidences.js";
import { seedNewsItems } from "./seeds/09-news-items.js";
import { seedMarketplaceProfiles } from "./seeds/10-marketplace-profiles.js";
import { seedRiskAssessments } from "./seeds/11-risk-assessments.js";
import { seedBillingEvents } from "./seeds/12-billing-events.js";
import { seedTelemetryEvents } from "./seeds/13-telemetry-events.js";
import { seedForumEvidence } from "./seeds/14-forum-evidence.js";

async function seedAll() {
  console.log("🌱 Starting complete database seeding...");
  
  try {
    // Seed in dependency order
    await seedPlans();
    await seedUsers();
    await seedBrands();
    await seedPortals();
    await seedPortfolios();
    await seedSnapshots();
    await seedActionItems();
    await seedEvidences();
    await seedNewsItems();
    await seedMarketplaceProfiles();
    await seedRiskAssessments();
    await seedBillingEvents();
    await seedTelemetryEvents();
    await seedForumEvidence();
    
    console.log("🎉 All seeding completed successfully!");
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

// ES module equivalent of require.main === module
if (import.meta.url === `file://${process.argv[1]}`) {
  seedAll();
}

export { seedAll };