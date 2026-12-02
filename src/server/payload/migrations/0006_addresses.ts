import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "settings_contact_addresses" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"street" varchar NOT NULL,
  	"details" varchar,
  	"postal_code" varchar NOT NULL,
  	"city" varchar NOT NULL,
  	"country" varchar NOT NULL
  );
  
  ALTER TABLE "settings_contact_addresses" ADD CONSTRAINT "settings_contact_addresses_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "settings_contact_addresses_order_idx" ON "settings_contact_addresses" USING btree ("_order");
  CREATE INDEX "settings_contact_addresses_parent_id_idx" ON "settings_contact_addresses" USING btree ("_parent_id");
  ALTER TABLE "settings" DROP COLUMN "contact_address_city";
  ALTER TABLE "settings" DROP COLUMN "contact_address_country";
  ALTER TABLE "settings" DROP COLUMN "contact_address_details";
  ALTER TABLE "settings" DROP COLUMN "contact_address_postal_code";
  ALTER TABLE "settings" DROP COLUMN "contact_address_street";`);
}

export async function down({
  db,
  payload,
  req,
}: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "settings_contact_addresses" CASCADE;
  ALTER TABLE "settings" ADD COLUMN "contact_address_city" varchar;
  ALTER TABLE "settings" ADD COLUMN "contact_address_country" varchar;
  ALTER TABLE "settings" ADD COLUMN "contact_address_details" varchar;
  ALTER TABLE "settings" ADD COLUMN "contact_address_postal_code" varchar;
  ALTER TABLE "settings" ADD COLUMN "contact_address_street" varchar;`);
}
