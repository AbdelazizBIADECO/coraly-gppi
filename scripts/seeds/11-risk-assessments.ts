import { db, closeConnection } from "./base";
import * as schema from "../../shared/schema";

async function seedRiskAssessments() {
  console.log("⚠️ Seeding risk assessments...");
  
  try {
    // Clear existing risk assessments
    await db.delete(schema.riskAssessments);
    
    const assessments = [
      {
        id: "risk-1",
        portalId: "portal-1",
        assessmentDate: new Date(),
        regulatoryRisk: {
          score: 6.5,
          newsRegScore: 7.0,
          communityScamScore: 6.0,
          newsItems: 3,
          scamRate: 0.12
        },
        technicalRisk: {
          score: 5.8,
          dshiRisk: 6.2,
          cwvRisk: 7.5,
          pfosRisk: 4.5,
          cwvPassRate: 0.65
        },
        marketRisk: {
          score: 4.2,
          lqiComponentRisk: 3.8,
          meiNegRisk: 4.6,
          negDriverRate: 0.15
        },
        competitiveRisk: {
          score: 7.8,
          deltaRisk: 8.2,
          rankRisk: 7.4,
          gppiDelta: 2.3,
          percentile: 85
        },
        overallRisk: {
          score: 6.1,
          label: "Medium" as const
        },
        confidence: {
          score: 0.78,
          label: "High" as const,
          newsCoverage: 0.85,
          forumCoverage: 0.72,
          cohortStrength: 0.82,
          recency: 0.75
        },
        portfolioValue: {
          estimate: 2000000000,
          method: "revenue_multiple_8x"
        },
        valuationMultiple: {
          estimate: 8.5,
          method: "comparable_analysis"
        }
      },
      {
        id: "risk-2",
        portalId: "portal-2",
        assessmentDate: new Date(),
        regulatoryRisk: {
          score: 5.2,
          newsRegScore: 5.5,
          communityScamScore: 4.9,
          newsItems: 1,
          scamRate: 0.08
        },
        technicalRisk: {
          score: 4.8,
          dshiRisk: 5.1,
          cwvRisk: 6.8,
          pfosRisk: 3.2,
          cwvPassRate: 0.78
        },
        marketRisk: {
          score: 6.5,
          lqiComponentRisk: 6.8,
          meiNegRisk: 6.2,
          negDriverRate: 0.22
        },
        competitiveRisk: {
          score: 8.5,
          deltaRisk: 9.1,
          rankRisk: 7.9,
          gppiDelta: -1.2,
          percentile: 68
        },
        overallRisk: {
          score: 6.3,
          label: "Medium" as const
        },
        confidence: {
          score: 0.72,
          label: "Medium" as const,
          newsCoverage: 0.68,
          forumCoverage: 0.75,
          cohortStrength: 0.78,
          recency: 0.65
        },
        portfolioValue: {
          estimate: 350000000,
          method: "revenue_multiple_6x"
        },
        valuationMultiple: {
          estimate: 6.2,
          method: "comparable_analysis"
        }
      }
    ];

    for (const assessment of assessments) {
      await db.insert(schema.riskAssessments).values(assessment);
    }

    console.log(`✅ Seeded ${assessments.length} risk assessments`);
  } catch (error) {
    console.error("❌ Failed to seed risk assessments:", error);
    throw error;
  } finally {
    await closeConnection();
  }
}

if (require.main === module) {
  seedRiskAssessments();
}

export { seedRiskAssessments };