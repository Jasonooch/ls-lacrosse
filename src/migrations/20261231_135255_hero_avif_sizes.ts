import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" ADD COLUMN "sizes_avif640_url" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_avif640_width" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_avif640_height" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_avif640_mime_type" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_avif640_filesize" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_avif640_filename" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_avif750_url" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_avif750_width" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_avif750_height" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_avif750_mime_type" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_avif750_filesize" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_avif750_filename" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_avif875_url" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_avif875_width" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_avif875_height" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_avif875_mime_type" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_avif875_filesize" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_avif875_filename" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_avif1200_url" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_avif1200_width" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_avif1200_height" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_avif1200_mime_type" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_avif1200_filesize" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_avif1200_filename" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_avif1750_url" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_avif1750_width" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_avif1750_height" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_avif1750_mime_type" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_avif1750_filesize" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_avif1750_filename" varchar;
  CREATE INDEX "media_sizes_avif640_sizes_avif640_filename_idx" ON "media" USING btree ("sizes_avif640_filename");
  CREATE INDEX "media_sizes_avif750_sizes_avif750_filename_idx" ON "media" USING btree ("sizes_avif750_filename");
  CREATE INDEX "media_sizes_avif875_sizes_avif875_filename_idx" ON "media" USING btree ("sizes_avif875_filename");
  CREATE INDEX "media_sizes_avif1200_sizes_avif1200_filename_idx" ON "media" USING btree ("sizes_avif1200_filename");
  CREATE INDEX "media_sizes_avif1750_sizes_avif1750_filename_idx" ON "media" USING btree ("sizes_avif1750_filename");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "media_sizes_avif640_sizes_avif640_filename_idx";
  DROP INDEX "media_sizes_avif750_sizes_avif750_filename_idx";
  DROP INDEX "media_sizes_avif875_sizes_avif875_filename_idx";
  DROP INDEX "media_sizes_avif1200_sizes_avif1200_filename_idx";
  DROP INDEX "media_sizes_avif1750_sizes_avif1750_filename_idx";
  ALTER TABLE "media" DROP COLUMN "sizes_avif640_url";
  ALTER TABLE "media" DROP COLUMN "sizes_avif640_width";
  ALTER TABLE "media" DROP COLUMN "sizes_avif640_height";
  ALTER TABLE "media" DROP COLUMN "sizes_avif640_mime_type";
  ALTER TABLE "media" DROP COLUMN "sizes_avif640_filesize";
  ALTER TABLE "media" DROP COLUMN "sizes_avif640_filename";
  ALTER TABLE "media" DROP COLUMN "sizes_avif750_url";
  ALTER TABLE "media" DROP COLUMN "sizes_avif750_width";
  ALTER TABLE "media" DROP COLUMN "sizes_avif750_height";
  ALTER TABLE "media" DROP COLUMN "sizes_avif750_mime_type";
  ALTER TABLE "media" DROP COLUMN "sizes_avif750_filesize";
  ALTER TABLE "media" DROP COLUMN "sizes_avif750_filename";
  ALTER TABLE "media" DROP COLUMN "sizes_avif875_url";
  ALTER TABLE "media" DROP COLUMN "sizes_avif875_width";
  ALTER TABLE "media" DROP COLUMN "sizes_avif875_height";
  ALTER TABLE "media" DROP COLUMN "sizes_avif875_mime_type";
  ALTER TABLE "media" DROP COLUMN "sizes_avif875_filesize";
  ALTER TABLE "media" DROP COLUMN "sizes_avif875_filename";
  ALTER TABLE "media" DROP COLUMN "sizes_avif1200_url";
  ALTER TABLE "media" DROP COLUMN "sizes_avif1200_width";
  ALTER TABLE "media" DROP COLUMN "sizes_avif1200_height";
  ALTER TABLE "media" DROP COLUMN "sizes_avif1200_mime_type";
  ALTER TABLE "media" DROP COLUMN "sizes_avif1200_filesize";
  ALTER TABLE "media" DROP COLUMN "sizes_avif1200_filename";
  ALTER TABLE "media" DROP COLUMN "sizes_avif1750_url";
  ALTER TABLE "media" DROP COLUMN "sizes_avif1750_width";
  ALTER TABLE "media" DROP COLUMN "sizes_avif1750_height";
  ALTER TABLE "media" DROP COLUMN "sizes_avif1750_mime_type";
  ALTER TABLE "media" DROP COLUMN "sizes_avif1750_filesize";
  ALTER TABLE "media" DROP COLUMN "sizes_avif1750_filename";`)
}
