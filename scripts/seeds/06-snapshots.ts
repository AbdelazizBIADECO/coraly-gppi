import { db, closeConnection } from "./base";
import * as schema from "../../shared/schema";

async function seedSnapshots() {
  console.log("📸 Seeding snapshots...");
  
  try {
    // Clear existing snapshots
    await db.delete(schema.snapshots);
    
    // Property Finder Snapshot
    const pfSnapshot = {
      id: "snapshot-1",
      portalId: "portal-1",
      asOf: new Date(),
      lqi: {
        portal: "propertyfinder.ae",
        country: "AE",
        as_of: new Date().toISOString().split('T')[0],
        sample_size: 1247,
        samples: {
          total_listings: 1247,
          photo_count_median: 12.4,
          image_quality_mean: 82.0,
          brightness_mean: 65.0,
          pct_low_res_images: 0.15,
          pct_listings_watermarked: 0.12,
          pct_listings_with_privacy_exposure: 0.08,
          pct_listings_with_render: 0.45,
          core_room_coverage_share_4of4: 0.35,
          core_room_coverage_share_3plus: 0.68,
          pct_with_exterior: 0.52,
          pct_with_floorplan: 0.28,
          pct_with_vt360: 0.08,
          pct_with_video: 0.15,
          freshness_mean: 0.78,
          desc_word_count_median: 847.0,
          grammar_errors_mean: 0.8,
          dup_intra_rate_mean: 0.085
        },
        distributions: {
          image_quality_distribution: {
            "0_3": 0.096,
            "3_6": 0.545,
            "6_8": 0.123,
            "8_10": 0.077
          },
          freshness_distribution: {
            fresh_pct: 0.32,
            recent_pct: 0.45,
            stale_pct: 0.23
          },
          duplication_breakdown: {
            dup_ratio: 0.085,
            cluster_ratio: 0.12,
            exact: 156,
            near: 89,
            suspected: 43
          }
        },
        components: {
          image_quality: 82.0,
          image_diversity: 68.0,
          watermark: 88.0,
          privacy: 92.0,
          render_labeling: 45.0,
          exterior_mix: 52.0,
          freshness: 78.0,
          copy_quality: 85.0,
          media_richness: 72.0,
          dup_intra: 91.5,
          low_resolution: 85.0,
          schema_markup: 95.0
        },
        lqi_overall: 78.0,
        confidence: "High",
        top_issues: [
          {
            issue: "Low resolution images",
            evidence: "15% of listings have low resolution images.",
            recommended_action: "Enforce minimum image resolution requirements (1920x1080) during upload.",
            estimated_uplift_points: 3.5,
            assumptions: "Assume partners can provide higher resolution images."
          },
          {
            issue: "Watermark issues",
            evidence: "12% of listings have watermarked images.",
            recommended_action: "Update content policy to prohibit watermarks and auto-reject during moderation.",
            estimated_uplift_points: 2.8,
            assumptions: "Assume watermark-free versions are available from partners."
          },
          {
            issue: "Duplication clusters",
            evidence: "8.5% duplication rate with 156 exact matches.",
            recommended_action: "Implement automated duplicate detection and merge workflow.",
            estimated_uplift_points: 4.2,
            assumptions: "Assume duplicate resolution can be automated with 90% accuracy."
          }
        ],
        meta: {
          weights_used: {
            image_quality: 0.15,
            image_diversity: 0.10,
            watermark: 0.05,
            privacy: 0.03,
            render_labeling: 0.06,
            exterior_mix: 0.03,
            freshness: 0.15,
            copy_quality: 0.12,
            media_richness: 0.08,
            dup_intra: 0.10,
            low_resolution: 0.05,
            schema_markup: 0.08
          },
          weight_sum_used: 1.0,
          missing_fields: [],
          notes: "Full v2.2 data available with complete component coverage",
          flags: ["low_resolution_detected", "watermark_present", "duplication_moderate"],
          confidence_factors: {
            sample_size: 1247,
            missing_ratio: 0.0,
            recency_days: 0
          }
        },
        percentile: 85,
        trend: 2.3
      },
      mei: {
        score: 65,
        percentile: 68,
        trend: -1.2,
        cohortLabel: "UAE",
        confidence: "medium",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 5,
        weights: { consumers: 0.4, agents: 0.4, employees: 0.2 },
        components: {
          consumers: { 
            perceivedSentiment: 7.2, 
            inputs: { 
              ios: 4.2, 
              android: 4.1, 
              trustpilot: 4.0,
              counts: { ios: 2300, android: 1800, trustpilot: 892 },
              lastObserved: "2024-12-15"
            } 
          },
          agents: { 
            satisfaction: 6.8, 
            efficiency: 7.1,
            ops: { responseSlaPct: 87.5, ttfReplyMin: 18, leadAcceptPct: 68, churnPct: 12 },
            sampleSize: 247,
            lastObserved: "2024-12-10"
          },
          employees: { 
            glassdoor: 3.9, 
            satisfaction: 6.5,
            culture: { workLife: 3.2, culture: 4.1, career: 3.8, compensation: 4.0 },
            counts: { reviews: 156 },
            lastObserved: "2024-11-28"
          },
          mediaSignals: { imagesAvg: 12.4, videoPct: 15, tourPct: 8 }
        },
        evidenceRefs: ["app-store-ios", "google-play-android", "trustpilot-reviews", "internal-agent-survey", "glassdoor-profile"],
        uncertainty: ["Agent CSAT sample skewed to top 20 agencies", "Low Glassdoor review volume"]
      },
      dshi: {
        score: 92,
        percentile: 95,
        trend: 4.7,
        cohortLabel: "UAE",
        confidence: "high",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 4,
        components: {
          performance: { mobilePassRate: 0, desktopPassRate: 100, cwvScore: 78 },
          seoMarketing: {
            organicReach: { keywordsAll: 1400000, keywordsTop3: 231000, trafficEstimates: 15300000, trafficValue: 3200000 },
            backlinkHealth: { dr: 78, refDomains: 12500, backlinks: 890000 },
            indexability: { coverageErrors: 122271, robotsDisallows: ["/imm/", "/psm/"] },
            aiSurfaces: { aio: 3100, chatgpt: 1500, copilot: 556 }
          }
        }
      },
      pfos: {
        score: 71,
        percentile: 72,
        trend: 0,
        cohortLabel: "UAE",
        confidence: "medium",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 3,
        facets: {
          navigationClarity: 5,
          leadCtas: 5,
          accessibility: 4,
          mobileResponsiveness: 2,
          searchInnovation: 3,
          mediaRichness: 5,
          duplicationHandling: 1
        },
        monetizationSignals: {
          displayAds: true,
          featuredBadges: true,
          accountPromos: true,
          leadActionsGated: false
        }
      },
      tsqi: {
        score: 60,
        percentile: 65,
        trend: 1.5,
        cohortLabel: "UAE",
        confidence: "medium",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 8,
        components: {
          contentModeration: { qualityScore: 68, flaggedRate: 2.3, responseTime: 4.2 },
          fraudPrevention: { verificationRate: 82, reportedScams: 15, blockedAgents: 23 },
          privacyCompliance: { gdprScore: 75, dataHandling: 78, userControl: 72 },
          disputeResolution: { avgResolutionDays: 5.8, satisfactionScore: 6.5, escalationRate: 8.2 }
        }
      },
      gppi: {
        score: 72.6,
        percentile: 75,
        trend30d: 1.2,
        trend90d: 3.5,
        weights: { lqi: 0.30, mei: 0.25, dshi: 0.25, pfos: 0.15, tsqi: 0.05 },
        computation: { calculatedAt: new Date().toISOString(), method: "weighted_average", version: "2.0" },
        benchmarks: { categoryMedian: 68.5, quartiles: { q1: 55, q2: 68.5, q3: 82 }, rankVsPeers: 12 }
      }
    };

    await db.insert(schema.snapshots).values(pfSnapshot);

    // Bayut Snapshot (simplified for brevity - you can add the full data from storage.ts)
    const bayutSnapshot = {
      id: "snapshot-2",
      portalId: "portal-2",
      asOf: new Date("2025-10-02"),
      lqi: {
        portal: "bayut.ae",
        country: "AE",
        as_of: "2025-10-02",
        sample_size: 77,
        samples: {
          total_listings: 77,
          photo_count_median: 12.0,
          image_quality_mean: 73.9421,
          brightness_mean: 57.4811,
          pct_low_res_images: null,
          pct_listings_watermarked: 0.0,
          pct_listings_with_privacy_exposure: 0.7532,
          pct_listings_with_render: 0.6104,
          core_room_coverage_share_4of4: 0.0,
          core_room_coverage_share_3plus: 0.0,
          pct_with_exterior: 0.0,
          pct_with_floorplan: null,
          pct_with_vt360: null,
          pct_with_video: null,
          freshness_mean: 0.9602,
          desc_word_count_median: 1336.0,
          grammar_errors_mean: 1.8312,
          dup_intra_rate_mean: null
        },
        distributions: {
          image_quality_distribution: {
            "0_3": 0.0,
            "3_6": 0.013,
            "6_8": 0.987,
            "8_10": 0.0
          },
          freshness_distribution: {
            fresh_pct: 0.9481,
            recent_pct: 0.0,
            stale_pct: 0.0519
          },
          duplication_breakdown: {
            dup_ratio: null,
            cluster_ratio: null,
            exact: 0,
            near: 0,
            suspected: 0
          }
        },
        components: {
          image_quality: 73.94,
          image_diversity: 0.0,
          watermark: 100.0,
          privacy: 24.68,
          render_labeling: 38.96,
          exterior_mix: 0.0,
          freshness: 96.02,
          copy_quality: 81.69,
          media_richness: null,
          dup_intra: null,
          low_resolution: null,
          schema_markup: null
        },
        lqi_overall: 62.9,
        confidence: "Medium",
        top_issues: [
          {
            issue: "Privacy exposure (faces/plates)",
            evidence: "75.3% show faces/plates.",
            recommended_action: "Auto-blur faces and license plates during ingestion.",
            estimated_uplift_points: 6.0,
            assumptions: "Assume automated redaction in upload pipeline."
          }
        ],
        meta: {
          weights_used: {
            image_quality: 0.15,
            image_diversity: 0.10,
            watermark: 0.05,
            privacy: 0.03,
            render_labeling: 0.06,
            exterior_mix: 0.03,
            freshness: 0.15,
            copy_quality: 0.12
          },
          weight_sum_used: 0.69,
          missing_fields: ["resolution_px", "dup_intra_rate", "dup_cluster_id", "floorplan_present", "vt360_present", "video_present", "schema_markup_detected", "crawl_date"],
          notes: "country inferred from TLD; thresholds used for freshness distribution",
          flags: ["privacy_exposure_high", "core_room_coverage_missing", "low_sample_confidence"],
          confidence_factors: {
            sample_size: 77,
            missing_ratio: 0.1154,
            recency_days: 0
          }
        },
        percentile: 45,
        trend: -2.1
      },
      mei: {
        score: 77,
        percentile: 82,
        trend: 0.8,
        cohortLabel: "UAE",
        confidence: "medium",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 5,
        weights: { consumers: 0.4, agents: 0.4, employees: 0.2 },
        components: {
          consumers: { 
            perceivedSentiment: 7.8, 
            inputs: { 
              ios: 4.5, 
              android: 4.3, 
              trustpilot: 4.2,
              counts: { ios: 1950, android: 1200, trustpilot: 567 },
              lastObserved: "2024-12-12"
            } 
          },
          agents: { 
            satisfaction: 7.5, 
            efficiency: 7.8,
            ops: { responseSlaPct: 92.1, ttfReplyMin: 12, leadAcceptPct: 75, churnPct: 8 },
            sampleSize: 189,
            lastObserved: "2024-12-08"
          },
          employees: { 
            glassdoor: 4.1, 
            satisfaction: 7.2,
            culture: { workLife: 3.8, culture: 4.3, career: 4.0, compensation: 4.2 },
            counts: { reviews: 89 },
            lastObserved: "2024-11-25"
          },
          mediaSignals: { imagesAvg: 15.2, videoPct: 22, tourPct: 12 }
        },
        evidenceRefs: ["app-store-ios-bayut", "google-play-android-bayut", "trustpilot-bayut", "agent-satisfaction-survey", "glassdoor-bayut"],
        uncertainty: ["Limited employee review sample size"]
      },
      dshi: {
        score: 88,
        percentile: 89,
        trend: 2.1,
        cohortLabel: "UAE",
        confidence: "high",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 4,
        components: {
          performance: { mobilePassRate: 65, desktopPassRate: 95, cwvScore: 85 },
          seoMarketing: {
            organicReach: { keywordsAll: 1200000, keywordsTop3: 189000, trafficEstimates: 12800000, trafficValue: 2800000 },
            backlinkHealth: { dr: 74, refDomains: 9800, backlinks: 675000 },
            indexability: { coverageErrors: 98500, robotsDisallows: ["/admin/", "/api/"] },
            aiSurfaces: { aio: 2800, chatgpt: 1200, copilot: 445 }
          }
        }
      },
      pfos: {
        score: 82,
        percentile: 88,
        trend: 1.5,
        cohortLabel: "UAE",
        confidence: "medium",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 3,
        facets: {
          navigationClarity: 6,
          leadCtas: 6,
          accessibility: 5,
          mobileResponsiveness: 4,
          searchInnovation: 4,
          mediaRichness: 6,
          duplicationHandling: 3
        },
        monetizationSignals: {
          displayAds: true,
          featuredBadges: true,
          accountPromos: false,
          leadActionsGated: true
        }
      },
      tsqi: {
        score: 74,
        percentile: 78,
        trend: 2.1,
        cohortLabel: "UAE",
        confidence: "high",
        lastRefreshedAt: new Date().toISOString(),
        evidenceCount: 9,
        components: {
          contentModeration: { qualityScore: 78, flaggedRate: 1.8, responseTime: 3.5 },
          fraudPrevention: { verificationRate: 88, reportedScams: 8, blockedAgents: 15 },
          privacyCompliance: { gdprScore: 82, dataHandling: 85, userControl: 79 },
          disputeResolution: { avgResolutionDays: 4.2, satisfactionScore: 7.8, escalationRate: 5.5 }
        }
      },
      gppi: {
        score: 76.8,
        percentile: 82,
        trend30d: 1.5,
        trend90d: 2.8,
        weights: { lqi: 0.30, mei: 0.25, dshi: 0.25, pfos: 0.15, tsqi: 0.05 },
        computation: { calculatedAt: new Date().toISOString(), method: "weighted_average", version: "2.0" },
        benchmarks: { categoryMedian: 68.5, quartiles: { q1: 55, q2: 68.5, q3: 82 }, rankVsPeers: 8 }
      }
    };

    await db.insert(schema.snapshots).values(bayutSnapshot);

    console.log(`✅ Seeded 2 snapshots with comprehensive LQI, MEI, DSHI, PFOS, TSQI, GPPI data`);
  } catch (error) {
    console.error("❌ Failed to seed snapshots:", error);
    throw error;
  } finally {
    await closeConnection();
  }
}

if (require.main === module) {
  seedSnapshots();
}

export { seedSnapshots }; 