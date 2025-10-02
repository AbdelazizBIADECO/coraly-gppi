import { DbStorage } from "./dbStorage";
import type { InsertBrand, InsertPortal, InsertSnapshot, InsertActionItem, InsertPlan } from "@shared/schema";

async function seed() {
  console.log("Starting database seed...");
  const storage = new DbStorage();

  const brands: InsertBrand[] = [
    {
      id: "brand-1",
      name: "Property Finder Group",
      logoUrl: "https://via.placeholder.com/40x40/3B82F6/FFFFFF?text=PF",
      description: "Leading real estate platform in the Middle East",
      founded: 2005,
      headquarters: "Dubai, UAE",
    },
    {
      id: "brand-2",
      name: "Bayut Group",
      logoUrl: "https://via.placeholder.com/40x40/10B981/FFFFFF?text=B",
      description: "Premier property portal in UAE",
      founded: 2008,
      headquarters: "Dubai, UAE",
    },
    {
      id: "brand-3",
      name: "OLX Brasil (Grupo OLX)",
      logoUrl: "https://via.placeholder.com/40x40/FF6B35/FFFFFF?text=OLX",
      description: "Leading online classifieds marketplace in Brazil",
      founded: 2010,
      headquarters: "Rio de Janeiro, Brazil",
    },
  ];

  console.log("Seeding brands...");
  for (const brand of brands) {
    await storage.createBrand(brand);
  }

  const portals: InsertPortal[] = [
    {
      id: "portal-1",
      brandId: "brand-1",
      name: "Property Finder UAE",
      domains: ["propertyfinder.ae", "propertyfinder.com"],
      countryCode: "AE",
      logoUrl: "https://via.placeholder.com/40x40/3B82F6/FFFFFF?text=PF",
      assets: {
        faviconUrl: "",
        logoUrl: "https://via.placeholder.com/40x40/3B82F6/FFFFFF?text=PF",
      },
    },
    {
      id: "portal-2222",
      brandId: "brand-1",
      name: "Zillow US",
      domains: ["zillow.com", "zillow.com"],
      countryCode: "US",
      logoUrl: "https://www.zillowstatic.com/s3/pfs/static/z-logo-default-visual-refresh.svg",
      assets: {
        faviconUrl: "",
        logoUrl: "https://www.zillowstatic.com/s3/pfs/static/z-logo-default-visual-refresh.svg",
      },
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
        logoUrl: "https://via.placeholder.com/40x40/10B981/FFFFFF?text=B",
      },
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
        logoUrl: "https://via.placeholder.com/40x40/FF6B35/FFFFFF?text=OLX",
      },
    },
  ];

  console.log("Seeding portals...");
  for (const portal of portals) {
    await storage.createPortal(portal);
  }

  console.log("Seeding snapshots...");
  
  const pfSnapshot: InsertSnapshot = {
    id: "snapshot-1",
    portalId: "portal-1",
    asOf: new Date(),
    lqi: {
      portal: "propertyfinder.ae",
      country: "AE",
      as_of: new Date().toISOString().split("T")[0],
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
        dup_intra_rate_mean: 0.085,
      },
      distributions: {
        image_quality_distribution: {
          "0_3": 0.096,
          "3_6": 0.545,
          "6_8": 0.123,
          "8_10": 0.077,
        },
        freshness_distribution: {
          fresh_pct: 0.32,
          recent_pct: 0.45,
          stale_pct: 0.23,
        },
        duplication_breakdown: {
          dup_ratio: 0.085,
          cluster_ratio: 0.12,
          exact: 156,
          near: 89,
          suspected: 43,
        },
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
        schema_markup: 95.0,
      },
      lqi_overall: 78.0,
      confidence: "High",
      top_issues: [
        {
          issue: "Low resolution images",
          evidence: "15% of listings have low resolution images.",
          recommended_action:
            "Enforce minimum image resolution requirements (1920x1080) during upload.",
          estimated_uplift_points: 3.5,
          assumptions:
            "Assume partners can provide higher resolution images.",
        },
        {
          issue: "Watermark issues",
          evidence: "12% of listings contain watermarked images.",
          recommended_action:
            "Update terms to prohibit watermarks; implement detection and rejection.",
          estimated_uplift_points: 2.8,
          assumptions:
            "Assume automated watermark detection is available.",
        },
      ],
      meta: {
        weights_used: {
          image_quality: 0.15,
          image_diversity: 0.1,
          watermark: 0.05,
          privacy: 0.03,
          render_labeling: 0.06,
          exterior_mix: 0.03,
          freshness: 0.15,
          copy_quality: 0.12,
        },
        weight_sum_used: 0.69,
        missing_fields: [],
        notes: "Comprehensive LQI analysis for Property Finder UAE",
        flags: [],
        confidence_factors: {
          sample_size: 1247,
          missing_ratio: 0.0,
          recency_days: 0,
        },
      },
      percentile: 82,
      trend: 1.8,
    },
    mei: {
      score: 81,
      percentile: 85,
      trend: 1.2,
      cohortLabel: "UAE",
      confidence: "high",
      lastRefreshedAt: new Date().toISOString(),
      evidenceCount: 7,
      weights: { consumers: 0.4, agents: 0.4, employees: 0.2 },
      components: {
        consumers: {
          perceivedSentiment: 8.2,
          inputs: {
            ios: 4.7,
            android: 4.5,
            trustpilot: 4.6,
            counts: { ios: 2500, android: 1800, trustpilot: 892 },
            lastObserved: "2024-12-15",
          },
        },
        agents: {
          satisfaction: 8.1,
          efficiency: 8.5,
          ops: {
            responseSlaPct: 94.5,
            ttfReplyMin: 8,
            leadAcceptPct: 82,
            churnPct: 6,
          },
          sampleSize: 238,
          lastObserved: "2024-12-10",
        },
        employees: {
          glassdoor: 4.3,
          satisfaction: 7.8,
          culture: {
            workLife: 4.1,
            culture: 4.5,
            career: 4.3,
            compensation: 4.4,
          },
          counts: { reviews: 125 },
          lastObserved: "2024-11-28",
        },
        mediaSignals: { imagesAvg: 16.5, videoPct: 28, tourPct: 18 },
      },
      evidenceRefs: [
        "app-store-ios-pf",
        "google-play-android-pf",
        "trustpilot-pf",
        "agent-satisfaction-survey",
        "glassdoor-pf",
      ],
      uncertainty: ["Sample size limited to active agents in last 90 days"],
    },
    dshi: {
      score: 92,
      percentile: 94,
      trend: 2.5,
      cohortLabel: "UAE",
      confidence: "high",
      lastRefreshedAt: new Date().toISOString(),
      evidenceCount: 5,
      components: {
        performance: {
          mobilePassRate: 78,
          desktopPassRate: 98,
          cwvScore: 88,
        },
        seoMarketing: {
          organicReach: {
            keywordsAll: 1500000,
            keywordsTop3: 245000,
            trafficEstimates: 15200000,
            trafficValue: 3500000,
          },
          backlinkHealth: { dr: 78, refDomains: 12500, backlinks: 850000 },
          indexability: {
            coverageErrors: 85000,
            robotsDisallows: ["/admin/", "/api/"],
          },
          aiSurfaces: { aio: 3500, chatgpt: 1500, copilot: 580 },
        },
      },
    },
    pfos: {
      score: 85,
      percentile: 90,
      trend: 1.8,
      cohortLabel: "UAE",
      confidence: "medium",
      lastRefreshedAt: new Date().toISOString(),
      evidenceCount: 4,
      facets: {
        navigationClarity: 7,
        leadCtas: 7,
        accessibility: 6,
        mobileResponsiveness: 5,
        searchInnovation: 6,
        mediaRichness: 7,
        duplicationHandling: 4,
      },
      monetizationSignals: {
        displayAds: true,
        featuredBadges: true,
        accountPromos: true,
        leadActionsGated: true,
      },
    },
    tsqi: {
      score: 80,
      percentile: 84,
      trend: 1.5,
      cohortLabel: "UAE",
      confidence: "high",
      lastRefreshedAt: new Date().toISOString(),
      evidenceCount: 12,
      components: {
        contentModeration: {
          qualityScore: 82,
          flaggedRate: 1.2,
          responseTime: 2.8,
        },
        fraudPrevention: {
          verificationRate: 92,
          reportedScams: 5,
          blockedAgents: 12,
        },
        privacyCompliance: {
          gdprScore: 85,
          dataHandling: 88,
          userControl: 82,
        },
        disputeResolution: {
          avgResolutionDays: 3.5,
          satisfactionScore: 8.2,
          escalationRate: 4.2,
        },
      },
    },
    gppi: {
      score: 81.5,
      percentile: 88,
      trend30d: 1.8,
      trend90d: 3.2,
      weights: { lqi: 0.3, mei: 0.25, dshi: 0.25, pfos: 0.15, tsqi: 0.05 },
      computation: {
        calculatedAt: new Date().toISOString(),
        method: "weighted_average",
        version: "2.0",
      },
      benchmarks: {
        categoryMedian: 68.5,
        quartiles: { q1: 55, q2: 68.5, q3: 82 },
        rankVsPeers: 3,
      },
    },
  };

  await storage.createSnapshot(pfSnapshot);

  const pf2Snapshot: InsertSnapshot = {
    id: "snapshot-2222",
    portalId: "portal-2222",
    asOf: new Date("2025-10-02"),
    lqi: {
      portal: "zillow.com",
      country: "US",
      as_of: "2025-10-02",
      sample_size: 5420,
      samples: {
        total_listings: 5420,
        photo_count_median: 18.5,
        image_quality_mean: 85.2,
        brightness_mean: 68.4,
        pct_low_res_images: 0.08,
        pct_listings_watermarked: 0.05,
        pct_listings_with_privacy_exposure: 0.03,
        pct_listings_with_render: 0.62,
        core_room_coverage_share_4of4: 0.58,
        core_room_coverage_share_3plus: 0.82,
        pct_with_exterior: 0.72,
        pct_with_floorplan: 0.45,
        pct_with_vt360: 0.28,
        pct_with_video: 0.35,
        freshness_mean: 0.82,
        desc_word_count_median: 1240.0,
        grammar_errors_mean: 0.5,
        dup_intra_rate_mean: 0.042,
      },
      distributions: {
        image_quality_distribution: {
          "0_3": 0.045,
          "3_6": 0.385,
          "6_8": 0.425,
          "8_10": 0.145,
        },
        freshness_distribution: {
          fresh_pct: 0.48,
          recent_pct: 0.38,
          stale_pct: 0.14,
        },
        duplication_breakdown: {
          dup_ratio: 0.042,
          cluster_ratio: 0.065,
          exact: 185,
          near: 98,
          suspected: 32,
        },
      },
      components: {
        image_quality: 85.2,
        image_diversity: 78.5,
        watermark: 95.0,
        privacy: 97.0,
        render_labeling: 62.0,
        exterior_mix: 72.0,
        freshness: 82.0,
        copy_quality: 90.5,
        media_richness: 82.0,
        dup_intra: 95.8,
        low_resolution: 92.0,
        schema_markup: 98.0,
      },
      lqi_overall: 85.8,
      confidence: "High",
      top_issues: [
        {
          issue: "Virtual tour coverage could be higher",
          evidence: "28% of listings include 3D tours.",
          recommended_action: "Expand partnerships with Matterport and similar providers.",
          estimated_uplift_points: 2.5,
          assumptions: "Premium segment adoption likely higher.",
        },
      ],
      meta: {
        weights_used: {
          image_quality: 0.15,
          image_diversity: 0.1,
          watermark: 0.05,
          privacy: 0.03,
          render_labeling: 0.06,
          exterior_mix: 0.03,
          freshness: 0.15,
          copy_quality: 0.12,
        },
        weight_sum_used: 0.69,
        missing_fields: [],
        notes: "US market leader with strong content quality",
        flags: [],
        confidence_factors: {
          sample_size: 5420,
          missing_ratio: 0.0,
          recency_days: 0,
        },
      },
      percentile: 92,
      trend: 1.2,
    },
    mei: {
      score: 84,
      percentile: 88,
      trend: 0.9,
      cohortLabel: "US",
      confidence: "high",
      lastRefreshedAt: new Date().toISOString(),
      evidenceCount: 8,
      weights: { consumers: 0.4, agents: 0.4, employees: 0.2 },
      components: {
        consumers: {
          perceivedSentiment: 8.5,
          inputs: {
            ios: 4.8,
            android: 4.7,
            trustpilot: 4.5,
            counts: { ios: 125000, android: 98000, trustpilot: 18500 },
            lastObserved: "2024-12-14",
          },
        },
        agents: {
          satisfaction: 8.3,
          efficiency: 8.7,
          ops: {
            responseSlaPct: 96.2,
            ttfReplyMin: 6,
            leadAcceptPct: 88,
            churnPct: 4,
          },
          sampleSize: 4850,
          lastObserved: "2024-12-12",
        },
        employees: {
          glassdoor: 4.2,
          satisfaction: 7.9,
          culture: {
            workLife: 4.0,
            culture: 4.3,
            career: 4.2,
            compensation: 4.3,
          },
          counts: { reviews: 2850 },
          lastObserved: "2024-11-30",
        },
        mediaSignals: { imagesAvg: 18.5, videoPct: 35, tourPct: 28 },
      },
      evidenceRefs: [
        "app-store-ios-zillow",
        "google-play-android-zillow",
        "trustpilot-zillow",
        "agent-survey-zillow",
        "glassdoor-zillow",
      ],
      uncertainty: ["Employee sentiment varies by location and role"],
    },
    dshi: {
      score: 88,
      percentile: 92,
      trend: 1.8,
      cohortLabel: "US",
      confidence: "high",
      lastRefreshedAt: new Date().toISOString(),
      evidenceCount: 6,
      components: {
        performance: {
          mobilePassRate: 72,
          desktopPassRate: 96,
          cwvScore: 82,
        },
        seoMarketing: {
          organicReach: {
            keywordsAll: 8500000,
            keywordsTop3: 1250000,
            trafficEstimates: 125000000,
            trafficValue: 28000000,
          },
          backlinkHealth: { dr: 92, refDomains: 185000, backlinks: 12500000 },
          indexability: {
            coverageErrors: 425000,
            robotsDisallows: ["/admin/", "/api/", "/internal/"],
          },
          aiSurfaces: { aio: 28500, chatgpt: 12500, copilot: 4850 },
        },
      },
    },
    pfos: {
      score: 87,
      percentile: 92,
      trend: 1.2,
      cohortLabel: "US",
      confidence: "high",
      lastRefreshedAt: new Date().toISOString(),
      evidenceCount: 5,
      facets: {
        navigationClarity: 8,
        leadCtas: 8,
        accessibility: 7,
        mobileResponsiveness: 7,
        searchInnovation: 8,
        mediaRichness: 8,
        duplicationHandling: 6,
      },
      monetizationSignals: {
        displayAds: true,
        featuredBadges: true,
        accountPromos: true,
        leadActionsGated: true,
      },
    },
    tsqi: {
      score: 72,
      percentile: 78,
      trend: 0.8,
      cohortLabel: "US",
      confidence: "medium",
      lastRefreshedAt: new Date().toISOString(),
      evidenceCount: 8,
      components: {
        contentModeration: {
          qualityScore: 75,
          flaggedRate: 2.1,
          responseTime: 4.2,
        },
        fraudPrevention: {
          verificationRate: 82,
          reportedScams: 12,
          blockedAgents: 28,
        },
        privacyCompliance: {
          gdprScore: 75,
          dataHandling: 78,
          userControl: 72,
        },
        disputeResolution: {
          avgResolutionDays: 5.8,
          satisfactionScore: 6.5,
          escalationRate: 8.2,
        },
      },
    },
    gppi: {
      score: 83.6,
      percentile: 90,
      trend30d: 1.2,
      trend90d: 2.5,
      weights: { lqi: 0.3, mei: 0.25, dshi: 0.25, pfos: 0.15, tsqi: 0.05 },
      computation: {
        calculatedAt: new Date().toISOString(),
        method: "weighted_average",
        version: "2.0",
      },
      benchmarks: {
        categoryMedian: 68.5,
        quartiles: { q1: 55, q2: 68.5, q3: 82 },
        rankVsPeers: 2,
      },
    },
  };

  await storage.createSnapshot(pf2Snapshot);

  const bayutSnapshot: InsertSnapshot = {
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
        dup_intra_rate_mean: null,
      },
      distributions: {
        image_quality_distribution: {
          "0_3": 0.0,
          "3_6": 0.013,
          "6_8": 0.987,
          "8_10": 0.0,
        },
        freshness_distribution: {
          fresh_pct: 0.9481,
          recent_pct: 0.0,
          stale_pct: 0.0519,
        },
        duplication_breakdown: {
          dup_ratio: null,
          cluster_ratio: null,
          exact: 0,
          near: 0,
          suspected: 0,
        },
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
        schema_markup: null,
      },
      lqi_overall: 62.9,
      confidence: "Medium",
      top_issues: [
        {
          issue: "Privacy exposure (faces/plates)",
          evidence: "75.3% show faces/plates.",
          recommended_action:
            "Auto-blur faces and license plates during ingestion.",
          estimated_uplift_points: 6.0,
          assumptions: "Assume automated redaction in upload pipeline.",
        },
        {
          issue: "Low core-room coverage",
          evidence: "0.0% have ≥3 of 4 core rooms.",
          recommended_action:
            "Enforce uploader checklist and reject photo sets missing core rooms.",
          estimated_uplift_points: 8.0,
          assumptions:
            "Assume partners can capture missing rooms in next content cycle.",
        },
        {
          issue: "Weak exterior mix",
          evidence: "0.0% show exterior.",
          recommended_action:
            "Prompt for at least one exterior shot; add template reminders in CMS.",
          estimated_uplift_points: 3.0,
          assumptions: "Assume outdoor photo is available for most listings.",
        },
      ],
      meta: {
        weights_used: {
          image_quality: 0.15,
          image_diversity: 0.1,
          watermark: 0.05,
          privacy: 0.03,
          render_labeling: 0.06,
          exterior_mix: 0.03,
          freshness: 0.15,
          copy_quality: 0.12,
        },
        weight_sum_used: 0.69,
        missing_fields: [
          "resolution_px",
          "dup_intra_rate",
          "dup_cluster_id",
          "floorplan_present",
          "vt360_present",
          "video_present",
          "schema_markup_detected",
          "crawl_date",
        ],
        notes:
          "country inferred from TLD; thresholds used for freshness distribution",
        flags: [
          "privacy_exposure_high",
          "core_room_coverage_missing",
          "low_sample_confidence",
        ],
        confidence_factors: {
          sample_size: 77,
          missing_ratio: 0.1154,
          recency_days: 0,
        },
      },
      percentile: 45,
      trend: -2.1,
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
            lastObserved: "2024-12-12",
          },
        },
        agents: {
          satisfaction: 7.5,
          efficiency: 7.8,
          ops: {
            responseSlaPct: 92.1,
            ttfReplyMin: 12,
            leadAcceptPct: 75,
            churnPct: 8,
          },
          sampleSize: 189,
          lastObserved: "2024-12-08",
        },
        employees: {
          glassdoor: 4.1,
          satisfaction: 7.2,
          culture: {
            workLife: 3.8,
            culture: 4.3,
            career: 4.0,
            compensation: 4.2,
          },
          counts: { reviews: 89 },
          lastObserved: "2024-11-25",
        },
        mediaSignals: { imagesAvg: 15.2, videoPct: 22, tourPct: 12 },
      },
      evidenceRefs: [
        "app-store-ios-bayut",
        "google-play-android-bayut",
        "trustpilot-bayut",
        "agent-satisfaction-survey",
        "glassdoor-bayut",
      ],
      uncertainty: ["Limited employee review sample size"],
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
        performance: {
          mobilePassRate: 65,
          desktopPassRate: 95,
          cwvScore: 85,
        },
        seoMarketing: {
          organicReach: {
            keywordsAll: 1200000,
            keywordsTop3: 189000,
            trafficEstimates: 12800000,
            trafficValue: 2800000,
          },
          backlinkHealth: { dr: 74, refDomains: 9800, backlinks: 675000 },
          indexability: {
            coverageErrors: 98500,
            robotsDisallows: ["/admin/", "/api/"],
          },
          aiSurfaces: { aio: 2800, chatgpt: 1200, copilot: 445 },
        },
      },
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
        duplicationHandling: 3,
      },
      monetizationSignals: {
        displayAds: true,
        featuredBadges: true,
        accountPromos: false,
        leadActionsGated: true,
      },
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
        contentModeration: {
          qualityScore: 78,
          flaggedRate: 1.8,
          responseTime: 3.5,
        },
        fraudPrevention: {
          verificationRate: 88,
          reportedScams: 8,
          blockedAgents: 15,
        },
        privacyCompliance: {
          gdprScore: 82,
          dataHandling: 85,
          userControl: 79,
        },
        disputeResolution: {
          avgResolutionDays: 4.2,
          satisfactionScore: 7.8,
          escalationRate: 5.5,
        },
      },
    },
    gppi: {
      score: 76.8,
      percentile: 82,
      trend30d: 1.5,
      trend90d: 2.8,
      weights: { lqi: 0.3, mei: 0.25, dshi: 0.25, pfos: 0.15, tsqi: 0.05 },
      computation: {
        calculatedAt: new Date().toISOString(),
        method: "weighted_average",
        version: "2.0",
      },
      benchmarks: {
        categoryMedian: 68.5,
        quartiles: { q1: 55, q2: 68.5, q3: 82 },
        rankVsPeers: 8,
      },
    },
  };

  await storage.createSnapshot(bayutSnapshot);

  const olxBrasilSnapshot: InsertSnapshot = {
    id: "snapshot-3",
    portalId: "portal-3",
    asOf: new Date("2025-10-02"),
    lqi: {
      portal: "olx.com.br",
      country: "BR",
      as_of: "2025-10-02",
      sample_size: 1850,
      samples: {
        total_listings: 1850,
        photo_count_median: 8.2,
        image_quality_mean: 68.5,
        brightness_mean: 62.3,
        pct_low_res_images: 0.28,
        pct_listings_watermarked: 0.42,
        pct_listings_with_privacy_exposure: 0.15,
        pct_listings_with_render: 0.12,
        core_room_coverage_share_4of4: 0.18,
        core_room_coverage_share_3plus: 0.45,
        pct_with_exterior: 0.38,
        pct_with_floorplan: 0.08,
        pct_with_vt360: 0.02,
        pct_with_video: 0.05,
        freshness_mean: 0.65,
        desc_word_count_median: 420.0,
        grammar_errors_mean: 2.1,
        dup_intra_rate_mean: 0.15,
      },
      distributions: {
        image_quality_distribution: {
          "0_3": 0.15,
          "3_6": 0.52,
          "6_8": 0.28,
          "8_10": 0.05,
        },
        freshness_distribution: {
          fresh_pct: 0.25,
          recent_pct: 0.42,
          stale_pct: 0.33,
        },
        duplication_breakdown: {
          dup_ratio: 0.15,
          cluster_ratio: 0.18,
          exact: 245,
          near: 132,
          suspected: 78,
        },
      },
      components: {
        image_quality: 68.5,
        image_diversity: 55.0,
        watermark: 58.0,
        privacy: 85.0,
        render_labeling: 12.0,
        exterior_mix: 38.0,
        freshness: 65.0,
        copy_quality: 72.0,
        media_richness: 45.0,
        dup_intra: 85.0,
        low_resolution: 72.0,
        schema_markup: 78.0,
      },
      lqi_overall: 65.2,
      confidence: "High",
      top_issues: [
        {
          issue: "High watermark rate",
          evidence: "42% of listings have watermarks on images.",
          recommended_action: "Implement policy to discourage watermarked images from agents.",
          estimated_uplift_points: 5.5,
          assumptions: "Assume agents can provide unwatermarked versions.",
        },
        {
          issue: "Low 3D/VR content",
          evidence: "Only 2% of listings include virtual tours.",
          recommended_action: "Partner with VR providers to increase 3D tour availability.",
          estimated_uplift_points: 4.2,
          assumptions: "Assume premium segment willing to invest in VR content.",
        },
      ],
      meta: {
        weights_used: {
          image_quality: 0.15,
          image_diversity: 0.1,
          watermark: 0.05,
          privacy: 0.03,
          render_labeling: 0.06,
          exterior_mix: 0.03,
          freshness: 0.15,
          copy_quality: 0.12,
        },
        weight_sum_used: 0.69,
        missing_fields: [],
        notes: "Brazil market data with typical classifieds platform characteristics",
        flags: ["watermark_rate_high", "media_richness_low"],
        confidence_factors: {
          sample_size: 1850,
          missing_ratio: 0.0,
          recency_days: 0,
        },
      },
      percentile: 58,
      trend: 1.5,
    },
    mei: {
      score: 71,
      percentile: 68,
      trend: 0.5,
      cohortLabel: "Brazil",
      confidence: "medium",
      lastRefreshedAt: new Date().toISOString(),
      evidenceCount: 4,
      weights: { consumers: 0.4, agents: 0.4, employees: 0.2 },
      components: {
        consumers: {
          perceivedSentiment: 7.2,
          inputs: {
            ios: 4.1,
            android: 4.3,
            trustpilot: 3.9,
            counts: { ios: 8200, android: 15400, trustpilot: 1234 },
            lastObserved: "2024-12-10",
          },
        },
        agents: {
          satisfaction: 6.8,
          efficiency: 7.1,
          ops: {
            responseSlaPct: 85.5,
            ttfReplyMin: 18,
            leadAcceptPct: 68,
            churnPct: 12,
          },
          sampleSize: 445,
          lastObserved: "2024-12-05",
        },
        employees: {
          glassdoor: 3.8,
          satisfaction: 6.5,
          culture: {
            workLife: 3.5,
            culture: 3.9,
            career: 3.7,
            compensation: 3.8,
          },
          counts: { reviews: 234 },
          lastObserved: "2024-11-20",
        },
        mediaSignals: { imagesAvg: 8.2, videoPct: 5, tourPct: 2 },
      },
      evidenceRefs: [
        "app-store-ios-olx",
        "google-play-android-olx",
        "trustpilot-olx",
        "glassdoor-olx",
      ],
      uncertainty: ["Consumer sentiment varies by region within Brazil"],
    },
    dshi: {
      score: 75,
      percentile: 72,
      trend: 1.2,
      cohortLabel: "Brazil",
      confidence: "high",
      lastRefreshedAt: new Date().toISOString(),
      evidenceCount: 3,
      components: {
        performance: {
          mobilePassRate: 58,
          desktopPassRate: 82,
          cwvScore: 72,
        },
        seoMarketing: {
          organicReach: {
            keywordsAll: 2800000,
            keywordsTop3: 385000,
            trafficEstimates: 28500000,
            trafficValue: 3200000,
          },
          backlinkHealth: { dr: 78, refDomains: 18500, backlinks: 1250000 },
          indexability: {
            coverageErrors: 125000,
            robotsDisallows: ["/admin/", "/api/"],
          },
          aiSurfaces: { aio: 4200, chatgpt: 1800, copilot: 680 },
        },
      },
    },
    pfos: {
      score: 69,
      percentile: 65,
      trend: 0.8,
      cohortLabel: "Brazil",
      confidence: "medium",
      lastRefreshedAt: new Date().toISOString(),
      evidenceCount: 2,
      facets: {
        navigationClarity: 5,
        leadCtas: 7,
        accessibility: 4,
        mobileResponsiveness: 6,
        searchInnovation: 5,
        mediaRichness: 3,
        duplicationHandling: 4,
      },
      monetizationSignals: {
        displayAds: true,
        featuredBadges: true,
        accountPromos: true,
        leadActionsGated: false,
      },
    },
    tsqi: {
      score: 68,
      percentile: 64,
      trend: 0.9,
      cohortLabel: "Brazil",
      confidence: "medium",
      lastRefreshedAt: new Date().toISOString(),
      evidenceCount: 5,
      components: {
        contentModeration: {
          qualityScore: 72,
          flaggedRate: 3.2,
          responseTime: 6.5,
        },
        fraudPrevention: {
          verificationRate: 75,
          reportedScams: 18,
          blockedAgents: 35,
        },
        privacyCompliance: {
          gdprScore: 68,
          dataHandling: 72,
          userControl: 65,
        },
        disputeResolution: {
          avgResolutionDays: 7.5,
          satisfactionScore: 6.2,
          escalationRate: 9.5,
        },
      },
    },
    gppi: {
      score: 69.8,
      percentile: 68,
      trend30d: 1.0,
      trend90d: 2.2,
      weights: { lqi: 0.3, mei: 0.25, dshi: 0.25, pfos: 0.15, tsqi: 0.05 },
      computation: {
        calculatedAt: new Date().toISOString(),
        method: "weighted_average",
        version: "2.0",
      },
      benchmarks: {
        categoryMedian: 68.5,
        quartiles: { q1: 55, q2: 68.5, q3: 82 },
        rankVsPeers: 15,
      },
    },
  };

  await storage.createSnapshot(olxBrasilSnapshot);

  console.log("Seeding action items...");
  const actionItems: InsertActionItem[] = [
    {
      id: "action-1",
      portalId: "portal-1",
      title: "Missing 3D Tours on Premium Listings",
      description:
        "847 premium listings lack 3D virtual tours, impacting user engagement and MEI score",
      priority: "critical",
      effort: "medium",
      impact: "high",
      indexAffected: "mei",
      impactPoints: -15,
      owner: "Content Team",
      status: "open",
      evidenceUrls: ["https://example.com/evidence1"],
      howToFix:
        "Implement mandatory 3D tour requirement for premium listings above $500K",
      createdAt: new Date(),
    },
    {
      id: "action-2",
      portalId: "portal-1",
      title: "Core Web Vitals Below Threshold",
      description:
        "Mobile CLS score of 0.18 exceeds Google's 0.1 threshold for good UX",
      priority: "high",
      effort: "high",
      impact: "high",
      indexAffected: "dshi",
      impactPoints: -8,
      owner: "Engineering",
      status: "open",
      evidenceUrls: ["https://pagespeed.web.dev/example"],
      howToFix:
        "Optimize image loading and reduce layout shifts on mobile devices",
      createdAt: new Date(),
    },
  ];

  for (const actionItem of actionItems) {
    await storage.createActionItem(actionItem);
  }

  console.log("Seeding plans...");
  const allPlans: InsertPlan[] = [
    {
      id: "plan-free",
      name: "Free",
      planKey: "free",
      description: "Basic portal monitoring with limited features",
      priceMonthly: 0,
      priceYearly: 0,
      sortOrder: 1,
      features: {
        news: false,
        compare: false,
        evidence: false,
        cohortScope: "country_only",
        refreshCadence: "none",
        maxCompetitors: 0,
        apiEnabled: false,
        exportsEnabled: false,
      },
    },
    {
      id: "plan-pro-single",
      name: "Pro Single",
      planKey: "pro_single",
      description: "Monitor your portal plus up to 2 competitors",
      priceMonthly: 1200,
      priceYearly: 12000,
      sortOrder: 2,
      features: {
        news: true,
        compare: true,
        evidence: true,
        cohortScope: "country_region",
        refreshCadence: "weekly",
        maxCompetitors: 2,
        apiEnabled: false,
        exportsEnabled: true,
      },
    },
    {
      id: "plan-pro-country",
      name: "Pro Country",
      planKey: "pro_country",
      description: "Full country-level competitive intelligence",
      priceMonthly: 4000,
      priceYearly: 40000,
      sortOrder: 3,
      features: {
        news: true,
        compare: true,
        evidence: true,
        cohortScope: "country_region",
        refreshCadence: "daily",
        maxCompetitors: 5,
        apiEnabled: true,
        exportsEnabled: true,
      },
    },
    {
      id: "plan-regional-global",
      name: "Regional/Global",
      planKey: "regional_global",
      description: "Enterprise-grade intelligence for regional operators",
      priceMonthly: 10000,
      priceYearly: 100000,
      sortOrder: 4,
      features: {
        news: true,
        compare: true,
        evidence: true,
        cohortScope: "all",
        refreshCadence: "daily",
        maxCompetitors: 10,
        apiEnabled: true,
        exportsEnabled: true,
      },
    },
  ];

  for (const plan of allPlans) {
    await storage.createPlan(plan);
  }

  console.log("✅ Database seeded successfully!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("❌ Seed failed:", error);
  process.exit(1);
});
