import { db, closeConnection } from "./base";
import * as schema from "../../shared/schema";

async function seedMarketplaceProfiles() {
  console.log("🏢 Seeding marketplace profiles...");
  
  try {
    // Clear existing marketplace profiles
    await db.delete(schema.marketplaceProfiles);
    
    const profiles = [
      {
        id: "profile-1",
        portalId: "portal-1",
        generalInfo: {
          name: "Property Finder UAE",
          logo: "https://via.placeholder.com/40x40/3B82F6/FFFFFF?text=PF",
          country: "AE",
          domains: ["propertyfinder.ae", "propertyfinder.com"],
          languages: ["en", "ar"],
          yearFounded: 2005,
          hqAddress: "Dubai, UAE"
        },
        ownership: {
          parentGroup: "Property Finder Group",
          subsidiaries: ["Property Finder Saudi", "Property Finder Egypt"],
          mergers: []
        },
        employees: {
          size: "501-1000",
          glassdoorScore: 3.9,
          cultureRatings: {
            workLife: 3.2,
            culture: 4.1,
            career: 3.8,
            compensation: 4.0
          },
          reviewCount: 156,
          lastUpdated: "2024-11-28"
        },
        funding: {
          stage: "Series D",
          raisedToDate: 755000000,
          lastRound: {
            date: "2025-09-15",
            amount: 525000000,
            investors: ["Sequoia Capital", "General Atlantic", "SoftBank Vision Fund"]
          },
          valuation: 2000000000,
          rounds: [
            {
              date: "2025-09-15",
              investor: "Sequoia Capital",
              amount: 525000000,
              notes: "Series D"
            },
            {
              date: "2023-03-20",
              investor: "General Atlantic",
              amount: 180000000,
              notes: "Series C"
            }
          ]
        },
        businessModel: {
          monetization: ["premium_listings", "agent_subscriptions", "advertising"],
          tam: 45000000000,
          geography: ["UAE", "Saudi Arabia", "Egypt"],
          brandPerception: "market_leader",
          arpuEstimateUsd: 2400,
          sam: 12000000000,
          assumptionNotes: "Based on agent count and average subscription pricing"
        },
        productTechnology: {
          featureSetSummary: ["property_search", "virtual_tours", "mortgage_calculator", "agent_verification"],
          techStack: {
            frontend: "React, Next.js",
            backend: "Node.js, PostgreSQL",
            infra: "AWS, CloudFront",
            aiMlUsage: ["property_valuation", "recommendation_engine"]
          },
          performance: {
            androidInstalls: "1M+",
            webVisitsMonthly: 2500000,
            pagesPerVisit: 4.2,
            bounceRate: 0.35,
            lastObserved: "2024-12-15"
          }
        },
        traction: {
          sessions: 2500000,
          monthlyUsers: 850000,
          vendorOrListingCount: 125000,
          engagement: {
            retentionRate: 0.68,
            usageFrequency: 2.3
          }
        },
        risksDetail: {
          regulatory: ["UAE real estate regulations", "Data privacy compliance"],
          technical: ["Core Web Vitals performance", "Mobile app stability"],
          competitive: ["Bayut market share growth", "New entrants"],
          dependencies: ["Real estate market conditions", "Agent partnerships"]
        },
        opportunitiesDetail: {
          growthLevers: ["Saudi expansion", "AI-powered valuations", "Mortgage integration"],
          featureWhiteSpaces: ["3D property tours", "AR visualization", "Blockchain transactions"],
          moats: ["Brand recognition", "Agent network", "Market data"]
        },
        investmentFit: {
          stage: "growth",
          valuationReasonableness: "Premium justified by market leadership and growth potential",
          expectedReturnFactors: ["Market expansion", "Monetization improvements", "International growth"],
          keyMilestones: ["Saudi market leadership", "IPO readiness", "Regional expansion"]
        },
        compliance: {
          pdplStatus: "compliant",
          advertisingPermitIntegration: "integrated",
          policyLinks: ["https://propertyfinder.ae/privacy", "https://propertyfinder.ae/terms"]
        },
        insights: {
          liquidity: {
            responseSlaPct: 87.5,
            duplicateRate: 0.085,
            deListTimeDays: 45,
            listingsByArea: [
              { area: "Dubai Marina", listings: 2500, impressions: 125000 },
              { area: "Downtown Dubai", listings: 1800, impressions: 95000 }
            ]
          },
          leadQuality: {
            qualifiedRatio: 0.68,
            brokerAcceptRate: 0.75
          },
          mortgageAttach: {
            preapprovalRate: 0.25,
            lendersIntegrated: 8
          }
        }
      },
      {
        id: "profile-2",
        portalId: "portal-2",
        generalInfo: {
          name: "Bayut UAE",
          logo: "https://via.placeholder.com/40x40/10B981/FFFFFF?text=B",
          country: "AE",
          domains: ["bayut.com", "bayut.ae"],
          languages: ["en", "ar"],
          yearFounded: 2008,
          hqAddress: "Dubai, UAE"
        },
        ownership: {
          parentGroup: "Bayut Group",
          subsidiaries: [],
          mergers: []
        },
        employees: {
          size: "201-500",
          glassdoorScore: 4.1,
          cultureRatings: {
            workLife: 3.8,
            culture: 4.3,
            career: 4.0,
            compensation: 4.2
          },
          reviewCount: 89,
          lastUpdated: "2024-11-25"
        },
        funding: {
          stage: "Series B",
          raisedToDate: 120000000,
          lastRound: {
            date: "2024-06-10",
            amount: 45000000,
            investors: ["Middle East Venture Partners", "STV"]
          },
          valuation: 350000000,
          rounds: [
            {
              date: "2024-06-10",
              investor: "Middle East Venture Partners",
              amount: 45000000,
              notes: "Series B"
            }
          ]
        },
        businessModel: {
          monetization: ["premium_listings", "agent_subscriptions", "display_ads"],
          tam: 45000000000,
          geography: ["UAE"],
          brandPerception: "strong_competitor",
          arpuEstimateUsd: 1800,
          sam: 8000000000,
          assumptionNotes: "Focused on UAE market with premium positioning"
        },
        productTechnology: {
          featureSetSummary: ["property_search", "virtual_tours", "mortgage_calculator", "price_trends"],
          techStack: {
            frontend: "Vue.js, Nuxt.js",
            backend: "Python, Django",
            infra: "Google Cloud",
            aiMlUsage: ["price_prediction", "search_optimization"]
          },
          performance: {
            androidInstalls: "500K+",
            webVisitsMonthly: 1800000,
            pagesPerVisit: 3.8,
            bounceRate: 0.42,
            lastObserved: "2024-12-10"
          }
        },
        traction: {
          sessions: 1800000,
          monthlyUsers: 620000,
          vendorOrListingCount: 95000,
          engagement: {
            retentionRate: 0.72,
            usageFrequency: 2.1
          }
        },
        risksDetail: {
          regulatory: ["UAE real estate regulations", "Data privacy compliance"],
          technical: ["Mobile performance", "Search accuracy"],
          competitive: ["Property Finder dominance", "New market entrants"],
          dependencies: ["Real estate market", "Agent relationships"]
        },
        opportunitiesDetail: {
          growthLevers: ["AI valuation tool", "Enhanced mobile experience", "Agent tools"],
          featureWhiteSpaces: ["AR property viewing", "Smart home integration", "Investment analytics"],
          moats: ["User experience", "Agent satisfaction", "Data quality"]
        },
        investmentFit: {
          stage: "growth",
          valuationReasonableness: "Reasonable for UAE market position",
          expectedReturnFactors: ["Market share growth", "Feature differentiation", "User engagement"],
          keyMilestones: ["Market share increase", "Feature leadership", "Profitability"]
        },
        compliance: {
          pdplStatus: "compliant",
          advertisingPermitIntegration: "integrated",
          policyLinks: ["https://bayut.com/privacy", "https://bayut.com/terms"]
        },
        insights: {
          liquidity: {
            responseSlaPct: 92.1,
            duplicateRate: 0.045,
            deListTimeDays: 38,
            listingsByArea: [
              { area: "Dubai Marina", listings: 1800, impressions: 95000 },
              { area: "Jumeirah", listings: 1200, impressions: 65000 }
            ]
          },
          leadQuality: {
            qualifiedRatio: 0.75,
            brokerAcceptRate: 0.82
          },
          mortgageAttach: {
            preapprovalRate: 0.18,
            lendersIntegrated: 6
          }
        }
      }
    ];

    for (const profile of profiles) {
      await db.insert(schema.marketplaceProfiles).values(profile);
    }

    console.log(`✅ Seeded ${profiles.length} marketplace profiles`);
  } catch (error) {
    console.error("❌ Failed to seed marketplace profiles:", error);
    throw error;
  } finally {
    await closeConnection();
  }
}

if (require.main === module) {
  seedMarketplaceProfiles();
}

export { seedMarketplaceProfiles }; 