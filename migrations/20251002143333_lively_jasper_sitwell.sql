CREATE TABLE "action_items" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"portal_id" varchar,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"priority" text NOT NULL,
	"effort" text NOT NULL,
	"impact" text NOT NULL,
	"index_affected" text NOT NULL,
	"impact_points" integer,
	"owner" text,
	"status" text DEFAULT 'open' NOT NULL,
	"evidence_urls" jsonb,
	"how_to_fix" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "billing_events" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"event_type" text NOT NULL,
	"plan_key" text,
	"stripe_session_id" text,
	"amount" integer,
	"currency" text DEFAULT 'USD',
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "brands" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"logo_url" text,
	"description" text,
	"founded" integer,
	"headquarters" text
);
--> statement-breakpoint
CREATE TABLE "evidences" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"portal_id" varchar,
	"claim_key" text NOT NULL,
	"source_url" text NOT NULL,
	"source_type" text NOT NULL,
	"claim_text" text NOT NULL,
	"snippet" text NOT NULL,
	"confidence_level" real NOT NULL,
	"date_observed" timestamp DEFAULT now() NOT NULL,
	"verification_status" text DEFAULT 'unverified' NOT NULL,
	"tags" jsonb DEFAULT '[]'::jsonb,
	CONSTRAINT "evidences_claim_key_unique" UNIQUE("claim_key")
);
--> statement-breakpoint
CREATE TABLE "forum_evidence" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"portal_id" varchar NOT NULL,
	"country" text NOT NULL,
	"forum_id" text NOT NULL,
	"forum_name" text NOT NULL,
	"thread_url" text NOT NULL,
	"thread_title" text NOT NULL,
	"posted_at" timestamp NOT NULL,
	"last_active_at" timestamp,
	"quote" text NOT NULL,
	"sentiment" text NOT NULL,
	"drivers" jsonb NOT NULL,
	"activity" text NOT NULL,
	"confidence" real NOT NULL,
	"lang" text DEFAULT 'en' NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "marketplace_profiles" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"portal_id" varchar,
	"general_info" jsonb,
	"ownership" jsonb,
	"employees" jsonb,
	"funding" jsonb,
	"business_model" jsonb,
	"product_technology" jsonb,
	"traction" jsonb,
	"risks_detail" jsonb,
	"opportunities_detail" jsonb,
	"investment_fit" jsonb,
	"compliance" jsonb,
	"insights" jsonb,
	"evidence_refs" jsonb,
	"uncertainty" jsonb
);
--> statement-breakpoint
CREATE TABLE "news_items" (
	"id" varchar(40) PRIMARY KEY NOT NULL,
	"title" varchar(512) NOT NULL,
	"summary" varchar(1000) NOT NULL,
	"source_name" varchar(128) NOT NULL,
	"source_url" varchar(1024) NOT NULL,
	"is_paywalled" boolean DEFAULT false,
	"published_at" timestamp with time zone NOT NULL,
	"first_seen_at" timestamp with time zone NOT NULL,
	"lang" varchar(8) DEFAULT 'en' NOT NULL,
	"original_lang" varchar(8) DEFAULT 'en',
	"topics" jsonb,
	"entities" jsonb,
	"portals" jsonb,
	"regions" jsonb,
	"countries" jsonb,
	"rank_score" numeric DEFAULT '0',
	"cluster_id" varchar(24),
	"cluster_size" integer DEFAULT 1,
	"flags" jsonb
);
--> statement-breakpoint
CREATE TABLE "plans" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"plan_key" text NOT NULL,
	"description" text,
	"price_anchor" text,
	"seats_included" integer DEFAULT 1 NOT NULL,
	"features" jsonb NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "plans_plan_key_unique" UNIQUE("plan_key")
);
--> statement-breakpoint
CREATE TABLE "portals" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"brand_id" varchar,
	"name" text NOT NULL,
	"domains" jsonb NOT NULL,
	"country_code" text NOT NULL,
	"logo_url" text,
	"assets" jsonb
);
--> statement-breakpoint
CREATE TABLE "portfolios" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"owner_user_id" varchar,
	"persona_hint" text,
	"portal_ids" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "risk_assessments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"portal_id" varchar,
	"assessment_date" timestamp DEFAULT now(),
	"regulatory_risk" jsonb,
	"technical_risk" jsonb,
	"market_risk" jsonb,
	"competitive_risk" jsonb,
	"overall_risk" jsonb,
	"confidence" jsonb,
	"portfolio_value" jsonb,
	"valuation_multiple" jsonb
);
--> statement-breakpoint
CREATE TABLE "snapshots" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"portal_id" varchar,
	"as_of" timestamp NOT NULL,
	"lqi" jsonb,
	"mei" jsonb,
	"dshi" jsonb,
	"pfos" jsonb,
	"tsqi" jsonb,
	"gppi" jsonb
);
--> statement-breakpoint
CREATE TABLE "telemetry_events" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"event_type" text NOT NULL,
	"feature" text,
	"context" text,
	"plan_key" text,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" text NOT NULL,
	"password" text NOT NULL,
	"email" text NOT NULL,
	"role" text DEFAULT 'viewer' NOT NULL,
	"plan" text DEFAULT 'free' NOT NULL,
	"seats_used" integer DEFAULT 1 NOT NULL,
	"seats_limit" integer DEFAULT 1 NOT NULL,
	"billing_email" text,
	"stripe_customer_id" text,
	"subscription_status" text DEFAULT 'active',
	"subscription_ends_at" timestamp,
	"features" jsonb DEFAULT '{"news":false,"compare":false,"evidence":false,"cohortScope":"country_only","refreshCadence":"none","maxCompetitors":0,"apiEnabled":false,"exportsEnabled":false}'::jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
ALTER TABLE "action_items" ADD CONSTRAINT "action_items_portal_id_portals_id_fk" FOREIGN KEY ("portal_id") REFERENCES "public"."portals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billing_events" ADD CONSTRAINT "billing_events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evidences" ADD CONSTRAINT "evidences_portal_id_portals_id_fk" FOREIGN KEY ("portal_id") REFERENCES "public"."portals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "forum_evidence" ADD CONSTRAINT "forum_evidence_portal_id_portals_id_fk" FOREIGN KEY ("portal_id") REFERENCES "public"."portals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "marketplace_profiles" ADD CONSTRAINT "marketplace_profiles_portal_id_portals_id_fk" FOREIGN KEY ("portal_id") REFERENCES "public"."portals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portals" ADD CONSTRAINT "portals_brand_id_brands_id_fk" FOREIGN KEY ("brand_id") REFERENCES "public"."brands"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolios" ADD CONSTRAINT "portfolios_owner_user_id_users_id_fk" FOREIGN KEY ("owner_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "risk_assessments" ADD CONSTRAINT "risk_assessments_portal_id_portals_id_fk" FOREIGN KEY ("portal_id") REFERENCES "public"."portals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "snapshots" ADD CONSTRAINT "snapshots_portal_id_portals_id_fk" FOREIGN KEY ("portal_id") REFERENCES "public"."portals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "telemetry_events" ADD CONSTRAINT "telemetry_events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;