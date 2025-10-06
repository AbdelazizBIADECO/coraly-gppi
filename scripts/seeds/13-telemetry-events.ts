import { db, closeConnection } from "./base";
import * as schema from "../../shared/schema";

async function seedTelemetryEvents() {
  console.log("📊 Seeding telemetry events...");
  
  try {
    // Clear existing telemetry events
    await db.delete(schema.telemetryEvents);
    
    const events = [
      {
        id: "telemetry-1",
        userId: "user-1",
        eventType: "upsell_shown",
        feature: "compare",
        context: "executive_scorecard",
        planKey: "free",
        metadata: {
          trigger: "compare_button_clicked",
          currentPlan: "free",
          targetPlan: "pro_single",
          sessionId: "sess_123456789"
        },
        createdAt: new Date("2024-12-01T09:15:00Z")
      },
      {
        id: "telemetry-2",
        userId: "user-1",
        eventType: "feature_clicked",
        feature: "evidence",
        context: "marketplace_profile",
        planKey: "free",
        metadata: {
          portalId: "portal-1",
          evidenceType: "funding",
          clickPosition: "top_section"
        },
        createdAt: new Date("2024-12-01T09:20:00Z")
      },
      {
        id: "telemetry-3",
        userId: "user-1",
        eventType: "page_viewed",
        feature: "news",
        context: "global_news",
        planKey: "free",
        metadata: {
          page: "global_news_overview",
          referrer: "dashboard",
          timeOnPage: 45
        },
        createdAt: new Date("2024-12-01T09:25:00Z")
      },
      {
        id: "telemetry-4",
        userId: "user-1",
        eventType: "action_card_clicked",
        feature: "actioncards",
        context: "lqi_dashboard",
        planKey: "pro_single",
        metadata: {
          actionId: "action-1",
          actionTitle: "Missing 3D Tours on Premium Listings",
          priority: "critical",
          portalId: "portal-1"
        },
        createdAt: new Date("2024-12-02T11:30:00Z")
      },
      {
        id: "telemetry-5",
        userId: "user-1",
        eventType: "compare_studio_used",
        feature: "compare",
        context: "compare_studio",
        planKey: "pro_single",
        metadata: {
          portalsCompared: ["portal-1", "portal-2"],
          comparisonType: "lqi_mei",
          sessionDuration: 180
        },
        createdAt: new Date("2024-12-02T14:45:00Z")
      },
      {
        id: "telemetry-6",
        userId: "user-1",
        eventType: "export_initiated",
        feature: "exports",
        context: "executive_scorecard",
        planKey: "pro_single",
        metadata: {
          exportType: "pdf",
          dataIncluded: ["lqi", "mei", "dshi"],
          portalIds: ["portal-1", "portal-2"]
        },
        createdAt: new Date("2024-12-03T16:20:00Z")
      },
      {
        id: "telemetry-7",
        userId: "user-1",
        eventType: "api_call_made",
        feature: "api",
        context: "external_integration",
        planKey: "regional_global",
        metadata: {
          endpoint: "/api/snapshots",
          method: "GET",
          responseTime: 245,
          statusCode: 200
        },
        createdAt: new Date("2024-12-04T08:10:00Z")
      }
    ];

    for (const event of events) {
      await db.insert(schema.telemetryEvents).values(event);
    }

    console.log(`✅ Seeded ${events.length} telemetry events`);
  } catch (error) {
    console.error("❌ Failed to seed telemetry events:", error);
    throw error;
  } finally {
    await closeConnection();
  }
}

if (require.main === module) {
  seedTelemetryEvents();
}

export { seedTelemetryEvents };