import { db, closeConnection } from "./base";
import * as schema from "../../shared/schema";

async function seedBillingEvents() {
  console.log("💳 Seeding billing events...");
  
  try {
    // Clear existing billing events
    await db.delete(schema.billingEvents);
    
    const events = [
      {
        id: "billing-1",
        userId: "user-1",
        eventType: "checkout_initiated",
        planKey: "pro_single",
        stripeSessionId: "cs_test_123456789",
        amount: 100000, // $1000 in cents
        currency: "USD",
        metadata: {
          source: "dashboard_upgrade",
          userAgent: "Mozilla/5.0...",
          ipAddress: "192.168.1.1"
        },
        createdAt: new Date("2024-12-01T10:30:00Z")
      },
      {
        id: "billing-2",
        userId: "user-1",
        eventType: "payment_succeeded",
        planKey: "pro_single",
        stripeSessionId: "cs_test_123456789",
        amount: 100000,
        currency: "USD",
        metadata: {
          stripePaymentIntentId: "pi_1234567890",
          subscriptionId: "sub_1234567890",
          invoiceId: "in_1234567890"
        },
        createdAt: new Date("2024-12-01T10:35:00Z")
      },
      {
        id: "billing-3",
        userId: "user-1",
        eventType: "subscription_updated",
        planKey: "pro_country",
        stripeSessionId: null,
        amount: 250000, // $2500 in cents
        currency: "USD",
        metadata: {
          previousPlan: "pro_single",
          upgradeReason: "user_requested",
          prorationAmount: 150000
        },
        createdAt: new Date("2024-12-15T14:20:00Z")
      },
      {
        id: "billing-4",
        userId: "user-1",
        eventType: "invoice_payment_failed",
        planKey: "pro_country",
        stripeSessionId: null,
        amount: 250000,
        currency: "USD",
        metadata: {
          failureReason: "insufficient_funds",
          retryCount: 1,
          nextRetryDate: "2024-12-16T14:20:00Z"
        },
        createdAt: new Date("2024-12-15T14:25:00Z")
      },
      {
        id: "billing-5",
        userId: "user-1",
        eventType: "subscription_canceled",
        planKey: "pro_country",
        stripeSessionId: null,
        amount: null,
        currency: "USD",
        metadata: {
          cancelReason: "user_requested",
          cancellationDate: "2024-12-31T23:59:59Z",
          refundAmount: 125000
        },
        createdAt: new Date("2024-12-20T09:15:00Z")
      }
    ];

    for (const event of events) {
      await db.insert(schema.billingEvents).values(event);
    }

    console.log(`✅ Seeded ${events.length} billing events`);
  } catch (error) {
    console.error("❌ Failed to seed billing events:", error);
    throw error;
  } finally {
    await closeConnection();
  }
}

if (require.main === module) {
  seedBillingEvents();
}

export { seedBillingEvents };
