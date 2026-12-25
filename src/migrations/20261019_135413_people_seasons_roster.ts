import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Every statement skips what already exists: the live database already had part of this schema
// (added by Payload's dev mode, which pushes changes without recording a migration).
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   DO $$ BEGIN CREATE TYPE "public"."enum_roster_entries_position" AS ENUM('Attack', 'Midfield', 'Defense', 'Goalie', 'Face Off'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum_years_result" AS ENUM('champions', 'finalists', 'semifinals', 'quarterfinals', 'playoffs', 'missed'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum_years_schedule_status" AS ENUM('complete', 'partial', 'unknown'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum_years_roster_status" AS ENUM('complete', 'partial', 'unknown'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE TABLE IF NOT EXISTS "colleges" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE IF NOT EXISTS "college_careers" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"player_id" integer NOT NULL,
  	"college_id" integer NOT NULL,
  	"honors" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE IF NOT EXISTS "roster_entries" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"season_id" integer NOT NULL,
  	"player_id" integer NOT NULL,
  	"jersey_number" numeric,
  	"position" "enum_roster_entries_position",
  	"captain" boolean DEFAULT false,
  	"all_american" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "years" ADD COLUMN IF NOT EXISTS "result" "enum_years_result";
  ALTER TABLE "years" ADD COLUMN IF NOT EXISTS "result_notes" varchar;
  ALTER TABLE "years" ADD COLUMN IF NOT EXISTS "wins" numeric;
  ALTER TABLE "years" ADD COLUMN IF NOT EXISTS "losses" numeric;
  ALTER TABLE "years" ADD COLUMN IF NOT EXISTS "ties" numeric;
  ALTER TABLE "years" ADD COLUMN IF NOT EXISTS "schedule_status" "enum_years_schedule_status" DEFAULT 'unknown';
  ALTER TABLE "years" ADD COLUMN IF NOT EXISTS "roster_status" "enum_years_roster_status" DEFAULT 'unknown';
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "colleges_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "college_careers_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "roster_entries_id" integer;
  DO $$ BEGIN ALTER TABLE "college_careers" ADD CONSTRAINT "college_careers_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "college_careers" ADD CONSTRAINT "college_careers_college_id_colleges_id_fk" FOREIGN KEY ("college_id") REFERENCES "public"."colleges"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "roster_entries" ADD CONSTRAINT "roster_entries_season_id_years_id_fk" FOREIGN KEY ("season_id") REFERENCES "public"."years"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "roster_entries" ADD CONSTRAINT "roster_entries_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE UNIQUE INDEX IF NOT EXISTS "colleges_name_idx" ON "colleges" USING btree ("name");
  CREATE INDEX IF NOT EXISTS "colleges_updated_at_idx" ON "colleges" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "colleges_created_at_idx" ON "colleges" USING btree ("created_at");
  CREATE INDEX IF NOT EXISTS "college_careers_player_idx" ON "college_careers" USING btree ("player_id");
  CREATE INDEX IF NOT EXISTS "college_careers_college_idx" ON "college_careers" USING btree ("college_id");
  CREATE INDEX IF NOT EXISTS "college_careers_updated_at_idx" ON "college_careers" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "college_careers_created_at_idx" ON "college_careers" USING btree ("created_at");
  CREATE INDEX IF NOT EXISTS "roster_entries_season_idx" ON "roster_entries" USING btree ("season_id");
  CREATE INDEX IF NOT EXISTS "roster_entries_player_idx" ON "roster_entries" USING btree ("player_id");
  CREATE INDEX IF NOT EXISTS "roster_entries_captain_idx" ON "roster_entries" USING btree ("captain");
  CREATE INDEX IF NOT EXISTS "roster_entries_all_american_idx" ON "roster_entries" USING btree ("all_american");
  CREATE INDEX IF NOT EXISTS "roster_entries_updated_at_idx" ON "roster_entries" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "roster_entries_created_at_idx" ON "roster_entries" USING btree ("created_at");
  DO $$ BEGIN ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_colleges_fk" FOREIGN KEY ("colleges_id") REFERENCES "public"."colleges"("id") ON DELETE cascade ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_college_careers_fk" FOREIGN KEY ("college_careers_id") REFERENCES "public"."college_careers"("id") ON DELETE cascade ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_roster_entries_fk" FOREIGN KEY ("roster_entries_id") REFERENCES "public"."roster_entries"("id") ON DELETE cascade ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_colleges_id_idx" ON "payload_locked_documents_rels" USING btree ("colleges_id");
  CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_college_careers_id_idx" ON "payload_locked_documents_rels" USING btree ("college_careers_id");
  CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_roster_entries_id_idx" ON "payload_locked_documents_rels" USING btree ("roster_entries_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "colleges" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "college_careers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "roster_entries" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "colleges" CASCADE;
  DROP TABLE "college_careers" CASCADE;
  DROP TABLE "roster_entries" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_colleges_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_college_careers_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_roster_entries_fk";
  
  DROP INDEX "payload_locked_documents_rels_colleges_id_idx";
  DROP INDEX "payload_locked_documents_rels_college_careers_id_idx";
  DROP INDEX "payload_locked_documents_rels_roster_entries_id_idx";
  ALTER TABLE "years" DROP COLUMN "result";
  ALTER TABLE "years" DROP COLUMN "result_notes";
  ALTER TABLE "years" DROP COLUMN "wins";
  ALTER TABLE "years" DROP COLUMN "losses";
  ALTER TABLE "years" DROP COLUMN "ties";
  ALTER TABLE "years" DROP COLUMN "schedule_status";
  ALTER TABLE "years" DROP COLUMN "roster_status";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "colleges_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "college_careers_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "roster_entries_id";
  DROP TYPE "public"."enum_roster_entries_position";
  DROP TYPE "public"."enum_years_result";
  DROP TYPE "public"."enum_years_schedule_status";
  DROP TYPE "public"."enum_years_roster_status";`)
}
