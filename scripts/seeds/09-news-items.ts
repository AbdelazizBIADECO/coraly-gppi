import { db, closeConnection } from "./base";
import * as schema from "../../shared/schema";

async function seedNewsItems() {
  console.log("📰 Seeding news items...");
  
  try {
    // Clear existing news items
    await db.delete(schema.newsItems);
    
    const newsItems = [
      {
        id: "news_2025-09-28_pf_legal_001",
        title: "Property Finder Faces Regulatory Review Over Market Dominance Claims",
        summary: "The UAE's Competition Authority announced a preliminary investigation into Property Finder's market practices following complaints from smaller real estate platforms about anti-competitive behavior in listing distribution.",
        sourceName: "Arabian Business",
        sourceUrl: "https://arabianbusiness.com/industries/real-estate/property-finder-regulatory-review-2025",
        isPaywalled: false,
        publishedAt: new Date("2025-09-28T09:15:00Z"),
        firstSeenAt: new Date("2025-09-28T09:20:00Z"),
        lang: "en",
        originalLang: "en",
        topics: ["legal", "regulation", "competition"],
        entities: ["Property Finder", "UAE Competition Authority"],
        portals: [{ id: "portal-1", match_reason: "exact_name", confidence: 0.98 }],
        regions: ["MENA"],
        countries: ["AE"],
        rankScore: 0.87,
        clusterId: "cluster_pf_legal_001",
        clusterSize: 3,
        flags: { breaking: true, affects_user_portal: true }
      },
      {
        id: "news_2025-09-26_bayut_product_001", 
        title: "Bayut Launches AI-Powered Property Valuation Tool for UAE Market",
        summary: "Bayut unveiled its new artificial intelligence platform that provides instant property valuations using machine learning algorithms trained on historical transaction data and market trends across Dubai and Abu Dhabi.",
        sourceName: "TechCrunch Middle East",
        sourceUrl: "https://techcrunch.com/2025/09/26/bayut-ai-valuation-tool-uae/",
        isPaywalled: false,
        publishedAt: new Date("2025-09-26T14:30:00Z"),
        firstSeenAt: new Date("2025-09-26T14:35:00Z"),
        lang: "en",
        originalLang: "en",
        topics: ["product", "ai", "innovation"],
        entities: ["Bayut", "AI", "Dubai", "Abu Dhabi"],
        portals: [{ id: "portal-2", match_reason: "exact_name", confidence: 0.96 }],
        regions: ["MENA"],
        countries: ["AE"],
        rankScore: 0.72,
        clusterId: "cluster_bayut_ai_001",
        clusterSize: 1,
        flags: { affects_user_portal: true }
      },
      {
        id: "news_2025-09-25_olx_global_001",
        title: "OLX Group Reports 15% Growth in Real Estate Listings Across Latin America",
        summary: "OLX Group announced strong performance in Q3 2025 with real estate vertical showing 15% year-over-year growth in active listings, driven by expansion in Brazil, Argentina, and Colombia markets.",
        sourceName: "Reuters",
        sourceUrl: "https://reuters.com/business/olx-group-q3-growth-latam-real-estate-2025",
        isPaywalled: true,
        publishedAt: new Date("2025-09-25T11:45:00Z"),
        firstSeenAt: new Date("2025-09-25T11:50:00Z"),
        lang: "en",
        originalLang: "en",
        topics: ["earnings", "growth", "expansion"],
        entities: ["OLX Group", "Brazil", "Argentina", "Colombia"],
        portals: [{ id: "portal-3", match_reason: "brand_match", confidence: 0.89 }],
        regions: ["LATAM"],
        countries: ["BR", "AR", "CO"],
        rankScore: 0.64,
        clusterId: "cluster_olx_earnings_001",
        clusterSize: 2,
        flags: { affects_user_portal: true }
      }
    ];

    for (const newsItem of newsItems) {
      await db.insert(schema.newsItems).values(newsItem);
    }

    console.log(`✅ Seeded ${newsItems.length} news items`);
  } catch (error) {
    console.error("❌ Failed to seed news items:", error);
    throw error;
  } finally {
    await closeConnection();
  }
}

if (require.main === module) {
  seedNewsItems();
}

export { seedNewsItems };