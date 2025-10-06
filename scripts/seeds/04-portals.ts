import { db, closeConnection } from "./base";
import * as schema from "../../shared/schema";

async function seedPortals() {
  console.log("🌐 Seeding portals...");
  
  try {
    // Clear existing portals
    await db.delete(schema.portals);
    
    const portals = [
      {
        id: "portal-1",
        brandId: "brand-1",
        name: "Property Finder UAE",
        domains: ["propertyfinder.ae", "propertyfinder.com"],
        countryCode: "AE",
        logoUrl: "https://via.placeholder.com/40x40/3B82F6/FFFFFF?text=PF",
        assets: { 
          faviconUrl: "", 
          logoUrl: "https://via.placeholder.com/40x40/3B82F6/FFFFFF?text=PF" 
        },
        category: "residential",
        status: "active",
        primaryLanguage: "en",
        supportedLanguages: ["en", "ar"],
        marketFocus: ["luxury", "affordable", "rental"]
      },
      {
        id: "portal-2",
        brandId: "brand-2",
        name: "Bayut UAE", 
        domains: ["bayut.com", "bayut.ae"],
        countryCode: "AE",
        logoUrl: "https://via.placeholder.com/40x40/10B981/FFFFFF?text=B",
        assets: { 
          faviconUrl: "", 
          logoUrl: "https://via.placeholder.com/40x40/10B981/FFFFFF?text=B" 
        },
        category: "residential",
        status: "active",
        primaryLanguage: "en",
        supportedLanguages: ["en", "ar"],
        marketFocus: ["luxury", "affordable", "rental"]
      },
      {
        id: "portal-3",
        brandId: "brand-3",
        name: "OLX Brasil",
        domains: ["olx.com.br"],
        countryCode: "BR",
        logoUrl: "https://via.placeholder.com/40x40/FF6B35/FFFFFF?text=OLX",
        assets: { 
          faviconUrl: "", 
          logoUrl: "https://via.placeholder.com/40x40/FF6B35/FFFFFF?text=OLX" 
        },
        category: "mixed",
        status: "active",
        primaryLanguage: "pt",
        supportedLanguages: ["pt"],
        marketFocus: ["affordable", "rental"]
      }
    ];

    for (const portal of portals) {
      await db.insert(schema.portals).values(portal);
    }

    console.log(`✅ Seeded ${portals.length} portals`);
  } catch (error) {
    console.error("❌ Failed to seed portals:", error);
    throw error;
  } finally {
    await closeConnection();
  }
}

if (require.main === module) {
  seedPortals();
}

export { seedPortals }; 