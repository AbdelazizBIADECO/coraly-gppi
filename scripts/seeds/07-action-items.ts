import { db, closeConnection } from "./base";
import * as schema from "../../shared/schema";

async function seedActionItems() {
  console.log("📋 Seeding action items...");
  
  try {
    // Clear existing action items
    await db.delete(schema.actionItems);
    
    const actionItems = [
      {
        id: "action-1",
        portalId: "portal-1",
        title: "Missing 3D Tours on Premium Listings",
        description: "847 premium listings lack 3D virtual tours, impacting user engagement and MEI score",
        priority: "critical",
        effort: "medium",
        impact: "high",
        indexAffected: "mei",
        impactPoints: -15,
        owner: "Content Team",
        status: "open",
        evidenceUrls: ["https://example.com/evidence1"],
        howToFix: "Implement mandatory 3D tour requirement for premium listings above $500K",
        tags: ["3d-tours", "premium-listings", "mei"]
      },
      {
        id: "action-2", 
        portalId: "portal-1",
        title: "Core Web Vitals Below Threshold",
        description: "Mobile CLS score of 0.18 exceeds Google's 0.1 threshold for good UX",
        priority: "high",
        effort: "high",
        impact: "high",
        indexAffected: "dshi",
        impactPoints: -8,
        owner: "Engineering",
        status: "open",
        evidenceUrls: ["https://pagespeed.web.dev/example"],
        howToFix: "Optimize image loading and reduce layout shifts on mobile devices",
        tags: ["core-web-vitals", "mobile", "dshi"]
      }
    ];

    for (const actionItem of actionItems) {
      await db.insert(schema.actionItems).values(actionItem);
    }

    console.log(`✅ Seeded ${actionItems.length} action items`);
  } catch (error) {
    console.error("❌ Failed to seed action items:", error);
    throw error;
  } finally {
    await closeConnection();
  }
}

if (require.main === module) {
  seedActionItems();
}

export { seedActionItems };