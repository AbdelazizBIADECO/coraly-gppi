import { db, closeConnection } from "./base";
import * as schema from "../../shared/schema";

async function seedEvidences() {
  console.log("🔍 Seeding evidence...");
  
  try {
    // Clear existing evidence
    await db.delete(schema.evidences);
    
    const evidences = [
      {
        id: "evidence-1",
        portalId: "portal-1",
        claimKey: "marketplaceProfile:portal-1:funding.raisedToDate",
        sourceUrl: "https://crunchbase.com/organization/property-finder",
        sourceType: "vendor",
        claimText: "Property Finder Group has raised $755M total funding to date",
        snippet: "Property Finder has completed multiple funding rounds totaling $755 million in equity financing since its founding in 2005.",
        confidenceLevel: 0.95,
        verificationStatus: "analyst-verified",
        tags: ["funding", "crunchbase", "total-raised"],
        sourceDomain: "crunchbase.com"
      },
      {
        id: "evidence-2", 
        portalId: "portal-1",
        claimKey: "marketplaceProfile:portal-1:funding.lastRound.amount",
        sourceUrl: "https://techcrunch.com/2025/09/15/property-finder-raises-525m",
        sourceType: "news",
        claimText: "Property Finder raises $525M in latest Series D funding round",
        snippet: "The Dubai-based real estate platform announced today it has secured $525 million in Series D funding, marking one of the largest proptech rounds in MENA.",
        confidenceLevel: 0.98,
        verificationStatus: "analyst-verified", 
        tags: ["funding", "series-d", "latest-round"],
        sourceDomain: "techcrunch.com"
      },
      {
        id: "evidence-3",
        portalId: "portal-1",
        claimKey: "marketplaceProfile:portal-1:funding.valuation",
        sourceUrl: "https://bloomberg.com/news/property-finder-valuation-2b",
        sourceType: "news",
        claimText: "Property Finder valued at $2.0B following latest funding round",
        snippet: "Sources close to the deal confirm Property Finder's valuation has reached $2.0 billion, representing a 25% increase from the previous round.",
        confidenceLevel: 0.90,
        verificationStatus: "machine-verified",
        tags: ["valuation", "2-billion", "post-money"],
        sourceDomain: "bloomberg.com"
      },
      {
        id: "evidence-4",
        portalId: "portal-1",
        claimKey: "marketplaceProfile:portal-1:employees.size", 
        sourceUrl: "https://linkedin.com/company/property-finder",
        sourceType: "site-scrape",
        claimText: "Property Finder Group employs 500-1000 people",
        snippet: "Company size: 501-1,000 employees as listed on LinkedIn company profile, last updated September 2025.",
        confidenceLevel: 0.85,
        verificationStatus: "machine-verified",
        tags: ["employees", "linkedin", "headcount"],
        sourceDomain: "linkedin.com"
      }
    ];

    for (const evidence of evidences) {
      await db.insert(schema.evidences).values(evidence);
    }

    console.log(`✅ Seeded ${evidences.length} evidence records`);
  } catch (error) {
    console.error("❌ Failed to seed evidence:", error);
    throw error;
  } finally {
    await closeConnection();
  }
}

if (require.main === module) {
  seedEvidences();
}

export { seedEvidences }; 