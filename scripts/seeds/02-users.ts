import { db, closeConnection } from "./base.js";
import * as schema from "../../shared/schema.js";
import argon2 from "argon2";

async function seedUsers() {
  console.log("👤 Seeding users...");
  
  try {
    // Clear existing users
    await db.delete(schema.users);
    
    // Hash the password
    const hashedPassword = await argon2.hash("password123");
    
    const users = [
      {
        id: "user-1",
        username: "john.doe",
        password: hashedPassword,
        email: "john.doe@example.com",
        role: "admin",
        plan: "free" as const,
        seatsUsed: 1,
        seatsLimit: 1,
        billingEmail: null,
        stripeCustomerId: null,
        subscriptionStatus: "active" as const,
        subscriptionEndsAt: null,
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
      }
    ];

    for (const user of users) {
      await db.insert(schema.users).values(user);
    }

    console.log(`✅ Seeded ${users.length} users`);
    console.log(`📧 Test user: john.doe@example.com`);
    console.log(`🔑 Test password: password123`);
  } catch (error) {
    console.error("❌ Failed to seed users:", error);
    throw error;
  } finally {
    await closeConnection();
  }
}

// ES module equivalent of require.main === module
if (import.meta.url === `file://${process.argv[1]}`) {
  seedUsers();
}

export { seedUsers }; 