import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261217110130 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table if not exists "company" ("id" text not null, "name" text not null, "contact_email" text null, "status" text not null default 'pending', "country_code" text not null, "payment_terms_days" integer not null default 0, "credit_limit" real not null default 0, "price_tier" text not null default 'standard', "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "company_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_company_deleted_at" ON "company" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "company" cascade;`);
  }

}
