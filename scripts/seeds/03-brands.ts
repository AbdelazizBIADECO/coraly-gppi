import { db, closeConnection } from "./base";
import * as schema from "../../shared/schema";

async function seedBrands() {
  console.log("🏢 Seeding brands...");
  
  try {
    // Clear existing brands
    await db.delete(schema.brands);
    
    const brands = [
      {
        id: "brand-1",
        name: "Property Finder Group",
        logoUrl: "https://via.placeholder.com/40x40/3B82F6/FFFFFF?text=PF",
        description: "Leading real estate platform in the Middle East",
        founded: 2005,
        headquarters: "Dubai, UAE",
        website: "https://propertyfinder.ae",
        industry: "real_estate"
      },
      {
        id: "brand-2", 
        name: "Bayut Group",
        logoUrl: "https://via.placeholder.com/40x40/10B981/FFFFFF?text=B",
        description: "Premier property portal in UAE",
        founded: 2008,
        headquarters: "Dubai, UAE",
        website: "https://bayut.com",
        industry: "real_estate"
      },
      {
        id: "brand-3",
        name: "OLX Brasil (Grupo OLX)",
        logoUrl: "https://via.placeholder.com/40x40/FF6B35/FFFFFF?text=OLX",
        description: "Leading online classifieds marketplace in Brazil",
        founded: 2010,
        headquarters: "Rio de Janeiro, Brazil",
        website: "https://olx.com.br",
        industry: "classifieds"
      }
    ];

    for (const brand of brands) {
      await db.insert(schema.brands).values(brand);
    }

    console.log(`✅ Seeded ${brands.length} brands`);
  } catch (error) {
    console.error("❌ Failed to seed brands:", error);
    throw error;
  } finally {
    await closeConnection();
  }
}

if (require.main === module) {
  seedBrands();
}

export { seedBrands }; 