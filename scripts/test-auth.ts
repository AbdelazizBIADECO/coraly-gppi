import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "../shared/schema";
import "dotenv/config";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const db = drizzle(pool, { schema });

async function testAuth() {
  console.log("🔐 Testing authentication setup...");
  
  try {
    // Check if users table exists and has data
    const users = await db.select().from(schema.users).limit(5);
    console.log(`✅ Found ${users.length} users in database`);
    
    if (users.length > 0) {
      console.log("📋 Sample users:");
      users.forEach(user => {
        console.log(`  - ${user.username} (${user.email}) - Plan: ${user.plan}`);
      });
    }
    
    // Check if refresh_tokens table exists
    const refreshTokens = await db.select().from(schema.refreshTokens).limit(5);
    console.log(`✅ Found ${refreshTokens.length} refresh tokens in database`);
    
    console.log("\n🎉 Authentication setup is ready!");
    console.log("\n📝 Next steps:");
    console.log("1. Start the server: npm run dev");
    console.log("2. Open http://localhost:5000");
    console.log("3. You should be redirected to /login");
    console.log("4. Use demo credentials: john.doe@example.com / password123");
    
  } catch (error) {
    console.error("❌ Error testing auth setup:", error);
  } finally {
    await pool.end();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  testAuth();
}
