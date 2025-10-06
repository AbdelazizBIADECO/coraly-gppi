import { db } from "./server/config/db";
import * as schema from "./shared/schema";

async function test() {
  const users = await db.select().from(schema.users).limit(5);
  console.log(users);
}

test();