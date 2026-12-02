import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_shows_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__shows_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "shows" (
  	"id" uuid PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"ended" boolean DEFAULT false,
  	"cover_id" uuid,
  	"description" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_shows_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "shows_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "shows_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"members_id" uuid
  );
  
  CREATE TABLE "_shows_v" (
  	"id" uuid PRIMARY KEY NOT NULL,
  	"parent_id" uuid,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_ended" boolean DEFAULT false,
  	"version_cover_id" uuid,
  	"version_description" jsonb,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__shows_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_shows_v_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "_shows_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"members_id" uuid
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "shows_id" uuid;
  ALTER TABLE "shows" ADD CONSTRAINT "shows_cover_id_images_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "shows_texts" ADD CONSTRAINT "shows_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."shows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shows_rels" ADD CONSTRAINT "shows_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."shows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shows_rels" ADD CONSTRAINT "shows_rels_members_fk" FOREIGN KEY ("members_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_shows_v" ADD CONSTRAINT "_shows_v_parent_id_shows_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."shows"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_shows_v" ADD CONSTRAINT "_shows_v_version_cover_id_images_id_fk" FOREIGN KEY ("version_cover_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_shows_v_texts" ADD CONSTRAINT "_shows_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_shows_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_shows_v_rels" ADD CONSTRAINT "_shows_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_shows_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_shows_v_rels" ADD CONSTRAINT "_shows_v_rels_members_fk" FOREIGN KEY ("members_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "shows_slug_idx" ON "shows" USING btree ("slug");
  CREATE INDEX "shows_cover_idx" ON "shows" USING btree ("cover_id");
  CREATE INDEX "shows_updated_at_idx" ON "shows" USING btree ("updated_at");
  CREATE INDEX "shows_created_at_idx" ON "shows" USING btree ("created_at");
  CREATE INDEX "shows__status_idx" ON "shows" USING btree ("_status");
  CREATE INDEX "shows_texts_order_parent" ON "shows_texts" USING btree ("order","parent_id");
  CREATE INDEX "shows_rels_order_idx" ON "shows_rels" USING btree ("order");
  CREATE INDEX "shows_rels_parent_idx" ON "shows_rels" USING btree ("parent_id");
  CREATE INDEX "shows_rels_path_idx" ON "shows_rels" USING btree ("path");
  CREATE INDEX "shows_rels_members_id_idx" ON "shows_rels" USING btree ("members_id");
  CREATE INDEX "_shows_v_parent_idx" ON "_shows_v" USING btree ("parent_id");
  CREATE INDEX "_shows_v_version_version_slug_idx" ON "_shows_v" USING btree ("version_slug");
  CREATE INDEX "_shows_v_version_version_cover_idx" ON "_shows_v" USING btree ("version_cover_id");
  CREATE INDEX "_shows_v_version_version_updated_at_idx" ON "_shows_v" USING btree ("version_updated_at");
  CREATE INDEX "_shows_v_version_version_created_at_idx" ON "_shows_v" USING btree ("version_created_at");
  CREATE INDEX "_shows_v_version_version__status_idx" ON "_shows_v" USING btree ("version__status");
  CREATE INDEX "_shows_v_created_at_idx" ON "_shows_v" USING btree ("created_at");
  CREATE INDEX "_shows_v_updated_at_idx" ON "_shows_v" USING btree ("updated_at");
  CREATE INDEX "_shows_v_latest_idx" ON "_shows_v" USING btree ("latest");
  CREATE INDEX "_shows_v_autosave_idx" ON "_shows_v" USING btree ("autosave");
  CREATE INDEX "_shows_v_texts_order_parent" ON "_shows_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "_shows_v_rels_order_idx" ON "_shows_v_rels" USING btree ("order");
  CREATE INDEX "_shows_v_rels_parent_idx" ON "_shows_v_rels" USING btree ("parent_id");
  CREATE INDEX "_shows_v_rels_path_idx" ON "_shows_v_rels" USING btree ("path");
  CREATE INDEX "_shows_v_rels_members_id_idx" ON "_shows_v_rels" USING btree ("members_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_shows_fk" FOREIGN KEY ("shows_id") REFERENCES "public"."shows"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_shows_id_idx" ON "payload_locked_documents_rels" USING btree ("shows_id");`);
}

export async function down({
  db,
  payload,
  req,
}: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "shows" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shows_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shows_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_shows_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_shows_v_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_shows_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "shows" CASCADE;
  DROP TABLE "shows_texts" CASCADE;
  DROP TABLE "shows_rels" CASCADE;
  DROP TABLE "_shows_v" CASCADE;
  DROP TABLE "_shows_v_texts" CASCADE;
  DROP TABLE "_shows_v_rels" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_shows_fk";
  
  DROP INDEX "payload_locked_documents_rels_shows_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "shows_id";
  DROP TYPE "public"."enum_shows_status";
  DROP TYPE "public"."enum__shows_v_version_status";`);
}
