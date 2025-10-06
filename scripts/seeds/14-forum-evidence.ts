import { db, closeConnection } from "./base";
import * as schema from "../../shared/schema";

async function seedForumEvidence() {
  console.log("💬 Seeding forum evidence...");
  
  try {
    // Clear existing forum evidence
    await db.delete(schema.forumEvidence);
    
    const evidence = [
      {
        id: "forum-1",
        portalId: "portal-1",
        country: "AE",
        forumId: "ae_dubai_property_forum",
        forumName: "Dubai Property Forum",
        threadUrl: "https://dubaipropertyforum.com/threads/property-finder-experience-2024",
        threadTitle: "Property Finder Experience 2024 - Any Updates?",
        postedAt: new Date("2024-11-15T14:30:00Z"),
        lastActiveAt: new Date("2024-11-20T09:15:00Z"),
        quote: "Property Finder's search filters are outdated compared to Bayut",
        sentiment: "negative",
        drivers: ["outdated_listings", "filters", "user_experience"],
        activity: "medium",
        confidence: 0.85,
        lang: "en",
        createdAt: new Date("2024-11-15T14:35:00Z")
      },
      {
        id: "forum-2",
        portalId: "portal-1",
        country: "AE",
        forumId: "ae_real_estate_agents",
        forumName: "UAE Real Estate Agents Network",
        threadUrl: "https://uaerealestateagents.com/discussion/property-finder-lead-quality",
        threadTitle: "Property Finder Lead Quality Discussion",
        postedAt: new Date("2024-11-18T10:45:00Z"),
        lastActiveAt: new Date("2024-11-22T16:20:00Z"),
        quote: "Lead quality has improved but response time is still slow",
        sentiment: "neutral",
        drivers: ["lead_quality", "response_time", "agent_satisfaction"],
        activity: "high",
        confidence: 0.92,
        lang: "en",
        createdAt: new Date("2024-11-18T10:50:00Z")
      },
      {
        id: "forum-3",
        portalId: "portal-2",
        country: "AE",
        forumId: "ae_dubai_property_forum",
        forumName: "Dubai Property Forum",
        threadUrl: "https://dubaipropertyforum.com/threads/bayut-vs-property-finder-2024",
        threadTitle: "Bayut vs Property Finder 2024 - Which is Better?",
        postedAt: new Date("2024-11-20T11:20:00Z"),
        lastActiveAt: new Date("2024-11-25T13:45:00Z"),
        quote: "Bayut's mobile app is much faster and more intuitive",
        sentiment: "positive",
        drivers: ["mobile_app", "user_experience", "performance"],
        activity: "high",
        confidence: 0.88,
        lang: "en",
        createdAt: new Date("2024-11-20T11:25:00Z")
      },
      {
        id: "forum-4",
        portalId: "portal-2",
        country: "AE",
        forumId: "ae_property_investors",
        forumName: "UAE Property Investors Group",
        threadUrl: "https://uaepropertyinvestors.com/forum/bayut-ai-valuation-tool",
        threadTitle: "Bayut's New AI Valuation Tool - Any Experience?",
        postedAt: new Date("2024-11-25T15:10:00Z"),
        lastActiveAt: new Date("2024-11-28T12:30:00Z"),
        quote: "The AI valuation tool is surprisingly accurate for Dubai properties",
        sentiment: "positive",
        drivers: ["ai_innovation", "valuation_accuracy", "technology"],
        activity: "medium",
        confidence: 0.90,
        lang: "en",
        createdAt: new Date("2024-11-25T15:15:00Z")
      },
      {
        id: "forum-5",
        portalId: "portal-3",
        country: "BR",
        forumId: "br_olx_brasil_users",
        forumName: "OLX Brasil Users Community",
        threadUrl: "https://olxbrasilusers.com/threads/olx-real-estate-section-improvements",
        threadTitle: "OLX Real Estate Section - Recent Improvements",
        postedAt: new Date("2024-11-22T09:30:00Z"),
        lastActiveAt: new Date("2024-11-26T14:15:00Z"),
        quote: "OLX's real estate section has better coverage in smaller cities",
        sentiment: "positive",
        drivers: ["coverage", "geographic_reach", "local_market"],
        activity: "medium",
        confidence: 0.82,
        lang: "pt",
        createdAt: new Date("2024-11-22T09:35:00Z")
      },
      {
        id: "forum-6",
        portalId: "portal-1",
        country: "AE",
        forumId: "ae_tech_startups",
        forumName: "UAE Tech Startups Community",
        threadUrl: "https://uaetechstartups.com/discussion/property-finder-funding-news",
        threadTitle: "Property Finder's $525M Series D Funding - Impact on Market",
        postedAt: new Date("2024-11-28T16:45:00Z"),
        lastActiveAt: new Date("2024-12-01T10:20:00Z"),
        quote: "This funding will help Property Finder compete better with international players",
        sentiment: "positive",
        drivers: ["funding", "market_competition", "growth_potential"],
        activity: "high",
        confidence: 0.95,
        lang: "en",
        createdAt: new Date("2024-11-28T16:50:00Z")
      }
    ];

    for (const evidenceItem of evidence) {
      await db.insert(schema.forumEvidence).values(evidenceItem);
    }

    console.log(`✅ Seeded ${evidence.length} forum evidence records`);
  } catch (error) {
    console.error("❌ Failed to seed forum evidence:", error);
    throw error;
  } finally {
    await closeConnection();
  }
}

if (require.main === module) {
  seedForumEvidence();
}

export { seedForumEvidence };
